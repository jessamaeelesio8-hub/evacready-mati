-- EvacReady Mati — Seed Data
-- DEMO DATA ONLY — Replace with verified official information before production use.
-- All records are clearly labeled as demonstration data.

-- ============================================================
-- BARANGAYS OF MATI CITY (Official list, Davao Oriental)
-- Source: Philippine Statistics Authority / DILG
-- ============================================================
INSERT INTO barangays (name, district) VALUES
  ('Badas', 'District 1'),
  ('Bobon', 'District 1'),
  ('Bucana', 'District 1'),
  ('Caganganan', 'District 1'),
  ('Calicanto', 'District 1'),
  ('Catangalan', 'District 1'),
  ('Cawayanon', 'District 1'),
  ('Dahican', 'District 1'),
  ('Danao', 'District 1'),
  ('Dawan', 'District 1'),
  ('Don Enrique Lopez', 'District 1'),
  ('Don Martin Marundan', 'District 1'),
  ('Don Salvador Lopez Sr.', 'District 1'),
  ('Langka', 'District 1'),
  ('Lawigan', 'District 1'),
  ('Libudon', 'District 1'),
  ('Luban', 'District 1'),
  ('Macambol', 'District 1'),
  ('Mamali', 'District 1'),
  ('Matiao', 'District 1'),
  ('Mayo', 'District 1'),
  ('Sainz', 'District 1'),
  ('Sanghay', 'District 1'),
  ('Tagabakid', 'District 1'),
  ('Tagbinonga', 'District 1'),
  ('Taguibo', 'District 1'),
  ('Tamisan', 'District 1'),
  ('Tibagon', 'District 1'),
  ('Tibanbang', 'District 1'),
  ('Tibanban', 'District 1'),
  ('Zone I (Pob.)', 'Poblacion'),
  ('Zone II (Pob.)', 'Poblacion'),
  ('Zone III (Pob.)', 'Poblacion'),
  ('Zone IV (Pob.)', 'Poblacion')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- SUPPLY ITEMS (Common relief goods)
-- ============================================================
INSERT INTO supply_items (name, category, unit, description) VALUES
  ('Rice', 'food', 'kg', 'Staple food supply'),
  ('Canned Goods', 'food', 'pcs', 'Assorted canned food items'),
  ('Instant Noodles', 'food', 'packs', 'Ready-to-cook noodles'),
  ('Drinking Water (500ml)', 'water', 'bottles', 'Bottled drinking water'),
  ('Drinking Water (5gal)', 'water', 'containers', '5-gallon water containers'),
  ('Hygiene Kit', 'hygiene', 'kits', 'Soap, toothbrush, toothpaste, sanitary items'),
  ('Blanket', 'blankets', 'pcs', 'Standard relief blanket'),
  ('First Aid Kit', 'medical', 'kits', 'Basic first aid supplies'),
  ('Paracetamol', 'medical', 'tablets', 'Pain reliever / fever reducer'),
  ('Oral Rehydration Salts', 'medical', 'sachets', 'For dehydration treatment'),
  ('Clothing Pack', 'clothing', 'packs', 'Assorted clothing items')
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- DEMO DISASTER EVENT
-- ============================================================
INSERT INTO disaster_events (name, event_type, description, started_at, is_active)
VALUES (
  '[DEMO] Typhoon Agaton Response',
  'typhoon',
  'DEMO DATA — This is a sample disaster event for system demonstration. Replace with actual event data.',
  NOW() - INTERVAL '3 days',
  TRUE
)
ON CONFLICT DO NOTHING;
