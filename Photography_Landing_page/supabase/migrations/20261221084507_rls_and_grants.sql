-- ============================================================================
-- Migration 07: Row Level Security (RLS), Column Guards, and Explicit Grants
-- ============================================================================

-- 1. Enable RLS on every application table and revoke broad default grants
DO $$
DECLARE
  t TEXT;
  all_tables TEXT[] := ARRAY[
    'profiles', 'user_roles', 'customer_addresses',
    'event_categories', 'event_venues', 'event_enquiries', 'rm_assignments',
    'rm_followups', 'rm_tasks', 'rm_communications', 'quotations', 'quotation_items',
    'event_bookings', 'booking_progress',
    'product_categories', 'products', 'product_variants', 'carts', 'cart_items',
    'product_orders', 'product_order_items', 'pm_assignments', 'product_order_progress',
    'payment_transactions', 'payment_webhook_events', 'production_jobs', 'quality_checks', 'deliveries',
    'workflow_stages', 'status_history', 'audit_logs', 'media_assets',
    'galleries', 'notifications', 'support_tickets', 'loyalty_ledger'
  ];
BEGIN
  FOREACH t IN ARRAY all_tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated;', t);
    EXECUTE format('GRANT ALL ON TABLE public.%I TO service_role;', t);
  END LOOP;
END;
$$;

-- 2. Explicit least-privilege API grants
GRANT SELECT ON public.event_categories, public.product_categories, public.products, public.product_variants, public.workflow_stages TO anon, authenticated;

GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_addresses TO authenticated;

GRANT SELECT, INSERT, UPDATE ON public.event_enquiries TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.rm_assignments, public.rm_followups, public.rm_tasks, public.rm_communications TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.quotations, public.quotation_items TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.event_bookings, public.booking_progress TO authenticated;
GRANT SELECT ON public.event_venues TO authenticated;
GRANT INSERT, UPDATE ON public.event_venues TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.carts, public.cart_items TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.product_orders, public.product_order_items TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.pm_assignments, public.product_order_progress TO authenticated;

GRANT SELECT, INSERT ON public.payment_transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.production_jobs, public.quality_checks, public.deliveries TO authenticated;

GRANT SELECT ON public.status_history, public.audit_logs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_assets TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.galleries TO authenticated;
GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.support_tickets TO authenticated;
GRANT SELECT ON public.loyalty_ledger TO authenticated;

-- Helper: check if current RM is assigned to an enquiry
CREATE OR REPLACE FUNCTION public.is_assigned_rm(_enquiry_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.rm_assignments ra
    WHERE ra.enquiry_id = _enquiry_id
      AND ra.rm_user_id = auth.uid()
      AND ra.is_active = TRUE
  );
$$;

-- Helper: column-level guard preventing customers from mutating protected workflow/payment fields
CREATE OR REPLACE FUNCTION public.guard_customer_protected_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.is_staff() THEN
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'event_enquiries' THEN
    IF NEW.status IS DISTINCT FROM OLD.status OR NEW.priority IS DISTINCT FROM OLD.priority THEN
      RAISE EXCEPTION 'Customers cannot modify enquiry status or priority';
    END IF;
  ELSIF TG_TABLE_NAME = 'quotations' THEN
    IF OLD.status = 'Draft' THEN
      RAISE EXCEPTION 'Customers cannot access or modify draft quotations';
    END IF;
    IF NEW.subtotal_amount IS DISTINCT FROM OLD.subtotal_amount
       OR NEW.discount_amount IS DISTINCT FROM OLD.discount_amount
       OR NEW.tax_amount IS DISTINCT FROM OLD.tax_amount
       OR NEW.total_amount IS DISTINCT FROM OLD.total_amount
       OR NEW.status NOT IN ('Viewed', 'Approved', 'Rejected') THEN
      RAISE EXCEPTION 'Customers may only mark sent quotations as Viewed, Approved, or Rejected';
    END IF;
  ELSIF TG_TABLE_NAME = 'product_orders' THEN
    IF NEW.payment_status IS DISTINCT FROM OLD.payment_status
       OR NEW.fulfilment_status IS DISTINCT FROM OLD.fulfilment_status
       OR NEW.current_stage_index IS DISTINCT FROM OLD.current_stage_index
       OR NEW.total_amount IS DISTINCT FROM OLD.total_amount THEN
      RAISE EXCEPTION 'Customers cannot modify payment, totals, or fulfilment status';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_enquiry_customer ON public.event_enquiries;
