# EvacReady Mati — Database & Security Documentation

This document reflects the actual implemented Supabase PostgreSQL schema in `supabase/migrations/0001_schema.sql`, `0002_functions_triggers_views.sql`, and `0003_rls_policies.sql`.

---

## 1. Entity-Relationship Diagram (Crow's Foot Notation)

```mermaid
erDiagram
    BARANGAYS ||--o{ PROFILES : "resides in"
    BARANGAYS ||--o{ EVACUATION_CENTERS : "located in"
    BARANGAYS ||--o{ STORES : "located in"
    BARANGAYS ||--o{ AFFECTED_AREAS : "located in"
    BARANGAYS ||--o{ COMMUNITY_REPORTS : "reported in"
    BARANGAYS ||--o{ ANNOUNCEMENTS : "targets"
    BARANGAYS ||--o{ EVENT_BARANGAYS : "affected by"

    DISASTER_EVENTS ||--o{ EVENT_BARANGAYS : "impacts"
    DISASTER_EVENTS ||--o{ AFFECTED_AREAS : "associates"

    EVACUATION_CENTERS ||--o{ CENTER_INVENTORY : "stocks"
    SUPPLY_ITEMS ||--o{ CENTER_INVENTORY : "stocked at"
    EVACUATION_CENTERS ||--o{ INVENTORY_TRANSACTIONS : "logs movement"
    SUPPLY_ITEMS ||--o{ INVENTORY_TRANSACTIONS : "moved item"
    EVACUATION_CENTERS ||--o{ CENTER_UPDATES : "tracks occupancy"

    STORES ||--o{ STORE_PRODUCTS : "offers"
    SUPPLY_ITEMS ||--o{ STORE_PRODUCTS : "sold at"

    PROFILES ||--o{ COMMUNITY_REPORTS : "submits"
    COMMUNITY_REPORTS ||--o{ REPORT_STATUS_HISTORY : "tracks status"
    PROFILES ||--o{ ACTIVITY_LOGS : "performs"
```

### Genuine Many-to-Many (M:N) Relationships
1. **`center_inventory`** (`evacuation_centers` ↔ `supply_items`) — tracks current stock quantities per shelter with composite PK `(center_id, item_id)`.
2. **`store_products`** (`stores` ↔ `supply_items`) — tracks which essential supplies each food/water store carries and their availability (`available`, `limited`, `out_of_stock`).
3. **`event_barangays`** (`disaster_events` ↔ `barangays`) — tracks which Mati City barangays are affected by a given disaster event.

---

## 2. Normalization Proof (UNF → 1NF → 2NF → 3NF)

### Unnormalized Form (UNF)
If all evacuation, resource, and reporting data were placed into a single flat table:
`EvacRecord(center_name, barangay_name, address, capacity, occupancy, supplies_list, store_names, hazard_types, reporter_name, report_statuses)`
- Contains repeating groups (`supplies_list`, `store_names`, `report_statuses`), mixed entity types, and severe update/insertion/deletion anomalies.

### First Normal Form (1NF)
- Separate distinct entities (`barangays`, `evacuation_centers`, `stores`, `supply_items`, `affected_areas`, `disaster_events`, `community_reports`, `announcements`, `profiles`).
- Ensure every column holds atomic values and every table has a primary key (UUID, identity integer, or composite PK for junction tables).

### Second Normal Form (2NF)
- Eliminate partial dependencies on composite primary keys:
  - In `center_inventory(center_id, item_id, quantity, updated_at)`, `quantity` and `updated_at` depend on the full composite key `(center_id, item_id)`. Attributes depending only on `center_id` (e.g., `capacity`, `address`) live in `evacuation_centers`; attributes depending only on `item_id` (e.g., `category`, `unit`, `low_stock_threshold`) live in `supply_items`.
  - In `store_products(store_id, item_id, availability, updated_at)`, `availability` depends on the full composite key `(store_id, item_id)`.

### Third Normal Form (3NF)
- Eliminate transitive dependencies (non-key → non-key):
  - `barangay_name` is stored once in `barangays(id, name)` and referenced via `barangay_id` FK across `profiles`, `evacuation_centers`, `stores`, `affected_areas`, `community_reports`, and `announcements`.
  - `available_slots` on `evacuation_centers` is a PostgreSQL `GENERATED ALWAYS AS (greatest(capacity - current_occupancy, 0)) STORED` column, preventing inconsistent derived values.
  - `supply_status` (`available` / `limited` / `out_of_stock`) is computed dynamically by the view `v_center_supply_status` from `center_inventory.quantity` and `supply_items.low_stock_threshold`.

---

## 3. Data Dictionary (16 Tables)

