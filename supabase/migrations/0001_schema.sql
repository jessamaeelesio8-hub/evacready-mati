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
