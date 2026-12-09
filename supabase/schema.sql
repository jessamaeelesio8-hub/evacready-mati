-- =====================================================================
-- EvacReady Mati · Complete Combined Database Script (schema.sql)
-- Generated from supabase/migrations/0001..0004 for Appendix A & setup.
-- =====================================================================

-- =====================================================================
-- EvacReady Mati · 0001 initial schema
-- Scope: Mati City, Davao Oriental only. Two roles: admin, standard_user.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Enumerations implemented as CHECK constraints (portable, easy to doc)
-- ---------------------------------------------------------------------

-- 1. barangays ---------------------------------------------------------
create table public.barangays (
  id          smallint generated always as identity primary key,
  name        text not null unique,
  created_at  timestamptz not null default now()
);

-- 2. profiles (1:1 with auth.users) -------------------------------------
create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  full_name       text not null check (char_length(full_name) between 2 and 120),
  email           text not null unique,
  contact_number  text check (contact_number is null or contact_number ~ '^[0-9+() -]{7,20}$'),
  barangay_id     smallint references public.barangays (id) on delete set null,
  role            text not null default 'standard_user' check (role in ('admin', 'standard_user')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role);

-- 3. evacuation_centers -------------------------------------------------
create table public.evacuation_centers (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null check (char_length(name) between 3 and 150),
  barangay_id        smallint not null references public.barangays (id) on delete restrict,
  address            text not null,
  latitude           double precision not null check (latitude between -90 and 90),
  longitude          double precision not null check (longitude between -180 and 180),
  capacity           integer not null check (capacity > 0),
  current_occupancy  integer not null default 0 check (current_occupancy >= 0),
  available_slots    integer generated always as (greatest(capacity - current_occupancy, 0)) stored,
  status             text not null default 'available'
                       check (status in ('available', 'nearly_full', 'full', 'temporarily_closed')),
  contact_number     text,
  is_sample          boolean not null default false,
  created_by         uuid references public.profiles (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint occupancy_within_capacity check (current_occupancy <= capacity),
  unique (name, barangay_id)
);
create index evacuation_centers_barangay_idx on public.evacuation_centers (barangay_id);
create index evacuation_centers_status_idx on public.evacuation_centers (status);

-- 4. supply_items -------------------------------------------------------
create table public.supply_items (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  category    text not null check (category in
                ('food_packs', 'drinking_water', 'hygiene_kits', 'medicines', 'blankets', 'emergency_supplies')),
  unit        text not null default 'pcs',
  low_stock_threshold integer not null default 20 check (low_stock_threshold >= 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 5. center_inventory (M:N evacuation_centers <-> supply_items) ---------
create table public.center_inventory (
  center_id   uuid not null references public.evacuation_centers (id) on delete cascade,
  item_id     uuid not null references public.supply_items (id) on delete restrict,
  quantity    integer not null default 0 check (quantity >= 0),
  updated_at  timestamptz not null default now(),
  primary key (center_id, item_id)
);
create index center_inventory_item_idx on public.center_inventory (item_id);

-- 6. inventory_transactions --------------------------------------------
create table public.inventory_transactions (
  id                uuid primary key default gen_random_uuid(),
  center_id         uuid not null references public.evacuation_centers (id) on delete cascade,
  item_id           uuid not null references public.supply_items (id) on delete restrict,
  transaction_type  text not null check (transaction_type in ('stock_in', 'stock_out', 'adjustment')),
  quantity          integer not null check (quantity > 0),
  notes             text,
  created_by        uuid references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now()
);
create index inventory_transactions_center_idx on public.inventory_transactions (center_id, created_at desc);

-- 7. stores (food & water locations) -----------------------------------
create table public.stores (
  id                uuid primary key default gen_random_uuid(),
  name              text not null check (char_length(name) between 2 and 150),
  category          text not null check (category in
                      ('grocery', 'public_market', 'sari_sari_store', 'food_supplier',
                       'water_refilling_station', 'drinking_water_supplier')),
  barangay_id       smallint not null references public.barangays (id) on delete restrict,
  address           text not null,
  latitude          double precision not null check (latitude between -90 and 90),
  longitude         double precision not null check (longitude between -180 and 180),
  contact_number    text,
  operating_status  text not null default 'open' check (operating_status in ('open', 'limited', 'closed')),
  is_sample         boolean not null default false,
  created_by        uuid references public.profiles (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index stores_category_idx on public.stores (category);
create index stores_barangay_idx on public.stores (barangay_id);

-- 8. store_products (M:N stores <-> supply_items) ----------------------
create table public.store_products (
  store_id      uuid not null references public.stores (id) on delete cascade,
  item_id       uuid not null references public.supply_items (id) on delete restrict,
  availability  text not null default 'available' check (availability in ('available', 'limited', 'out_of_stock')),
  updated_at    timestamptz not null default now(),
  primary key (store_id, item_id)
);
create index store_products_item_idx on public.store_products (item_id);

-- 9. disaster_events ---------------------------------------------------
create table public.disaster_events (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  disaster_type  text not null check (disaster_type in
                   ('typhoon', 'flood', 'earthquake', 'landslide', 'storm_surge', 'tsunami', 'other')),
  description    text,
  start_date     date not null,
  end_date       date,
  status         text not null default 'active' check (status in ('active', 'monitoring', 'ended')),
  is_sample      boolean not null default false,
  created_by     uuid references public.profiles (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint event_dates_valid check (end_date is null or end_date >= start_date)
);

-- 10. event_barangays (M:N disaster_events <-> barangays) ---------------
create table public.event_barangays (
  event_id     uuid not null references public.disaster_events (id) on delete cascade,
  barangay_id  smallint not null references public.barangays (id) on delete restrict,
  primary key (event_id, barangay_id)
);
create index event_barangays_barangay_idx on public.event_barangays (barangay_id);

-- 11. affected_areas ---------------------------------------------------
create table public.affected_areas (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null,
  barangay_id          smallint not null references public.barangays (id) on delete restrict,
  event_id             uuid references public.disaster_events (id) on delete set null,
  hazard_type          text not null check (hazard_type in
                         ('flooding', 'landslide', 'road_damage', 'strong_winds', 'storm_surge', 'other')),
  severity             text not null check (severity in ('high', 'moderate', 'low')),
  description          text,
  date_reported        date not null default current_date,
  verification_status  text not null default 'unverified' check (verification_status in ('verified', 'unverified')),
  latitude             double precision not null check (latitude between -90 and 90),
  longitude            double precision not null check (longitude between -180 and 180),
  boundary             jsonb,   -- optional GeoJSON Polygon geometry
  image_paths          text[] not null default '{}',
  is_sample            boolean not null default false,
  created_by           uuid references public.profiles (id) on delete set null,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create index affected_areas_barangay_idx on public.affected_areas (barangay_id);
create index affected_areas_severity_idx on public.affected_areas (severity);
create index affected_areas_event_idx on public.affected_areas (event_id);

-- 12. community_reports ------------------------------------------------
create table public.community_reports (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  category     text not null check (category in
                 ('flooding', 'landslide', 'road_damage', 'strong_winds', 'storm_surge', 'unsafe_area', 'other')),
  title        text not null check (char_length(title) between 5 and 120),
  description  text not null check (char_length(description) between 10 and 2000),
  barangay_id  smallint not null references public.barangays (id) on delete restrict,
  latitude     double precision check (latitude between -90 and 90),
  longitude    double precision check (longitude between -180 and 180),
  image_path   text,
  status       text not null default 'pending'
                 check (status in ('pending', 'under_review', 'verified', 'rejected', 'resolved')),
  admin_notes  text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index community_reports_user_idx on public.community_reports (user_id, created_at desc);
create index community_reports_status_idx on public.community_reports (status);

-- 13. report_status_history --------------------------------------------
create table public.report_status_history (
  id          bigint generated always as identity primary key,
  report_id   uuid not null references public.community_reports (id) on delete cascade,
  old_status  text,
  new_status  text not null,
  note        text,
  changed_by  uuid references public.profiles (id) on delete set null,
  changed_at  timestamptz not null default now()
);
create index report_status_history_report_idx on public.report_status_history (report_id, changed_at desc);

-- 14. announcements ----------------------------------------------------
create table public.announcements (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 5 and 150),
  body          text not null,
  category      text not null check (category in
                  ('urgent_alert', 'evacuation_notice', 'weather_warning', 'relief_distribution', 'general_notice')),
  priority      text not null default 'normal' check (priority in ('urgent', 'high', 'normal')),
  barangay_id   smallint references public.barangays (id) on delete set null,  -- null = city-wide
  status        text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at  timestamptz,
  expires_at    timestamptz,
  is_sample     boolean not null default false,
  created_by    uuid references public.profiles (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint announcement_expiry_valid check (expires_at is null or published_at is null or expires_at > published_at)
);
create index announcements_status_idx on public.announcements (status, published_at desc);

-- 15. center_updates (occupancy history, written by trigger) ------------
create table public.center_updates (
  id                 bigint generated always as identity primary key,
  center_id          uuid not null references public.evacuation_centers (id) on delete cascade,
  current_occupancy  integer not null,
  status             text not null,
  updated_by         uuid references public.profiles (id) on delete set null,
  created_at         timestamptz not null default now()
);
create index center_updates_center_idx on public.center_updates (center_id, created_at desc);

-- 16. activity_logs ----------------------------------------------------
create table public.activity_logs (
  id            bigint generated always as identity primary key,
  actor_id      uuid references public.profiles (id) on delete set null,
  action        text not null,
  action_type   text not null check (action_type in ('create', 'update', 'delete', 'status_change')),
  table_name    text not null,
  record_id     text,
  record_label  text,
  created_at    timestamptz not null default now()
);
create index activity_logs_created_idx on public.activity_logs (created_at desc);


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


-- =====================================================================
-- EvacReady Mati · 0003 Row Level Security and Storage policies
-- Every application table has RLS enabled with explicit policies for
-- SELECT / INSERT / UPDATE / DELETE.
-- =====================================================================

-- Ensure PostgREST roles have schema, table, and sequence privileges
-- (RLS policies below still enforce row-level access control).
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.dashboard_summary() to anon, authenticated;

alter table public.barangays              enable row level security;
alter table public.profiles               enable row level security;
alter table public.evacuation_centers     enable row level security;
alter table public.supply_items           enable row level security;
alter table public.center_inventory       enable row level security;
alter table public.inventory_transactions enable row level security;
alter table public.stores                 enable row level security;
alter table public.store_products         enable row level security;
alter table public.disaster_events        enable row level security;
alter table public.event_barangays        enable row level security;
alter table public.affected_areas         enable row level security;
alter table public.community_reports      enable row level security;
alter table public.report_status_history  enable row level security;
alter table public.announcements          enable row level security;
alter table public.center_updates         enable row level security;
alter table public.activity_logs          enable row level security;

-- ---------------------------------------------------------------------
-- Public reference/location data: readable by everyone (landing page map),
-- writable by admins only.
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'barangays', 'evacuation_centers', 'supply_items', 'center_inventory', 'stores',
    'store_products', 'disaster_events', 'event_barangays', 'affected_areas'
  ] loop
    execute format('create policy "%1$s: public read" on public.%1$I for select to anon, authenticated using (true)', t);
    execute format('create policy "%1$s: admin insert" on public.%1$I for insert to authenticated with check (public.is_admin())', t);
    execute format('create policy "%1$s: admin update" on public.%1$I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create policy "%1$s: admin delete" on public.%1$I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- profiles ---------------------------------------------------------------
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
-- Rows are created by the handle_new_user trigger (security definer); clients cannot insert.
create policy "profiles: no client insert" on public.profiles
  for insert to authenticated with check (false);
create policy "profiles: update own or admin" on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());
create policy "profiles: admin delete" on public.profiles
  for delete to authenticated using (public.is_admin());

-- inventory_transactions (admin only) ------------------------------------
create policy "inventory_transactions: admin read" on public.inventory_transactions
  for select to authenticated using (public.is_admin());
create policy "inventory_transactions: admin insert" on public.inventory_transactions
  for insert to authenticated with check (public.is_admin());
create policy "inventory_transactions: no update" on public.inventory_transactions
  for update to authenticated using (false);
create policy "inventory_transactions: admin delete" on public.inventory_transactions
  for delete to authenticated using (public.is_admin());

-- community_reports -------------------------------------------------------
create policy "community_reports: own, verified or admin" on public.community_reports
  for select to authenticated
  using (user_id = auth.uid() or status = 'verified' or public.is_admin());
create policy "community_reports: user submits own" on public.community_reports
  for insert to authenticated
  with check (user_id = auth.uid());
create policy "community_reports: admin update" on public.community_reports
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "community_reports: admin delete" on public.community_reports
  for delete to authenticated using (public.is_admin());

-- report_status_history (written by trigger) ------------------------------
create policy "report_status_history: owner or admin read" on public.report_status_history
  for select to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.community_reports r where r.id = report_id and r.user_id = auth.uid())
  );
create policy "report_status_history: no client insert" on public.report_status_history
  for insert to authenticated with check (false);
create policy "report_status_history: no update" on public.report_status_history
  for update to authenticated using (false);
create policy "report_status_history: admin delete" on public.report_status_history
  for delete to authenticated using (public.is_admin());

-- announcements -----------------------------------------------------------
create policy "announcements: published or admin read" on public.announcements
  for select to anon, authenticated
  using (
    (status = 'published' and (expires_at is null or expires_at > now()))
    or public.is_admin()
  );
create policy "announcements: admin insert" on public.announcements
  for insert to authenticated with check (public.is_admin());
create policy "announcements: admin update" on public.announcements
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "announcements: admin delete" on public.announcements
  for delete to authenticated using (public.is_admin());

-- center_updates (written by trigger) ------------------------------------
create policy "center_updates: admin read" on public.center_updates
  for select to authenticated using (public.is_admin());
create policy "center_updates: no client insert" on public.center_updates
  for insert to authenticated with check (false);
create policy "center_updates: no update" on public.center_updates
  for update to authenticated using (false);
create policy "center_updates: admin delete" on public.center_updates
  for delete to authenticated using (public.is_admin());

-- activity_logs (written by trigger) -------------------------------------
create policy "activity_logs: admin read" on public.activity_logs
  for select to authenticated using (public.is_admin());
create policy "activity_logs: no client insert" on public.activity_logs
  for insert to authenticated with check (false);
create policy "activity_logs: no update" on public.activity_logs
  for update to authenticated using (false);
create policy "activity_logs: no delete" on public.activity_logs
  for delete to authenticated using (false);

-- ---------------------------------------------------------------------
-- Storage
--   report-images : private. Users upload into "<auth.uid()>/..." only.
--   area-images   : public read, admin write.
-- Size (5 MB) and MIME types are enforced by the bucket configuration.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('report-images', 'report-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('area-images',   'area-images',   true,  5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "report-images: owner upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'report-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "report-images: owner or admin read" on storage.objects
  for select to authenticated
  using (bucket_id = 'report-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "report-images: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'report-images' and public.is_admin());

create policy "area-images: public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'area-images');
create policy "area-images: admin upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'area-images' and public.is_admin());
create policy "area-images: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'area-images' and public.is_admin());
create policy "area-images: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'area-images' and public.is_admin());


-- =====================================================================
-- EvacReady Mati · 0004 User Management (Block/Delete) & Full Activity Logs
-- =====================================================================

-- 1. Add block status columns to profiles --------------------------------
alter table public.profiles
  add column if not exists is_blocked boolean not null default false,
  add column if not exists blocked_reason text;

-- 2. Helper to check whether the current authenticated user is blocked ---
create or replace function public.is_blocked_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select is_blocked from public.profiles where id = auth.uid()),
    false
  );
$$;
grant execute on function public.is_blocked_user() to anon, authenticated;

-- 3. Protect role, email, and block status from self-modification --------
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (
    new.role is distinct from old.role
    or new.email is distinct from old.email
    or new.is_blocked is distinct from old.is_blocked
    or new.blocked_reason is distinct from old.blocked_reason
  )
     and not public.is_admin()
     and auth.uid() is not null then
    raise exception 'Only an administrator can change role, email, or block status.';
  end if;
  return new;
end;
$$;

-- 4. Prevent blocked users from submitting reports or editing profile ----
drop policy if exists "community_reports: user submits own" on public.community_reports;
create policy "community_reports: user submits own" on public.community_reports
  for insert to authenticated
  with check (user_id = auth.uid() and not public.is_blocked_user());

drop policy if exists "profiles: update own or admin" on public.profiles;
create policy "profiles: update own or admin" on public.profiles
  for update to authenticated
  using ((id = auth.uid() and not public.is_blocked_user()) or public.is_admin())
  with check ((id = auth.uid() and not public.is_blocked_user()) or public.is_admin());

-- 5. Activity logs: track BOTH Admin and Standard User actions -----------
create or replace function public.log_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row jsonb;
  v_old jsonb;
  v_type text;
  v_label text;
  v_action text;
begin
  if auth.uid() is null then
    return coalesce(new, old);
  end if;

  if tg_op = 'DELETE' then
    v_row := to_jsonb(old);
    v_type := 'delete';
  elsif tg_op = 'INSERT' then
    v_row := to_jsonb(new);
    v_type := 'create';
  else
    v_row := to_jsonb(new);
    v_old := to_jsonb(old);
    if tg_table_name = 'profiles' and (v_old ->> 'is_blocked') is distinct from (v_row ->> 'is_blocked') then
      v_type := 'status_change';
      v_action := case when (v_row ->> 'is_blocked')::boolean then 'Blocked user' else 'Unblocked user' end;
    elsif (v_old ->> 'status') is distinct from (v_row ->> 'status') then
      v_type := 'status_change';
    else
      v_type := 'update';
    end if;
  end if;

  v_label := coalesce(
    v_row ->> 'name',
    v_row ->> 'title',
    v_row ->> 'full_name',
    v_row ->> 'email',
    v_row ->> 'id'
  );

  v_action := coalesce(
    v_action,
    initcap(replace(v_type, '_', ' ')) || ' ' || replace(tg_table_name, '_', ' ')
  );

  insert into public.activity_logs (actor_id, action, action_type, table_name, record_id, record_label)
  values (
    auth.uid(),
    v_action,
    v_type,
    tg_table_name,
    coalesce(v_row ->> 'id', v_row ->> 'center_id'),
    v_label
  );

  return coalesce(new, old);
end;
$$;

-- Attach activity logging to profiles and inventory_transactions as well
drop trigger if exists profiles_activity on public.profiles;
create trigger profiles_activity
  after update or delete on public.profiles
  for each row execute function public.log_activity();

drop trigger if exists inventory_transactions_activity on public.inventory_transactions;
create trigger inventory_transactions_activity
  after insert or delete on public.inventory_transactions
  for each row execute function public.log_activity();

-- Allow Admins to read all logs, and Standard Users to read their own logs
drop policy if exists "activity_logs: admin read" on public.activity_logs;
create policy "activity_logs: own or admin read" on public.activity_logs
  for select to authenticated
  using (actor_id = auth.uid() or public.is_admin());

-- 6. Admin RPC to permanently delete a user from auth.users (cascades) ---
create or replace function public.admin_delete_user(target_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_email text;
begin
  if not public.is_admin() then
    raise exception 'Only administrators can delete user accounts.' using errcode = '42501';
  end if;

  if target_user_id = auth.uid() then
    raise exception 'You cannot delete your own administrator account.';
  end if;

  select email into v_email from public.profiles where id = target_user_id;

  insert into public.activity_logs (actor_id, action, action_type, table_name, record_id, record_label)
  values (auth.uid(), 'Deleted user account', 'delete', 'profiles', target_user_id::text, coalesce(v_email, target_user_id::text));

  delete from auth.users where id = target_user_id;
end;
$$;
grant execute on function public.admin_delete_user(uuid) to authenticated;

