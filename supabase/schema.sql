-- EvacReady Mati — Complete Database Schema
-- Supabase PostgreSQL | Run in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PROFILES (linked to auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT,
  phone       TEXT,
  role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. BARANGAYS
-- ============================================================
CREATE TABLE IF NOT EXISTS barangays (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL UNIQUE,
  district   TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 3. EVACUATION CENTERS
-- ============================================================
CREATE TABLE IF NOT EXISTS evacuation_centers (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name              TEXT NOT NULL,
  description       TEXT,
  barangay_id       UUID NOT NULL REFERENCES barangays(id) ON DELETE RESTRICT,
  address           TEXT NOT NULL,
  latitude          NUMERIC(10,7) NOT NULL CHECK (latitude BETWEEN 6.5 AND 7.5),
  longitude         NUMERIC(10,7) NOT NULL CHECK (longitude BETWEEN 126.0 AND 126.5),
  contact_number    TEXT,
  max_capacity      INTEGER NOT NULL CHECK (max_capacity > 0),
  current_occupancy INTEGER NOT NULL DEFAULT 0 CHECK (current_occupancy >= 0),
  facilities        TEXT[] NOT NULL DEFAULT '{}',
  status            TEXT NOT NULL DEFAULT 'available'
                      CHECK (status IN ('available','nearly_full','full','unavailable')),
  is_published      BOOLEAN NOT NULL DEFAULT FALSE,
  last_updated      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT occupancy_le_capacity CHECK (current_occupancy <= max_capacity)
);

-- ============================================================
-- 4. SUPPLY ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS supply_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL UNIQUE,
  category    TEXT NOT NULL CHECK (category IN ('food','water','hygiene','medical','blankets','clothing','other')),
  unit        TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 5. CENTER INVENTORY (M:N — evacuation_centers <-> supply_items)
-- ============================================================
CREATE TABLE IF NOT EXISTS center_inventory (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id     UUID NOT NULL REFERENCES evacuation_centers(id) ON DELETE CASCADE,
  supply_id     UUID NOT NULL REFERENCES supply_items(id) ON DELETE CASCADE,
  quantity      INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  minimum_stock INTEGER NOT NULL DEFAULT 0 CHECK (minimum_stock >= 0),
  unit          TEXT NOT NULL,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (center_id, supply_id)
);

-- ============================================================
-- 6. INVENTORY TRANSACTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS inventory_transactions (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id        UUID NOT NULL REFERENCES evacuation_centers(id) ON DELETE CASCADE,
  supply_id        UUID NOT NULL REFERENCES supply_items(id) ON DELETE CASCADE,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('incoming','outgoing')),
  quantity         INTEGER NOT NULL CHECK (quantity > 0),
  notes            TEXT,
  recorded_by      UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 7. STORES
-- ============================================================
CREATE TABLE IF NOT EXISTS stores (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name             TEXT NOT NULL,
  category         TEXT NOT NULL CHECK (category IN ('grocery','market','sari_sari','food_store','water_refilling','water_supplier','other')),
  barangay_id      UUID NOT NULL REFERENCES barangays(id) ON DELETE RESTRICT,
  address          TEXT NOT NULL,
  latitude         NUMERIC(10,7) NOT NULL CHECK (latitude BETWEEN 6.5 AND 7.5),
  longitude        NUMERIC(10,7) NOT NULL CHECK (longitude BETWEEN 126.0 AND 126.5),
  contact_number   TEXT,
  operating_hours  TEXT,
  description      TEXT,
  is_verified      BOOLEAN NOT NULL DEFAULT FALSE,
  is_published     BOOLEAN NOT NULL DEFAULT FALSE,
  last_verified_at TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 8. STORE PRODUCTS (M:N — stores <-> supply_items)
-- ============================================================
CREATE TABLE IF NOT EXISTS store_products (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id            UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  supply_id           UUID NOT NULL REFERENCES supply_items(id) ON DELETE CASCADE,
  availability_status TEXT NOT NULL DEFAULT 'unknown'
                        CHECK (availability_status IN ('available','limited','out_of_stock','unknown')),
  price               NUMERIC(10,2) CHECK (price >= 0),
  last_verified_at    TIMESTAMPTZ,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (store_id, supply_id)
);

-- ============================================================
-- 9. DISASTER EVENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS disaster_events (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  event_type  TEXT NOT NULL CHECK (event_type IN ('typhoon','flood','landslide','severe_weather','other')),
  description TEXT,
  started_at  TIMESTAMPTZ NOT NULL,
  ended_at    TIMESTAMPTZ,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 10. AFFECTED AREAS
-- ============================================================
CREATE TABLE IF NOT EXISTS affected_areas (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id            UUID NOT NULL REFERENCES disaster_events(id) ON DELETE CASCADE,
  barangay_id         UUID NOT NULL REFERENCES barangays(id) ON DELETE RESTRICT,
  name                TEXT NOT NULL,
  hazard_type         TEXT NOT NULL CHECK (hazard_type IN ('flooding','landslide','road_damage','fallen_trees','storm_damage','other')),
  severity            TEXT NOT NULL CHECK (severity IN ('low','moderate','high','critical')),
  description         TEXT,
  latitude            NUMERIC(10,7) NOT NULL CHECK (latitude BETWEEN 6.5 AND 7.5),
  longitude           NUMERIC(10,7) NOT NULL CHECK (longitude BETWEEN 126.0 AND 126.5),
  geojson_boundary    JSONB,
  verification_status TEXT NOT NULL DEFAULT 'reported'
                        CHECK (verification_status IN ('reported','verified','resolved','rejected')),
  reported_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  verified_at         TIMESTAMPTZ,
  resolved_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 11. COMMUNITY REPORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS community_reports (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL CHECK (category IN ('flooding','landslide','blocked_road','damaged_infrastructure','relief_shortage','water_shortage','incorrect_info','other')),
  description   TEXT NOT NULL,
  barangay_id   UUID NOT NULL REFERENCES barangays(id) ON DELETE RESTRICT,
  latitude      NUMERIC(10,7) CHECK (latitude BETWEEN 6.5 AND 7.5),
  longitude     NUMERIC(10,7) CHECK (longitude BETWEEN 126.0 AND 126.5),
  photo_urls    TEXT[] NOT NULL DEFAULT '{}',
  status        TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','under_review','verified','resolved','rejected')),
  admin_remarks TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 12. REPORT STATUS HISTORY
-- ============================================================
CREATE TABLE IF NOT EXISTS report_status_history (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id  UUID NOT NULL REFERENCES community_reports(id) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  changed_by UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  remarks    TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 13. ANNOUNCEMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS announcements (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT NOT NULL,
  description  TEXT NOT NULL,
  category     TEXT NOT NULL CHECK (category IN ('evacuation_notice','typhoon_advisory','flood_warning','landslide_warning','relief_distribution','center_update','general')),
  priority     TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
  event_id     UUID REFERENCES disaster_events(id) ON DELETE SET NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  expires_at   TIMESTAMPTZ,
  created_by   UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 14. CENTER UPDATES
-- ============================================================
CREATE TABLE IF NOT EXISTS center_updates (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  center_id  UUID NOT NULL REFERENCES evacuation_centers(id) ON DELETE CASCADE,
  updated_by UUID NOT NULL REFERENCES profiles(id) ON DELETE RESTRICT,
  notes      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 15. ACTIVITY LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_logs (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action     TEXT NOT NULL,
  table_name TEXT,
  record_id  TEXT,
  details    JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_centers_barangay    ON evacuation_centers(barangay_id);
CREATE INDEX IF NOT EXISTS idx_centers_status      ON evacuation_centers(status);
CREATE INDEX IF NOT EXISTS idx_stores_barangay     ON stores(barangay_id);
CREATE INDEX IF NOT EXISTS idx_stores_category     ON stores(category);
CREATE INDEX IF NOT EXISTS idx_areas_event         ON affected_areas(event_id);
CREATE INDEX IF NOT EXISTS idx_areas_barangay      ON affected_areas(barangay_id);
CREATE INDEX IF NOT EXISTS idx_areas_status        ON affected_areas(verification_status);
CREATE INDEX IF NOT EXISTS idx_reports_user        ON community_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_status      ON community_reports(status);
CREATE INDEX IF NOT EXISTS idx_inventory_center    ON center_inventory(center_id);
CREATE INDEX IF NOT EXISTS idx_logs_user           ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_created        ON activity_logs(created_at DESC);
