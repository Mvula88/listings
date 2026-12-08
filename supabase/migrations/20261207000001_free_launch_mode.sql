-- ============================================================================
-- Free launch mode
-- ============================================================================
-- While free_launch_mode is on, PropLinka charges nothing:
--   * new transactions get a platform fee (and lawyer commission) of 0
--   * paid featured/premium boosts are switched off in the app
--
-- The fee is fixed when the transaction is created, so deals started during
-- the free period stay free after the switch is turned off. Turn charging on
-- later from Admin > Settings (or: UPDATE platform_settings SET value = 'false'
-- WHERE key = 'free_launch_mode').
-- ============================================================================

INSERT INTO platform_settings (key, value, description, category) VALUES
  ('free_launch_mode', 'true',
   'Free launch period: no platform fee on new deals and no paid boosts. Turn off to start charging.',
   'payment')
ON CONFLICT (key) DO UPDATE SET
  description = EXCLUDED.description,
  category = EXCLUDED.category;

-- Visitors who are not admins must be able to read this one setting, so that
-- public pages (pricing, property pages) can say whether the platform is free.
-- Other settings stay admin-only.
DROP POLICY IF EXISTS "Anyone can read public settings" ON platform_settings;
CREATE POLICY "Anyone can read public settings" ON platform_settings
  FOR SELECT USING (key IN ('free_launch_mode'));

-- True when free launch mode is on. A missing row counts as on, matching the
-- app's default, so a deal is never charged by accident.
CREATE OR REPLACE FUNCTION is_free_launch_mode()
RETURNS BOOLEAN AS $$
DECLARE
  setting_value JSONB;
BEGIN
  SELECT value INTO setting_value FROM platform_settings WHERE key = 'free_launch_mode';
  IF setting_value IS NULL THEN
    RETURN TRUE;
  END IF;
  -- Accept both a JSON boolean (true) and a JSON string ("true")
  RETURN setting_value::text IN ('true', '"true"');
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public;

-- Set the fee on new transactions, waiving it during the free launch.
CREATE OR REPLACE FUNCTION set_transaction_platform_fee()
RETURNS TRIGGER AS $$
DECLARE
  property_price DECIMAL;
  platform_fee DECIMAL;
BEGIN
  IF is_free_launch_mode() THEN
    platform_fee := 0;
  ELSE
    SELECT price INTO property_price FROM properties WHERE id = NEW.property_id;
    platform_fee := calculate_platform_fee(property_price);
  END IF;

  NEW.platform_fee_amount := platform_fee;
  NEW.lawyer_commission_amount := calculate_lawyer_commission(platform_fee);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Never flag a free deal as an overdue remittance.
CREATE OR REPLACE FUNCTION mark_overdue_remittances()
RETURNS TABLE(transaction_id UUID, lawyer_id UUID, days_overdue INTEGER) AS $$
BEGIN
  UPDATE transactions
  SET remittance_overdue = TRUE
  WHERE fee_collected = TRUE
    AND fee_remitted = FALSE
    AND COALESCE(platform_fee_amount, 0) > 0
    AND remittance_due_date < CURRENT_DATE
    AND remittance_overdue = FALSE;

  RETURN QUERY
  SELECT
    t.id,
    t.seller_lawyer_id,
    (CURRENT_DATE - t.remittance_due_date)::INTEGER as days_overdue
  FROM transactions t
  WHERE t.remittance_overdue = TRUE
    AND t.fee_remitted = FALSE
    AND COALESCE(t.platform_fee_amount, 0) > 0
  ORDER BY t.remittance_due_date ASC;
END;
$$ LANGUAGE plpgsql;
