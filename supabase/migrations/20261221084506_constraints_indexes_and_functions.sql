-- ============================================================================
-- Migration 06: Constraints, Indexes, Triggers, and Transactional Functions
-- ============================================================================

-- 1. Attach updated_at triggers across mutable tables
DO $$
DECLARE
  t TEXT;
  tables TEXT[] := ARRAY[
    'profiles', 'user_roles', 'customer_addresses',
    'event_categories', 'event_venues', 'event_enquiries', 'rm_assignments',
    'rm_followups', 'rm_tasks', 'rm_communications', 'quotations', 'quotation_items',
    'event_bookings', 'booking_progress',
    'product_categories', 'products', 'product_variants', 'carts', 'cart_items',
    'product_orders', 'product_order_items', 'pm_assignments', 'product_order_progress',
    'payment_transactions', 'production_jobs', 'quality_checks', 'deliveries',
    'workflow_stages', 'media_assets', 'galleries', 'support_tickets'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      t, t
    );
  END LOOP;
END;
$$;

-- 2. Optimistic concurrency control (version increment)
CREATE OR REPLACE FUNCTION public.bump_version()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.version IS DISTINCT FROM OLD.version THEN
    IF NEW.version <> OLD.version + 1 THEN
      RAISE EXCEPTION 'Concurrent update conflict: expected version %, got %', OLD.version + 1, NEW.version;
    END IF;
  ELSE
    NEW.version := OLD.version + 1;
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  t TEXT;
  versioned TEXT[] := ARRAY['profiles', 'event_enquiries', 'quotations', 'event_bookings', 'product_orders'];
BEGIN
  FOREACH t IN ARRAY versioned LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_version ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_version BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.bump_version();',
      t, t
    );
  END LOOP;
END;
$$;

-- 3. Append-only enforcement on status_history & audit_logs
CREATE OR REPLACE FUNCTION public.prevent_append_only_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'Table % is append-only; % is not permitted', TG_TABLE_NAME, TG_OP;
END;
$$;

DROP TRIGGER IF EXISTS trg_status_history_immutable ON public.status_history;
CREATE TRIGGER trg_status_history_immutable
  BEFORE UPDATE OR DELETE ON public.status_history
  FOR EACH ROW EXECUTE FUNCTION public.prevent_append_only_mutation();

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON public.audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_append_only_mutation();

-- 4. Valid workflow state transitions & automatic status_history recording
CREATE OR REPLACE FUNCTION public.enforce_and_log_status_transition()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_from TEXT;
  v_to TEXT;
  v_entity_type TEXT;
BEGIN
  IF TG_TABLE_NAME = 'event_enquiries' THEN
    v_from := OLD.status;
    v_to := NEW.status;
    v_entity_type := 'event_enquiry';
    IF v_from = 'Cancelled' AND v_to <> 'Cancelled' THEN
      RAISE EXCEPTION 'Cannot reopen cancelled enquiry';
    END IF;
  ELSIF TG_TABLE_NAME = 'quotations' THEN
    v_from := OLD.status;
    v_to := NEW.status;
    v_entity_type := 'quotation';
    IF v_from = 'Approved' AND v_to IN ('Draft', 'Rejected') THEN
      RAISE EXCEPTION 'Approved quotation cannot revert to %', v_to;
    END IF;
  ELSIF TG_TABLE_NAME = 'event_bookings' THEN
    v_from := OLD.status;
    v_to := NEW.status;
    v_entity_type := 'event_booking';
    IF v_from = 'Cancelled' AND v_to <> 'Cancelled' THEN
      RAISE EXCEPTION 'Cancelled booking cannot transition to %', v_to;
    END IF;
  ELSIF TG_TABLE_NAME = 'product_orders' THEN
    v_from := OLD.fulfilment_status;
    v_to := NEW.fulfilment_status;
    v_entity_type := 'product_order';
    IF v_from = 'Cancelled' AND v_to <> 'Cancelled' THEN
      RAISE EXCEPTION 'Cancelled order cannot transition to %', v_to;
    END IF;
    IF v_from = 'Delivered' AND v_to <> 'Delivered' THEN
      RAISE EXCEPTION 'Delivered order cannot revert to %', v_to;
    END IF;
  ELSIF TG_TABLE_NAME = 'payment_transactions' THEN
    v_from := OLD.status;
    v_to := NEW.status;
    v_entity_type := 'payment_transaction';
    IF v_from = 'Captured' AND v_to NOT IN ('Captured', 'Refunded') THEN
      RAISE EXCEPTION 'Captured payment cannot transition to %', v_to;
    END IF;
    IF v_from = 'Refunded' AND v_to <> 'Refunded' THEN
      RAISE EXCEPTION 'Refunded payment cannot transition to %', v_to;
    END IF;
  END IF;

  IF v_from IS DISTINCT FROM v_to THEN
    INSERT INTO public.status_history (entity_type, entity_id, from_status, to_status, changed_by)
    VALUES (v_entity_type, NEW.id, v_from, v_to, auth.uid());
  END IF;

  RETURN NEW;
