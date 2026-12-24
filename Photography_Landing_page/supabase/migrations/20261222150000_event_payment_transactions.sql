-- ============================================================================
-- Migration: Event Payment Transactions Support for RM Manual Recording
-- Forward-only migration extending public.payment_transactions without
-- creating duplicate tables.
-- ============================================================================

ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS enquiry_id UUID REFERENCES public.event_enquiries(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS payment_date DATE,
  ADD COLUMN IF NOT EXISTS payment_type TEXT
    CHECK (payment_type IS NULL OR payment_type IN ('advance', 'partial', 'final')),
  ADD COLUMN IF NOT EXISTS verification_status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (verification_status IN ('Pending', 'Verified', 'Rejected')),
  ADD COLUMN IF NOT EXISTS recorded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Allow enquiry_id as a valid target before booking confirmation
ALTER TABLE public.payment_transactions
  DROP CONSTRAINT IF EXISTS chk_payment_target;

ALTER TABLE public.payment_transactions
  ADD CONSTRAINT chk_payment_target
  CHECK (order_id IS NOT NULL OR booking_id IS NOT NULL OR enquiry_id IS NOT NULL);

-- Helpful index for enquiry & booking payment lookups
CREATE INDEX IF NOT EXISTS idx_payment_transactions_enquiry_id
  ON public.payment_transactions (enquiry_id)
  WHERE enquiry_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_payment_transactions_booking_id
  ON public.payment_transactions (booking_id)
  WHERE booking_id IS NOT NULL;

-- Grants for authenticated RMs/Admins/Customers (enforced by RLS)
GRANT SELECT, INSERT, UPDATE ON public.payment_transactions TO authenticated;

-- RLS policies for assigned RMs on event payments
DROP POLICY IF EXISTS "Payments select customer admin or assigned rm" ON public.payment_transactions;
DROP POLICY IF EXISTS "Payments select customer or admin" ON public.payment_transactions;
CREATE POLICY "Payments select customer admin or assigned rm" ON public.payment_transactions
  FOR SELECT TO authenticated
  USING (
    customer_id = auth.uid()
    OR public.is_admin()
    OR (enquiry_id IS NOT NULL AND public.is_assigned_rm(enquiry_id))
    OR (
      booking_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.event_bookings b
        WHERE b.id = booking_id AND b.assigned_rm_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Payments insert assigned rm pending only" ON public.payment_transactions;
CREATE POLICY "Payments insert assigned rm pending only" ON public.payment_transactions
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_admin()
    OR (
      public.is_rm()
      AND status = 'Pending'
      AND verification_status = 'Pending'
      AND recorded_by = auth.uid()
      AND (
        (enquiry_id IS NOT NULL AND public.is_assigned_rm(enquiry_id))
        OR (
          booking_id IS NOT NULL AND EXISTS (
            SELECT 1 FROM public.event_bookings b
            WHERE b.id = booking_id AND b.assigned_rm_id = auth.uid()
          )
        )
      )
    )
  );

DROP POLICY IF EXISTS "Payments update admin or assigned rm" ON public.payment_transactions;
CREATE POLICY "Payments update admin or assigned rm" ON public.payment_transactions
  FOR UPDATE TO authenticated
  USING (
    public.is_admin()
    OR (
      public.is_rm()
      AND (
        (enquiry_id IS NOT NULL AND public.is_assigned_rm(enquiry_id))
        OR (
          booking_id IS NOT NULL AND EXISTS (
            SELECT 1 FROM public.event_bookings b
            WHERE b.id = booking_id AND b.assigned_rm_id = auth.uid()
          )
        )
      )
    )
  )
  WITH CHECK (
    public.is_admin()
    OR (
      public.is_rm()
      AND (
        (enquiry_id IS NOT NULL AND public.is_assigned_rm(enquiry_id))
        OR (
          booking_id IS NOT NULL AND EXISTS (
            SELECT 1 FROM public.event_bookings b
            WHERE b.id = booking_id AND b.assigned_rm_id = auth.uid()
          )
        )
      )
    )
  );

-- Enable Realtime for payment_transactions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'payment_transactions'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.payment_transactions;
  END IF;
END $$;