CREATE TRIGGER trg_guard_enquiry_customer
  BEFORE UPDATE ON public.event_enquiries
  FOR EACH ROW EXECUTE FUNCTION public.guard_customer_protected_columns();

DROP TRIGGER IF EXISTS trg_guard_quotation_customer ON public.quotations;
CREATE TRIGGER trg_guard_quotation_customer
  BEFORE UPDATE ON public.quotations
  FOR EACH ROW EXECUTE FUNCTION public.guard_customer_protected_columns();

DROP TRIGGER IF EXISTS trg_guard_product_order_customer ON public.product_orders;
CREATE TRIGGER trg_guard_product_order_customer
  BEFORE UPDATE ON public.product_orders
  FOR EACH ROW EXECUTE FUNCTION public.guard_customer_protected_columns();

-- 3. RLS Policies
-- Public Catalogue
CREATE POLICY "Public read active event categories" ON public.event_categories
  FOR SELECT TO anon, authenticated USING (is_active = TRUE OR public.is_staff());

CREATE POLICY "Public read active product categories" ON public.product_categories
  FOR SELECT TO anon, authenticated USING (is_active = TRUE OR public.is_staff());

CREATE POLICY "Public read available products" ON public.products
  FOR SELECT TO anon, authenticated USING (status = 'Available' OR public.is_staff());

CREATE POLICY "Public read active product variants" ON public.product_variants
  FOR SELECT TO anon, authenticated USING (is_active = TRUE OR public.is_staff());

CREATE POLICY "Public read workflow stages" ON public.workflow_stages
  FOR SELECT TO anon, authenticated USING (is_active = TRUE);

-- Profiles & Roles & Addresses
CREATE POLICY "Profiles read own or staff" ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_staff());

CREATE POLICY "Profiles update own or admin" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

CREATE POLICY "User roles read own or admin" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Addresses owner or admin" ON public.customer_addresses
  FOR ALL TO authenticated
  USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- Event Venues
CREATE POLICY "Venues staff read" ON public.event_venues
  FOR SELECT TO authenticated USING (public.is_admin() OR public.is_rm());
CREATE POLICY "Venues admin or rm write" ON public.event_venues
  FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_rm())
  WITH CHECK (public.is_admin() OR public.is_rm());

-- Event Enquiries (unassigned enquiries invisible to RMs)
CREATE POLICY "Enquiries select customer admin or assigned rm" ON public.event_enquiries
  FOR SELECT TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin() OR public.is_assigned_rm(id));

CREATE POLICY "Enquiries insert customer or admin" ON public.event_enquiries
  FOR INSERT TO authenticated
  WITH CHECK ((customer_id = auth.uid() AND status = 'New') OR public.is_admin());

CREATE POLICY "Enquiries update admin or assigned rm" ON public.event_enquiries
  FOR UPDATE TO authenticated
  USING (public.is_admin() OR public.is_assigned_rm(id))
  WITH CHECK (public.is_admin() OR public.is_assigned_rm(id));

-- RM Assignments (Admin assigns manually; assigned RM can read own assignments)
CREATE POLICY "RM assignments select admin or assigned rm" ON public.rm_assignments
  FOR SELECT TO authenticated USING (public.is_admin() OR rm_user_id = auth.uid());

CREATE POLICY "RM assignments admin manage" ON public.rm_assignments
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- RM Followups, Tasks, Communications
CREATE POLICY "RM followups admin or assigned rm" ON public.rm_followups
  FOR ALL TO authenticated
  USING (public.is_admin() OR (public.is_rm() AND public.is_assigned_rm(enquiry_id)))
  WITH CHECK (public.is_admin() OR (public.is_rm() AND rm_user_id = auth.uid() AND public.is_assigned_rm(enquiry_id)));

CREATE POLICY "RM tasks admin or owner rm" ON public.rm_tasks
  FOR ALL TO authenticated
  USING (public.is_admin() OR (public.is_rm() AND rm_user_id = auth.uid()))
  WITH CHECK (public.is_admin() OR (public.is_rm() AND rm_user_id = auth.uid()));

CREATE POLICY "RM comms admin or assigned rm" ON public.rm_communications
  FOR ALL TO authenticated
  USING (public.is_admin() OR (public.is_rm() AND public.is_assigned_rm(enquiry_id)))
  WITH CHECK (public.is_admin() OR (public.is_rm() AND rm_user_id = auth.uid() AND public.is_assigned_rm(enquiry_id)));

