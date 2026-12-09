-- EvacReady Mati — Row Level Security Policies
-- Run AFTER schema.sql and functions.sql

-- Enable RLS on every application table
ALTER TABLE profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE barangays             ENABLE ROW LEVEL SECURITY;
ALTER TABLE evacuation_centers    ENABLE ROW LEVEL SECURITY;
ALTER TABLE supply_items          ENABLE ROW LEVEL SECURITY;
ALTER TABLE center_inventory      ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores                ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_products        ENABLE ROW LEVEL SECURITY;
ALTER TABLE disaster_events       ENABLE ROW LEVEL SECURITY;
ALTER TABLE affected_areas        ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_reports     ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements         ENABLE ROW LEVEL SECURITY;
ALTER TABLE center_updates        ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs         ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- HELPER: is_admin() — avoids recursive profile lookups
-- ============================================================
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- ============================================================
-- PROFILES
-- ============================================================
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid() OR is_admin());

CREATE POLICY "Users can update own non-role fields"
  ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = (SELECT role FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admin can manage all profiles"
  ON profiles FOR ALL
  USING (is_admin());

-- ============================================================
-- BARANGAYS — public read, admin write
-- ============================================================
CREATE POLICY "Anyone authenticated can read barangays"
  ON barangays FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage barangays"
  ON barangays FOR ALL
  USING (is_admin());

-- ============================================================
-- EVACUATION CENTERS
-- ============================================================
CREATE POLICY "Users can read published centers"
  ON evacuation_centers FOR SELECT
  USING (is_published = TRUE OR is_admin());

CREATE POLICY "Admin can manage centers"
  ON evacuation_centers FOR ALL
  USING (is_admin());

-- ============================================================
-- SUPPLY ITEMS — public read, admin write
-- ============================================================
CREATE POLICY "Authenticated users can read supply items"
  ON supply_items FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage supply items"
  ON supply_items FOR ALL
  USING (is_admin());

-- ============================================================
-- CENTER INVENTORY
-- ============================================================
CREATE POLICY "Authenticated users can read inventory"
  ON center_inventory FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage inventory"
  ON center_inventory FOR ALL
  USING (is_admin());

-- ============================================================
-- INVENTORY TRANSACTIONS — admin only
-- ============================================================
CREATE POLICY "Admin can manage transactions"
  ON inventory_transactions FOR ALL
  USING (is_admin());

-- ============================================================
-- STORES
-- ============================================================
CREATE POLICY "Users can read published stores"
  ON stores FOR SELECT
  USING (is_published = TRUE OR is_admin());

CREATE POLICY "Admin can manage stores"
  ON stores FOR ALL
  USING (is_admin());

-- ============================================================
-- STORE PRODUCTS
-- ============================================================
CREATE POLICY "Authenticated users can read store products"
  ON store_products FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage store products"
  ON store_products FOR ALL
  USING (is_admin());

-- ============================================================
-- DISASTER EVENTS — public read, admin write
-- ============================================================
CREATE POLICY "Authenticated users can read events"
  ON disaster_events FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage events"
  ON disaster_events FOR ALL
  USING (is_admin());

-- ============================================================
-- AFFECTED AREAS
-- ============================================================
CREATE POLICY "Users can read non-rejected areas"
  ON affected_areas FOR SELECT
  USING (verification_status != 'rejected' OR is_admin());

CREATE POLICY "Admin can manage affected areas"
  ON affected_areas FOR ALL
  USING (is_admin());

-- ============================================================
-- COMMUNITY REPORTS
-- ============================================================
CREATE POLICY "Users can read own reports"
  ON community_reports FOR SELECT
  USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Users can create own reports"
  ON community_reports FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own pending reports"
  ON community_reports FOR UPDATE
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid() AND status = 'pending');

CREATE POLICY "Users can delete own pending reports"
  ON community_reports FOR DELETE
  USING (user_id = auth.uid() AND status = 'pending');

CREATE POLICY "Admin can manage all reports"
  ON community_reports FOR ALL
  USING (is_admin());

-- ============================================================
-- REPORT STATUS HISTORY
-- ============================================================
CREATE POLICY "Users can read own report history"
  ON report_status_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM community_reports
      WHERE id = report_id AND user_id = auth.uid()
    ) OR is_admin()
  );

CREATE POLICY "Admin can manage report history"
  ON report_status_history FOR ALL
  USING (is_admin());

-- ============================================================
-- ANNOUNCEMENTS
-- ============================================================
CREATE POLICY "Users can read published announcements"
  ON announcements FOR SELECT
  USING (is_published = TRUE OR is_admin());

CREATE POLICY "Admin can manage announcements"
  ON announcements FOR ALL
  USING (is_admin());

-- ============================================================
-- CENTER UPDATES
-- ============================================================
CREATE POLICY "Authenticated users can read center updates"
  ON center_updates FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Admin can manage center updates"
  ON center_updates FOR ALL
  USING (is_admin());

-- ============================================================
-- ACTIVITY LOGS — admin read only
-- ============================================================
CREATE POLICY "Admin can read activity logs"
  ON activity_logs FOR SELECT
  USING (is_admin());

CREATE POLICY "System can insert activity logs"
  ON activity_logs FOR INSERT
  WITH CHECK (user_id = auth.uid());
