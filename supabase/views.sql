-- EvacReady Mati — SQL Views
-- Run AFTER schema.sql

CREATE OR REPLACE VIEW evacuation_center_availability AS
SELECT
  ec.id, ec.name,
  b.name AS barangay_name,
  ec.address, ec.max_capacity, ec.current_occupancy,
  ec.max_capacity - ec.current_occupancy AS remaining_capacity,
  ROUND(ec.current_occupancy::NUMERIC / NULLIF(ec.max_capacity,0) * 100, 1) AS occupancy_percent,
  ec.status, ec.is_published, ec.facilities, ec.contact_number,
  ec.latitude, ec.longitude, ec.last_updated
FROM evacuation_centers ec
JOIN barangays b ON b.id = ec.barangay_id;

CREATE OR REPLACE VIEW affected_area_summary AS
SELECT
  aa.id, aa.name, aa.hazard_type, aa.severity, aa.verification_status,
  aa.description, aa.latitude, aa.longitude, aa.reported_at, aa.verified_at,
  b.name AS barangay_name, de.name AS event_name, de.event_type
FROM affected_areas aa
JOIN barangays b ON b.id = aa.barangay_id
JOIN disaster_events de ON de.id = aa.event_id
WHERE aa.verification_status != 'rejected';

CREATE OR REPLACE VIEW store_product_availability AS
SELECT
  sp.id, s.name AS store_name, s.category AS store_category,
  b.name AS barangay_name, si.name AS product_name,
  si.category AS product_category, si.unit,
  sp.availability_status, sp.price, sp.last_verified_at,
  s.latitude, s.longitude
FROM store_products sp
JOIN stores s ON s.id = sp.store_id
JOIN supply_items si ON si.id = sp.supply_id
JOIN barangays b ON b.id = s.barangay_id
WHERE s.is_published = TRUE;

CREATE OR REPLACE VIEW inventory_low_stock AS
SELECT
  ci.id, ec.name AS center_name, si.name AS supply_name,
  si.category, ci.quantity, ci.minimum_stock, ci.unit, ci.updated_at
FROM center_inventory ci
JOIN evacuation_centers ec ON ec.id = ci.center_id
JOIN supply_items si ON si.id = ci.supply_id
WHERE ci.quantity <= ci.minimum_stock;

CREATE OR REPLACE VIEW dashboard_summary AS
SELECT
  (SELECT COUNT(*) FROM evacuation_centers) AS total_centers,
  (SELECT COUNT(*) FROM evacuation_centers WHERE status = 'available') AS available_centers,
  (SELECT COUNT(*) FROM evacuation_centers WHERE status = 'nearly_full') AS nearly_full_centers,
  (SELECT COUNT(*) FROM evacuation_centers WHERE status = 'full') AS full_centers,
  (SELECT COUNT(*) FROM affected_areas) AS total_affected_areas,
  (SELECT COUNT(*) FROM affected_areas WHERE verification_status = 'verified') AS verified_affected_areas,
  (SELECT COUNT(*) FROM community_reports WHERE status = 'pending') AS pending_reports,
  (SELECT COUNT(*) FROM stores WHERE is_published = TRUE) AS total_stores,
  (SELECT COUNT(*) FROM supply_items) AS total_supply_types,
  (SELECT COUNT(*) FROM profiles WHERE role = 'user') AS total_users;