-- Quotations (Draft hidden from customers)
CREATE POLICY "Quotations select customer non-draft or admin/assigned rm" ON public.quotations
  FOR SELECT TO authenticated
  USING (
    (customer_id = auth.uid() AND status <> 'Draft')
    OR public.is_admin()
    OR public.is_assigned_rm(enquiry_id)
  );

CREATE POLICY "Quotations insert admin or assigned rm" ON public.quotations
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin() OR (public.is_rm() AND public.is_assigned_rm(enquiry_id)));

CREATE POLICY "Quotations update customer response or admin/assigned rm" ON public.quotations
  FOR UPDATE TO authenticated
  USING (
    (customer_id = auth.uid() AND status <> 'Draft')
    OR public.is_admin()
    OR public.is_assigned_rm(enquiry_id)
  )
  WITH CHECK (
    (customer_id = auth.uid() AND status IN ('Viewed', 'Approved', 'Rejected'))
    OR public.is_admin()
    OR public.is_assigned_rm(enquiry_id)
  );

CREATE POLICY "Quotation items follow quotation access" ON public.quotation_items
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.quotations q
      WHERE q.id = quotation_id
        AND ((q.customer_id = auth.uid() AND q.status <> 'Draft') OR public.is_admin() OR public.is_assigned_rm(q.enquiry_id))
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.quotations q
      WHERE q.id = quotation_id AND (public.is_admin() OR public.is_assigned_rm(q.enquiry_id))
    )
  );

-- Event Bookings & Progress
CREATE POLICY "Bookings select customer admin or assigned rm" ON public.event_bookings
  FOR SELECT TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin() OR assigned_rm_id = auth.uid() OR public.is_assigned_rm(enquiry_id));

CREATE POLICY "Bookings write admin or assigned rm" ON public.event_bookings
  FOR ALL TO authenticated
  USING (public.is_admin() OR assigned_rm_id = auth.uid() OR public.is_assigned_rm(enquiry_id))
  WITH CHECK (public.is_admin() OR assigned_rm_id = auth.uid() OR public.is_assigned_rm(enquiry_id));

CREATE POLICY "Booking progress select customer admin or assigned rm" ON public.booking_progress
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.event_bookings b
      WHERE b.id = booking_id
        AND (b.customer_id = auth.uid() OR public.is_admin() OR b.assigned_rm_id = auth.uid() OR public.is_assigned_rm(b.enquiry_id))
    )
  );

CREATE POLICY "Booking progress write admin or assigned rm" ON public.booking_progress
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.event_bookings b
      WHERE b.id = booking_id AND (public.is_admin() OR b.assigned_rm_id = auth.uid() OR public.is_assigned_rm(b.enquiry_id))
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.event_bookings b
      WHERE b.id = booking_id AND (public.is_admin() OR b.assigned_rm_id = auth.uid() OR public.is_assigned_rm(b.enquiry_id))
    )
  );

-- Carts & Product Orders & PM Queue
CREATE POLICY "Carts owner only" ON public.carts
  FOR ALL TO authenticated USING (customer_id = auth.uid()) WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Cart items owner only" ON public.cart_items
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.customer_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_id AND c.customer_id = auth.uid()));

CREATE POLICY "Product orders select customer admin or pm" ON public.product_orders
  FOR SELECT TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin() OR public.is_pm());

CREATE POLICY "Product orders insert customer pending only" ON public.product_orders
  FOR INSERT TO authenticated
  WITH CHECK (
    (customer_id = auth.uid() AND payment_status = 'Pending' AND fulfilment_status = 'Order placed' AND current_stage_index = 0)
    OR public.is_admin()
  );

CREATE POLICY "Product orders update admin or pm" ON public.product_orders
  FOR UPDATE TO authenticated
  USING (public.is_admin() OR public.is_pm())
  WITH CHECK (public.is_admin() OR public.is_pm());

CREATE POLICY "Product order items select customer admin or pm" ON public.product_order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.product_orders o
      WHERE o.id = order_id AND (o.customer_id = auth.uid() OR public.is_admin() OR public.is_pm())
    )
  );

CREATE POLICY "Product order items insert customer or admin" ON public.product_order_items
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.product_orders o
      WHERE o.id = order_id AND (o.customer_id = auth.uid() OR public.is_admin())
    )
  );