END;
$$;

DO $$
DECLARE
  t TEXT;
  status_tables TEXT[] := ARRAY['event_enquiries', 'quotations', 'event_bookings', 'product_orders', 'payment_transactions'];
BEGIN
  FOREACH t IN ARRAY status_tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_status_transition ON public.%I;', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_status_transition BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.enforce_and_log_status_transition();',
      t, t
    );
  END LOOP;
END;
$$;

-- 5. Server-side authoritative monetary calculation helper
CREATE OR REPLACE FUNCTION public.compute_product_order_totals(
  p_subtotal NUMERIC(12, 2),
  p_delivery_method TEXT,
  p_points_redeemed INTEGER DEFAULT 0
)
RETURNS TABLE (
  subtotal_amount NUMERIC(12, 2),
  delivery_charge NUMERIC(12, 2),
  tax_amount NUMERIC(12, 2),
  points_discount NUMERIC(12, 2),
  total_amount NUMERIC(12, 2)
)
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  v_sub NUMERIC(12, 2) := GREATEST(COALESCE(p_subtotal, 0), 0);
  v_del NUMERIC(12, 2) := CASE WHEN p_delivery_method = 'express' THEN 149.00 ELSE 0.00 END;
  v_tax NUMERIC(12, 2) := ROUND(v_sub * 0.09, 2);
  v_pts NUMERIC(12, 2) := GREATEST(COALESCE(p_points_redeemed, 0), 0);
  v_tot NUMERIC(12, 2) := GREATEST(v_sub + v_del + v_tax - v_pts, 0);
BEGIN
  RETURN QUERY SELECT v_sub, v_del, v_tax, v_pts, v_tot;
END;
$$;

-- 6. Seed canonical workflow_stages (8 event booking stages, 10 product order stages)
INSERT INTO public.workflow_stages (workflow_type, stage_index, stage_key, stage_label)
VALUES
  ('event_booking', 1, 'bookingConfirmed', 'Booking Confirmed'),
  ('event_booking', 2, 'advancePaid', 'Advance Payment Verified'),
  ('event_booking', 3, 'locationChecked', 'Pre-Event Location Check Completed'),
  ('event_booking', 4, 'teamArrived', 'Photography Team Arrived'),
  ('event_booking', 5, 'photoEditing', 'Photo Editing in Progress'),
  ('event_booking', 6, 'albumWork', 'Album Work in Progress'),
  ('event_booking', 7, 'readyToDeliver', 'Ready for Delivery'),
  ('event_booking', 8, 'delivered', 'Delivered'),
  ('product_order', 0, 'orderPlaced', 'Order placed'),
  ('product_order', 1, 'paymentConfirmed', 'Payment confirmed'),
  ('product_order', 2, 'processing', 'Processing'),
  ('product_order', 3, 'personalisation', 'Personalisation'),
  ('product_order', 4, 'production', 'Production'),
  ('product_order', 5, 'qualityCheck', 'Quality check'),
  ('product_order', 6, 'packed', 'Packed'),
  ('product_order', 7, 'shipped', 'Shipped'),
  ('product_order', 8, 'outForDelivery', 'Out for delivery'),
  ('product_order', 9, 'delivered', 'Delivered')
