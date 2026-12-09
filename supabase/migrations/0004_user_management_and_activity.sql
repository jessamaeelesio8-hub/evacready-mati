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