| Table | Primary Key | Key Constraints & Foreign Keys | Purpose |
|---|---|---|---|
| `barangays` | `id` (smallint) | `name UNIQUE NOT NULL` | Official 26 barangays of Mati City |
| `profiles` | `id` (uuid) | FK `auth.users(id)`, FK `barangays(id)`, `role IN ('admin','standard_user')` | User profile & role |
| `evacuation_centers` | `id` (uuid) | FK `barangays(id)`, `CHECK (current_occupancy <= capacity)`, generated `available_slots` | Evacuation shelters |
| `supply_items` | `id` (uuid) | `name UNIQUE NOT NULL`, `category CHECK` | Relief & store supply catalog |
| `center_inventory` | `(center_id, item_id)` | FK `evacuation_centers`, FK `supply_items`, `quantity >= 0` | M:N shelter stock levels |
| `inventory_transactions` | `id` (uuid) | FK `evacuation_centers`, FK `supply_items`, `quantity > 0` | Stock-in / stock-out / adjustment log |
| `stores` | `id` (uuid) | FK `barangays(id)`, `category CHECK`, `operating_status CHECK` | Food & water locations |
| `store_products` | `(store_id, item_id)` | FK `stores`, FK `supply_items`, `availability CHECK` | M:N products offered by stores |
| `disaster_events` | `id` (uuid) | `CHECK (end_date IS NULL OR end_date >= start_date)` | Active & past disaster events |
| `event_barangays` | `(event_id, barangay_id)` | FK `disaster_events`, FK `barangays` | M:N barangays impacted by event |
| `affected_areas` | `id` (uuid) | FK `barangays`, FK `disaster_events`, `severity CHECK`, GeoJSON `boundary` | Reported hazard zones |
| `community_reports` | `id` (uuid) | FK `profiles(id)`, FK `barangays(id)`, `status CHECK` | Resident incident reports |
| `report_status_history` | `id` (bigint) | FK `community_reports(id)` | Status audit trail per report |
| `announcements` | `id` (uuid) | FK `barangays(id)`, `priority CHECK`, `status CHECK` | Public alerts & notices |
| `center_updates` | `id` (bigint) | FK `evacuation_centers(id)` | Shelter occupancy history |
| `activity_logs` | `id` (bigint) | FK `profiles(id)`, `action_type CHECK` | Admin audit log |

---

## 4. SQL Functions, Triggers & Views

- **`is_admin()`** — `SECURITY DEFINER` helper checking whether `auth.uid()` has `role = 'admin'` in `profiles`.
- **`handle_new_user()`** (trigger on `auth.users`) — Automatically creates a `profiles` row on registration with hardcoded `role = 'standard_user'`.
- **`protect_profile_fields()`** (trigger on `profiles`) — Blocks non-admins from escalating `role` or changing `email`.
- **`enforce_report_defaults()` & `track_report_status()`** (triggers on `community_reports`) — Forces resident submissions to start as `pending` and records every status transition in `report_status_history`.
- **`apply_inventory_transaction()`** (trigger on `inventory_transactions`) — Atomically updates `center_inventory` and rejects stock-outs that would drop quantity below zero.
- **`record_center_update()`** (trigger on `evacuation_centers`) — Records occupancy/status changes into `center_updates`.
- **`log_activity()`** (trigger on admin-managed tables) — Automatically logs admin creates, updates, status changes, and deletes into `activity_logs`.
- **`v_center_supply_status`** (view with `security_invoker = true`) — Joins `center_inventory`, `evacuation_centers`, and `supply_items` to compute `supply_status`.
- **`dashboard_summary()`** (SQL RPC function) — Aggregates live KPI counts, resource availability breakdown, and hazard counts for the dashboards.

---

## 5. Row Level Security (RLS) Summary

RLS is enabled on **all 16 tables** plus both Storage buckets (`report-images` private, `area-images` public read / admin write):

- **Public reference & location tables** (`barangays`, `evacuation_centers`, `supply_items`, `center_inventory`, `stores`, `store_products`, `disaster_events`, `event_barangays`, `affected_areas`): `SELECT` allowed for `anon` and `authenticated`; `INSERT`/`UPDATE`/`DELETE` restricted to `is_admin()`.
- **`community_reports`**: Residents can `INSERT` their own reports (`user_id = auth.uid()`) and `SELECT` their own or `verified` reports; only `is_admin()` can `UPDATE` or `DELETE`.
- **`announcements`**: Public/residents can `SELECT` only `published` and non-expired announcements; only `is_admin()` can manage all drafts/published/archived records.
- **`inventory_transactions`, `center_updates`, `activity_logs`**: `SELECT` restricted to `is_admin()`; audit tables block direct client writes because triggers populate them.