CREATE POLICY "PM assignments admin or pm" ON public.pm_assignments
  FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_pm())
  WITH CHECK (public.is_admin() OR (public.is_pm() AND pm_user_id = auth.uid()));

CREATE POLICY "Product order progress select customer admin or pm" ON public.product_order_progress
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.product_orders o
      WHERE o.id = order_id AND (o.customer_id = auth.uid() OR public.is_admin() OR public.is_pm())
    )
  );

CREATE POLICY "Product order progress write admin or pm" ON public.product_order_progress
  FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_pm())
  WITH CHECK (public.is_admin() OR public.is_pm());

-- Payments & Fulfilment
CREATE POLICY "Payments select customer or admin" ON public.payment_transactions
  FOR SELECT TO authenticated USING (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "Payments insert customer pending only" ON public.payment_transactions
  FOR INSERT TO authenticated
  WITH CHECK ((customer_id = auth.uid() AND status = 'Pending') OR public.is_admin());

CREATE POLICY "Production jobs admin or pm" ON public.production_jobs
  FOR ALL TO authenticated USING (public.is_admin() OR public.is_pm()) WITH CHECK (public.is_admin() OR public.is_pm());

CREATE POLICY "Quality checks admin or pm" ON public.quality_checks
  FOR ALL TO authenticated USING (public.is_admin() OR public.is_pm()) WITH CHECK (public.is_admin() OR public.is_pm());

CREATE POLICY "Deliveries select customer admin or pm" ON public.deliveries
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.product_orders o
      WHERE o.id = order_id AND (o.customer_id = auth.uid() OR public.is_admin() OR public.is_pm())
    )
  );

CREATE POLICY "Deliveries write admin or pm" ON public.deliveries
  FOR ALL TO authenticated USING (public.is_admin() OR public.is_pm()) WITH CHECK (public.is_admin() OR public.is_pm());

-- Shared Operations & Media
CREATE POLICY "Status history staff or owning customer" ON public.status_history
  FOR SELECT TO authenticated
  USING (
    public.is_admin()
    OR (entity_type = 'product_order' AND (public.is_pm() OR EXISTS (SELECT 1 FROM public.product_orders o WHERE o.id = entity_id AND o.customer_id = auth.uid())))
    OR (entity_type = 'event_enquiry' AND (public.is_assigned_rm(entity_id) OR EXISTS (SELECT 1 FROM public.event_enquiries e WHERE e.id = entity_id AND e.customer_id = auth.uid())))
    OR (entity_type = 'event_booking' AND EXISTS (SELECT 1 FROM public.event_bookings b WHERE b.id = entity_id AND (b.customer_id = auth.uid() OR b.assigned_rm_id = auth.uid())))
  );

CREATE POLICY "Audit logs admin only" ON public.audit_logs
  FOR SELECT TO authenticated USING (public.is_admin());

CREATE POLICY "Media assets owner or staff" ON public.media_assets
  FOR ALL TO authenticated
  USING (owner_id = auth.uid() OR public.is_staff())
  WITH CHECK (owner_id = auth.uid() OR public.is_staff());

CREATE POLICY "Galleries customer published or staff" ON public.galleries
  FOR SELECT TO authenticated
  USING ((customer_id = auth.uid() AND is_published = TRUE) OR public.is_admin() OR public.is_rm());

CREATE POLICY "Galleries staff manage" ON public.galleries
  FOR ALL TO authenticated
  USING (public.is_admin() OR public.is_rm())
  WITH CHECK (public.is_admin() OR public.is_rm());

CREATE POLICY "Notifications recipient only" ON public.notifications
  FOR SELECT TO authenticated USING (recipient_id = auth.uid() OR public.is_admin());

CREATE POLICY "Notifications recipient mark read" ON public.notifications
  FOR UPDATE TO authenticated
  USING (recipient_id = auth.uid() OR public.is_admin())
  WITH CHECK (recipient_id = auth.uid() OR public.is_admin());

CREATE POLICY "Support tickets owner or admin" ON public.support_tickets
  FOR ALL TO authenticated
  USING (customer_id = auth.uid() OR public.is_admin())
  WITH CHECK (customer_id = auth.uid() OR public.is_admin());

CREATE POLICY "Loyalty ledger owner or admin" ON public.loyalty_ledger
  FOR SELECT TO authenticated USING (customer_id = auth.uid() OR public.is_admin());
