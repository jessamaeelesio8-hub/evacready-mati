-- =====================================================================
-- EvacReady Mati · seed data
--
-- Barangay names are the 26 official barangays of Mati City.
-- EVERY other record is SAMPLE DATA (is_sample = true) for development
-- and demonstration. Names say "Sample", coordinates are approximate
-- placements around Mati City and are NOT verified real-world locations,
-- capacities or hazard boundaries. Replace with official LGU/CDRRMO data
-- before any real use.
-- =====================================================================

insert into public.barangays (name) values
  ('Badas'), ('Bobon'), ('Buso'), ('Cabuaya'), ('Central'), ('Culian'), ('Dahican'),
  ('Danao'), ('Dawan'), ('Don Enrique Lopez'), ('Don Martin Marundan'),
  ('Don Salvador Lopez Sr.'), ('Langka'), ('Lawigan'), ('Libudon'), ('Luban'),
  ('Macambol'), ('Mamali'), ('Matiao'), ('Mayo'), ('Sainz'), ('Sanghay'),
  ('Tagabakid'), ('Tagbinonga'), ('Taguibo'), ('Tamisan')
on conflict (name) do nothing;

-- Evacuation centers (sample) ------------------------------------------------
insert into public.evacuation_centers
  (name, barangay_id, address, latitude, longitude, capacity, current_occupancy, status, contact_number, is_sample)
values
  ('Sample Evacuation Center A', (select id from barangays where name = 'Central'), 'Sample address · Central district', 6.9560, 126.2150, 240, 160, 'available', null, true),
  ('Sample Evacuation Center B', (select id from barangays where name = 'Dahican'), 'Sample address · Dahican coastal road', 6.9320, 126.2610, 125, 118, 'nearly_full', null, true),
  ('Sample Evacuation Center C', (select id from barangays where name = 'Matiao'), 'Sample address · Matiao', 6.9720, 126.1960, 90, 90, 'full', null, true),
  ('Sample Evacuation Center D', (select id from barangays where name = 'Sainz'), 'Sample address · Sainz', 6.9420, 126.1980, 70, 0, 'temporarily_closed', null, true);

-- Supply items -------------------------------------------------------------
insert into public.supply_items (name, category, unit, low_stock_threshold) values
  ('Family food pack', 'food_packs', 'packs', 50),
  ('Bottled drinking water (1L)', 'drinking_water', 'bottles', 100),
  ('Hygiene kit', 'hygiene_kits', 'kits', 30),
  ('First-aid medicine kit', 'medicines', 'kits', 10),
  ('Blanket', 'blankets', 'pcs', 40),
  ('Flashlight with batteries', 'emergency_supplies', 'pcs', 20),
  ('Rice (5 kg)', 'food_packs', 'sacks', 20),
  ('Water container (20L)', 'drinking_water', 'containers', 15)
on conflict (name) do nothing;

-- Stores / food & water locations (sample) --------------------------------
insert into public.stores
  (name, category, barangay_id, address, latitude, longitude, contact_number, operating_status, is_sample)
values
  ('Sample Grocery A', 'grocery', (select id from barangays where name = 'Central'), 'Sample address · Central market area', 6.9585, 126.2235, null, 'open', true),
  ('Sample Public Market', 'public_market', (select id from barangays where name = 'Central'), 'Sample address · Central', 6.9540, 126.2200, null, 'limited', true),
  ('Sample Sari-sari Store B', 'sari_sari_store', (select id from barangays where name = 'Sainz'), 'Sample address · Sainz', 6.9455, 126.2050, null, 'open', true),
  ('Sample Food Supplier C', 'food_supplier', (select id from barangays where name = 'Matiao'), 'Sample address · Matiao', 6.9690, 126.2060, null, 'closed', true),
  ('Sample Water Refilling Station A', 'water_refilling_station', (select id from barangays where name = 'Central'), 'Sample address · Central', 6.9610, 126.2120, null, 'open', true),
  ('Sample Water Refilling Station B', 'water_refilling_station', (select id from barangays where name = 'Dahican'), 'Sample address · Dahican', 6.9370, 126.2560, null, 'open', true),
  ('Sample Drinking Water Supplier', 'drinking_water_supplier', (select id from barangays where name = 'Dahican'), 'Sample address · Dahican', 6.9290, 126.2480, null, 'limited', true);

insert into public.store_products (store_id, item_id, availability)
select s.id, i.id, x.availability
from (values
  ('Sample Grocery A', 'Rice (5 kg)', 'available'),
  ('Sample Grocery A', 'Bottled drinking water (1L)', 'limited'),
  ('Sample Public Market', 'Rice (5 kg)', 'limited'),
  ('Sample Sari-sari Store B', 'Bottled drinking water (1L)', 'available'),
  ('Sample Food Supplier C', 'Family food pack', 'out_of_stock'),
  ('Sample Water Refilling Station A', 'Water container (20L)', 'available'),
  ('Sample Water Refilling Station B', 'Water container (20L)', 'limited'),
  ('Sample Drinking Water Supplier', 'Bottled drinking water (1L)', 'available')
) as x(store, item, availability)
join public.stores s on s.name = x.store
join public.supply_items i on i.name = x.item;

