-- EvacReady Mati — SQL Functions & Triggers
-- Run AFTER schema.sql

-- ============================================================
-- FUNCTION 1: handle_new_user
-- Automatically creates a standard user profile on signup
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Trigger: fires after every new auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- FUNCTION 2: process_inventory_transaction
-- Updates center_inventory when a transaction is recorded.
-- Prevents negative stock on outgoing transactions.
-- ============================================================
CREATE OR REPLACE FUNCTION process_inventory_transaction()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_qty INTEGER;
BEGIN
  -- Ensure a center_inventory row exists
  INSERT INTO center_inventory (center_id, supply_id, quantity, minimum_stock, unit)
  SELECT
    NEW.center_id,
    NEW.supply_id,
    0,
    0,
    (SELECT unit FROM supply_items WHERE id = NEW.supply_id)
  ON CONFLICT (center_id, supply_id) DO NOTHING;

  -- Get current quantity
  SELECT quantity INTO v_current_qty
  FROM center_inventory
  WHERE center_id = NEW.center_id AND supply_id = NEW.supply_id;

  IF NEW.transaction_type = 'outgoing' THEN
    IF v_current_qty < NEW.quantity THEN
      RAISE EXCEPTION 'Insufficient stock. Available: %, Requested: %', v_current_qty, NEW.quantity;
    END IF;
    UPDATE center_inventory
    SET quantity = quantity - NEW.quantity, updated_at = NOW()
    WHERE center_id = NEW.center_id AND supply_id = NEW.supply_id;
  ELSE
    UPDATE center_inventory
    SET quantity = quantity + NEW.quantity, updated_at = NOW()
    WHERE center_id = NEW.center_id AND supply_id = NEW.supply_id;
  END IF;

  RETURN NEW;
END;
$$;

-- Trigger: fires after each inventory transaction insert
DROP TRIGGER IF EXISTS on_inventory_transaction ON inventory_transactions;
CREATE TRIGGER on_inventory_transaction
  AFTER INSERT ON inventory_transactions
  FOR EACH ROW EXECUTE FUNCTION process_inventory_transaction();

-- ============================================================
-- FUNCTION 3: update_center_status
-- Auto-updates evacuation center status based on occupancy ratio
-- ============================================================
CREATE OR REPLACE FUNCTION update_center_status()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  v_ratio NUMERIC;
BEGIN
  IF NEW.max_capacity = 0 THEN
    RETURN NEW;
  END IF;

  v_ratio := NEW.current_occupancy::NUMERIC / NEW.max_capacity;

  IF v_ratio >= 1.0 THEN
    NEW.status := 'full';
  ELSIF v_ratio >= 0.85 THEN
    NEW.status := 'nearly_full';
  ELSE
    NEW.status := 'available';
  END IF;

  NEW.last_updated := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_center_occupancy_change ON evacuation_centers;
CREATE TRIGGER on_center_occupancy_change
  BEFORE UPDATE OF current_occupancy ON evacuation_centers
  FOR EACH ROW EXECUTE FUNCTION update_center_status();

-- ============================================================
-- FUNCTION 4: log_report_status_change
-- Records status history whenever a community report status changes
-- ============================================================
CREATE OR REPLACE FUNCTION log_report_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO report_status_history (report_id, status, changed_by, remarks)
    VALUES (NEW.id, NEW.status, auth.uid(), NEW.admin_remarks);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_report_status_change ON community_reports;
CREATE TRIGGER on_report_status_change
  AFTER UPDATE OF status ON community_reports
  FOR EACH ROW EXECUTE FUNCTION log_report_status_change();
