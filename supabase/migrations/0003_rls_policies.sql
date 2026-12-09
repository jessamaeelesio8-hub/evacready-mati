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