ON CONFLICT (workflow_type, stage_key) DO NOTHING;

-- 7. Performance indexes
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles (user_id);
CREATE INDEX IF NOT EXISTS idx_customer_addresses_user_id ON public.customer_addresses (user_id);
CREATE INDEX IF NOT EXISTS idx_event_enquiries_customer_id ON public.event_enquiries (customer_id);
CREATE INDEX IF NOT EXISTS idx_event_enquiries_status ON public.event_enquiries (status);
CREATE INDEX IF NOT EXISTS idx_event_enquiries_created_at ON public.event_enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rm_assignments_rm_user ON public.rm_assignments (rm_user_id) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_rm_followups_enquiry ON public.rm_followups (enquiry_id);
CREATE INDEX IF NOT EXISTS idx_rm_followups_rm_date ON public.rm_followups (rm_user_id, scheduled_date);
CREATE INDEX IF NOT EXISTS idx_rm_tasks_rm_user ON public.rm_tasks (rm_user_id, is_completed);
CREATE INDEX IF NOT EXISTS idx_rm_communications_enquiry ON public.rm_communications (enquiry_id);
CREATE INDEX IF NOT EXISTS idx_quotations_enquiry ON public.quotations (enquiry_id);
CREATE INDEX IF NOT EXISTS idx_quotations_customer_status ON public.quotations (customer_id, status);
CREATE INDEX IF NOT EXISTS idx_quotation_items_quotation ON public.quotation_items (quotation_id);
CREATE INDEX IF NOT EXISTS idx_event_bookings_customer ON public.event_bookings (customer_id);
CREATE INDEX IF NOT EXISTS idx_event_bookings_rm ON public.event_bookings (assigned_rm_id);
CREATE INDEX IF NOT EXISTS idx_booking_progress_booking ON public.booking_progress (booking_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products (status);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants (product_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_cart ON public.cart_items (cart_id);
CREATE INDEX IF NOT EXISTS idx_product_orders_customer ON public.product_orders (customer_id);
CREATE INDEX IF NOT EXISTS idx_product_orders_payment_fulfilment ON public.product_orders (payment_status, fulfilment_status);
CREATE INDEX IF NOT EXISTS idx_product_order_items_order ON public.product_order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_pm_assignments_pm ON public.pm_assignments (pm_user_id);
CREATE INDEX IF NOT EXISTS idx_product_order_progress_order ON public.product_order_progress (order_id);
CREATE INDEX IF NOT EXISTS idx_payment_tx_order ON public.payment_transactions (order_id);
CREATE INDEX IF NOT EXISTS idx_payment_tx_booking ON public.payment_transactions (booking_id);
CREATE INDEX IF NOT EXISTS idx_payment_tx_customer ON public.payment_transactions (customer_id);
CREATE INDEX IF NOT EXISTS idx_production_jobs_order ON public.production_jobs (order_id);
CREATE INDEX IF NOT EXISTS idx_quality_checks_order ON public.quality_checks (order_id);
CREATE INDEX IF NOT EXISTS idx_status_history_entity ON public.status_history (entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_record ON public.audit_logs (table_name, record_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_assets_entity ON public.media_assets (entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_galleries_customer ON public.galleries (customer_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications (recipient_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_tickets_customer ON public.support_tickets (customer_id);
CREATE INDEX IF NOT EXISTS idx_loyalty_ledger_customer ON public.loyalty_ledger (customer_id, created_at DESC);
