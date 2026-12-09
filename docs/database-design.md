# Database Design — EvacReady Mati

## Entity Relationship Summary

### Core Entities
- **profiles** — Registered users (admin or user role)
- **barangays** — Mati City barangay directory (34 barangays)
- **evacuation_centers** — Shelter locations with capacity tracking
- **supply_items** — Catalog of relief goods and products
- **stores** — Food establishments and water stations
- **disaster_events** — Typhoon, flood, landslide events
- **affected_areas** — Hazard locations linked to events
- **community_reports** — Resident-submitted incident reports
- **announcements** — Emergency notices published by admin

### Junction Tables (Many-to-Many)

**center_inventory** (evacuation_centers ↔ supply_items)
- A center can stock many supply types
- The same supply type can exist at multiple centers
- Unique constraint: (center_id, supply_id)
- Tracks quantity and minimum_stock per center per supply

**store_products** (stores ↔ supply_items)
- A store can sell many products
- The same product can be listed at multiple stores
- Unique constraint: (store_id, supply_id)
- Tracks availability_status and price

### Supporting Tables
- **inventory_transactions** — Incoming/outgoing stock records
- **report_status_history** — Audit trail for report status changes
- **center_updates** — Log of center information changes
- **activity_logs** — Admin action audit trail

---

## Normalization (3NF Proof)

### 1NF — First Normal Form
All tables satisfy 1NF:
- Every column holds atomic values
- No repeating groups (facilities stored as TEXT[] is a PostgreSQL array, not a comma-separated string)
- Every table has a primary key (UUID)

### 2NF — Second Normal Form
All tables satisfy 2NF:
- All non-key attributes are fully functionally dependent on the entire primary key
- Junction tables (center_inventory, store_products) use composite unique constraints but UUID PKs
- No partial dependencies exist

### 3NF — Third Normal Form
All tables satisfy 3NF:
- No transitive dependencies
- Example: evacuation_centers stores barangay_id (FK), not barangay name — the name is derived from the barangays table
- Example: community_reports stores barangay_id (FK), not barangay name
- Calculated values (remaining_capacity = max_capacity - current_occupancy) are computed in views, not stored

---

## Key Constraints

| Table | Constraint | Rule |
|---|---|---|
| profiles | CHECK | role IN ('admin', 'user') |
| evacuation_centers | CHECK | max_capacity > 0 |
| evacuation_centers | CHECK | current_occupancy >= 0 |
| evacuation_centers | CHECK | current_occupancy <= max_capacity |
| evacuation_centers | CHECK | latitude BETWEEN 6.5 AND 7.5 |
| evacuation_centers | CHECK | longitude BETWEEN 126.0 AND 126.5 |
| center_inventory | CHECK | quantity >= 0 |
| inventory_transactions | CHECK | quantity > 0 |
| affected_areas | CHECK | severity IN ('low','moderate','high','critical') |
| community_reports | CHECK | status IN ('pending','under_review','verified','resolved','rejected') |

---

## SQL Functions and Triggers

### handle_new_user()
- **Type:** AFTER INSERT trigger on auth.users
- **Purpose:** Automatically creates a profiles row with role='user' when a new user registers
- **Security:** SECURITY DEFINER with restricted search_path

### process_inventory_transaction()
- **Type:** AFTER INSERT trigger on inventory_transactions
- **Purpose:** Updates center_inventory quantity when a transaction is recorded
- **Logic:** Incoming adds stock; outgoing subtracts stock; raises exception if insufficient stock
- **Security:** Prevents negative inventory at the database level

### update_center_status()
- **Type:** BEFORE UPDATE trigger on evacuation_centers
- **Purpose:** Auto-updates status field based on occupancy ratio
- **Logic:** ≥100% = full, ≥85% = nearly_full, else = available

### log_report_status_change()
- **Type:** AFTER UPDATE trigger on community_reports
- **Purpose:** Records every status change in report_status_history

---

## Views

| View | Purpose |
|---|---|
| evacuation_center_availability | Centers with remaining capacity and occupancy percent |
| affected_area_summary | Active hazards with event and barangay info |
| store_product_availability | Products with store details (published stores only) |
| inventory_low_stock | Items at or below minimum stock level |
| dashboard_summary | Aggregated KPIs for admin dashboard |
