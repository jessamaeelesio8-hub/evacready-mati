-- =====================================================================
-- EvacReady Mati · 0002 functions, triggers and views
-- =====================================================================

-- Role helper. SECURITY DEFINER so it can read profiles regardless of RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Generic updated_at maintenance -----------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'evacuation_centers', 'supply_items', 'stores', 'disaster_events',
    'affected_areas', 'community_reports', 'announcements'
  ] loop
    execute format(
      'create trigger %I_set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- 1. Auto-create a STANDARD USER profile after registration ---------------
--    The role is always 'standard_user'; client metadata cannot set it.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_barangay smallint;
begin
  begin
    v_barangay := nullif(new.raw_user_meta_data ->> 'barangay_id', '')::smallint;
  exception when others then
    v_barangay := null;
  end;

  insert into public.profiles (id, full_name, email, contact_number, barangay_id, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'contact_number'), ''),
    v_barangay,
    'standard_user'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Prevent privilege escalation through profile updates ----------------
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (new.role is distinct from old.role or new.email is distinct from old.email)
     and not public.is_admin()
     and auth.uid() is not null then
    raise exception 'Only an administrator can change role or email on a profile.';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- 3. Report status history ------------------------------------------------
create or replace function public.track_report_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.report_status_history (report_id, old_status, new_status, changed_by, note)
    values (new.id, null, new.status, auth.uid(), 'Report submitted');
  elsif new.status is distinct from old.status then
    insert into public.report_status_history (report_id, old_status, new_status, changed_by, note)
    values (new.id, old.status, new.status, auth.uid(), new.admin_notes);
  end if;
  return new;
end;
$$;

create trigger community_reports_status_history
  after insert or update of status on public.community_reports
  for each row execute function public.track_report_status();

-- Standard users may only submit reports in the 'pending' state.
create or replace function public.enforce_report_defaults()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    new.status := 'pending';
    new.admin_notes := null;
    new.user_id := auth.uid();
  end if;
  return new;
end;
$$;

create trigger community_reports_defaults
  before insert on public.community_reports
  for each row execute function public.enforce_report_defaults();

-- 4. Inventory transactions keep center_inventory consistent --------------
create or replace function public.apply_inventory_transaction()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current integer;
  v_next integer;
begin
  select quantity into v_current
  from public.center_inventory
  where center_id = new.center_id and item_id = new.item_id
  for update;

  v_current := coalesce(v_current, 0);

  v_next := case new.transaction_type
    when 'stock_in' then v_current + new.quantity
    when 'stock_out' then v_current - new.quantity
    else new.quantity  -- adjustment sets the counted quantity
  end;

  if v_next < 0 then
    raise exception 'Insufficient stock: % available, % requested.', v_current, new.quantity;
  end if;

  insert into public.center_inventory (center_id, item_id, quantity, updated_at)
  values (new.center_id, new.item_id, v_next, now())
  on conflict (center_id, item_id)
  do update set quantity = excluded.quantity, updated_at = now();

  new.created_by := coalesce(new.created_by, auth.uid());
  return new;
end;
$$;

create trigger inventory_transactions_apply
  before insert on public.inventory_transactions
  for each row execute function public.apply_inventory_transaction();

-- 5. Evacuation center occupancy history ---------------------------------
create or replace function public.record_center_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT'
     or new.current_occupancy is distinct from old.current_occupancy
     or new.status is distinct from old.status then
    insert into public.center_updates (center_id, current_occupancy, status, updated_by)
    values (new.id, new.current_occupancy, new.status, auth.uid());
  end if;
  return new;
end;
$$;

create trigger evacuation_centers_history
  after insert or update on public.evacuation_centers
  for each row execute function public.record_center_update();

-- 6. Activity logging for admin-managed tables ----------------------------
create or replace function public.log_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row jsonb;
  v_type text;
  v_label text;
begin
  if tg_op = 'DELETE' then
    v_row := to_jsonb(old);
    v_type := 'delete';
  elsif tg_op = 'INSERT' then
    v_row := to_jsonb(new);
    v_type := 'create';
  else
    v_row := to_jsonb(new);
    v_type := case
      when (to_jsonb(old) ->> 'status') is distinct from (v_row ->> 'status') then 'status_change'
      else 'update'
    end;
  end if;

  -- Only administrator actions are logged (resident report submissions are not admin activity).
  if auth.uid() is null or not public.is_admin() then
    return coalesce(new, old);
  end if;

  v_label := coalesce(v_row ->> 'name', v_row ->> 'title', v_row ->> 'id');

  insert into public.activity_logs (actor_id, action, action_type, table_name, record_id, record_label)
  values (
    auth.uid(),
    initcap(replace(v_type, '_', ' ')) || ' ' || replace(tg_table_name, '_', ' '),
    v_type,
    tg_table_name,
    coalesce(v_row ->> 'id', v_row ->> 'center_id'),
    v_label
  );
  return coalesce(new, old);
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'evacuation_centers', 'stores', 'affected_areas', 'disaster_events',
    'supply_items', 'community_reports', 'announcements'
  ] loop
    execute format(
      'create trigger %I_activity after insert or update or delete on public.%I
         for each row execute function public.log_activity()', t, t);
  end loop;
end $$;

-- 7. Views --------------------------------------------------------------
-- Supply status per evacuation center (Available / Limited / Out of Stock)
create or replace view public.v_center_supply_status
with (security_invoker = true)
as
select
  ci.center_id,
  ec.name        as center_name,
  ci.item_id,
  si.name        as item_name,
  si.category,
  si.unit,
  ci.quantity,
  case
    when ci.quantity = 0 then 'out_of_stock'
    when ci.quantity <= si.low_stock_threshold then 'limited'
    else 'available'
  end            as supply_status,
  ci.updated_at
from public.center_inventory ci
join public.evacuation_centers ec on ec.id = ci.center_id
join public.supply_items si on si.id = ci.item_id;

-- 8. Live dashboard statistics (RLS of the caller applies) -------------------
create or replace function public.dashboard_summary()
returns json
language sql
stable
security invoker
set search_path = public
as $$
  select json_build_object(
    'total_centers',       (select count(*) from public.evacuation_centers),
    'available_centers',   (select count(*) from public.evacuation_centers where status in ('available', 'nearly_full')),
    'affected_areas',      (select count(*) from public.affected_areas),
    'high_risk_areas',     (select count(*) from public.affected_areas where severity = 'high'),
    'food_stores',         (select count(*) from public.stores where category in ('grocery', 'public_market', 'sari_sari_store', 'food_supplier')),
    'water_stations',      (select count(*) from public.stores where category in ('water_refilling_station', 'drinking_water_supplier')),
    'pending_reports',     (select count(*) from public.community_reports where status in ('pending', 'under_review')),
    'total_capacity',      (select coalesce(sum(capacity), 0) from public.evacuation_centers),
    'total_occupancy',     (select coalesce(sum(current_occupancy), 0) from public.evacuation_centers),
    'supply_status', (
      select json_build_object(
        'available',    count(*) filter (where supply_status = 'available'),
        'limited',      count(*) filter (where supply_status = 'limited'),
        'out_of_stock', count(*) filter (where supply_status = 'out_of_stock')
      ) from public.v_center_supply_status
    ),
    'hazards', (
      select coalesce(json_object_agg(hazard_type, n), '{}'::json)
      from (select hazard_type, count(*) n from public.affected_areas group by hazard_type) h
    )
  );
$$;

grant execute on function public.dashboard_summary() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