-- Center inventory (sample) -------------------------------------------------
insert into public.center_inventory (center_id, item_id, quantity)
select c.id, i.id, x.qty
from (values
  ('Sample Evacuation Center A', 'Family food pack', 180),
  ('Sample Evacuation Center A', 'Bottled drinking water (1L)', 400),
  ('Sample Evacuation Center A', 'Blanket', 35),
  ('Sample Evacuation Center B', 'Family food pack', 40),
  ('Sample Evacuation Center B', 'Hygiene kit', 0),
  ('Sample Evacuation Center B', 'First-aid medicine kit', 8),
  ('Sample Evacuation Center C', 'Bottled drinking water (1L)', 60),
  ('Sample Evacuation Center C', 'Flashlight with batteries', 25)
) as x(center, item, qty)
join public.evacuation_centers c on c.name = x.center
join public.supply_items i on i.name = x.item;

-- Disaster event (sample) ---------------------------------------------------
insert into public.disaster_events (name, disaster_type, description, start_date, status, is_sample)
values
  ('Sample Typhoon Exercise', 'typhoon', 'Illustrative typhoon scenario for system demonstration. Not a real event.', current_date - 2, 'active', true),
  ('Sample Flood Drill (past)', 'flood', 'Illustrative past flood drill used to show event history.', current_date - 60, 'ended', true);

update public.disaster_events set end_date = current_date - 58 where name = 'Sample Flood Drill (past)';

insert into public.event_barangays (event_id, barangay_id)
select e.id, b.id
from public.disaster_events e
join public.barangays b on b.name in ('Central', 'Dahican', 'Matiao')
where e.name = 'Sample Typhoon Exercise';

-- Affected areas (sample; boundaries are illustrative only) -----------------
insert into public.affected_areas
  (name, barangay_id, event_id, hazard_type, severity, description, date_reported, verification_status, latitude, longitude, boundary, is_sample)
values
  ('Sample low-lying zone (Central)', (select id from barangays where name = 'Central'),
   (select id from disaster_events where name = 'Sample Typhoon Exercise'),
   'flooding', 'high', 'Illustrative flood-prone zone for demonstration only.', current_date, 'verified',
   6.9500, 126.2170,
   '{"type":"Polygon","coordinates":[[[126.2120,6.9530],[126.2215,6.9540],[126.2240,6.9480],[126.2170,6.9455],[126.2110,6.9480],[126.2120,6.9530]]]}', true),
  ('Sample slope concern (Matiao)', (select id from barangays where name = 'Matiao'),
   (select id from disaster_events where name = 'Sample Typhoon Exercise'),
   'landslide', 'moderate', 'Illustrative slope-instability area.', current_date - 1, 'verified',
   6.9650, 126.2290,
   '{"type":"Polygon","coordinates":[[[126.2260,6.9690],[126.2330,6.9680],[126.2340,6.9620],[126.2270,6.9615],[126.2260,6.9690]]]}', true),
  ('Sample road damage (Central)', (select id from barangays where name = 'Central'), null,
   'road_damage', 'low', 'Illustrative road damage segment.', current_date - 1, 'verified',
   6.9625, 126.2060,
   '{"type":"Polygon","coordinates":[[[126.2040,6.9645],[126.2085,6.9640],[126.2080,6.9605],[126.2035,6.9610],[126.2040,6.9645]]]}', true),
  ('Sample unverified surge report (Dahican)', (select id from barangays where name = 'Dahican'), null,
   'storm_surge', 'moderate', 'Illustrative unverified hazard awaiting validation.', current_date, 'unverified',
   6.9330, 126.2540,
   '{"type":"Polygon","coordinates":[[[126.2510,6.9355],[126.2570,6.9350],[126.2575,6.9305],[126.2515,6.9310],[126.2510,6.9355]]]}', true);

-- Announcements (sample) ----------------------------------------------------
insert into public.announcements (title, body, category, priority, barangay_id, status, published_at, is_sample)
values
  ('Flood advisory for low-lying areas', 'Sample advisory: residents of low-lying areas are advised to monitor official channels and prepare go-bags. This is illustrative content.',
   'urgent_alert', 'urgent', (select id from barangays where name = 'Central'), 'published', now() - interval '3 hours', true),
  ('Relief distribution schedule', 'Sample notice: relief distribution schedule for Sample Evacuation Center A. Illustrative content only.',
   'relief_distribution', 'normal', null, 'published', now() - interval '4 hours', true),
  ('Weather monitoring update', 'Sample weather notice for demonstration. Follow PAGASA and the City DRRM Office for official updates.',
   'weather_warning', 'high', null, 'published', now() - interval '1 day', true),
  ('Draft evacuation notice', 'Sample draft notice not yet published.', 'evacuation_notice', 'high',
   (select id from barangays where name = 'Dahican'), 'draft', null, true);
