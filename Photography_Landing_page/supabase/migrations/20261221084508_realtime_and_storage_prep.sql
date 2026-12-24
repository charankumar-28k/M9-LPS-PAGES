-- ============================================================================
-- Migration 08: Realtime Publication & Private Storage Buckets Preparation
-- ============================================================================

-- 1. Add authorized tables to supabase_realtime publication
DO $$
DECLARE
  t TEXT;
  rt_tables TEXT[] := ARRAY[
    'event_enquiries',
    'rm_assignments',
    'quotations',
    'event_bookings',
    'booking_progress',
    'product_orders',
    'product_order_progress',
    'notifications'
  ];
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH t IN ARRAY rt_tables LOOP
      IF NOT EXISTS (
        SELECT 1
        FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime'
          AND schemaname = 'public'
          AND tablename = t
      ) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', t);
      END IF;
    END LOOP;
  END IF;
END;
$$;

-- 2. Private Supabase Storage buckets (no public buckets for customer/staff files)
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('customer-uploads', 'customer-uploads', FALSE),
  ('event-galleries', 'event-galleries', FALSE),
  ('quotation-docs', 'quotation-docs', FALSE),
  ('order-artifacts', 'order-artifacts', FALSE),
  ('delivery-files', 'delivery-files', FALSE)
ON CONFLICT (id) DO UPDATE SET public = FALSE;

-- 3. Ownership-based storage.objects policies (path prefix: <auth.uid()>/...)
DROP POLICY IF EXISTS "Customer uploads owner or staff read" ON storage.objects;
CREATE POLICY "Customer uploads owner or staff read"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'customer-uploads'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_staff())
  );

DROP POLICY IF EXISTS "Customer uploads owner insert" ON storage.objects;
CREATE POLICY "Customer uploads owner insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'customer-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Staff manage operational buckets" ON storage.objects;
CREATE POLICY "Staff manage operational buckets"
  ON storage.objects FOR ALL TO authenticated
  USING (
    bucket_id IN ('event-galleries', 'quotation-docs', 'order-artifacts', 'delivery-files')
    AND public.is_staff()
  )
  WITH CHECK (
    bucket_id IN ('event-galleries', 'quotation-docs', 'order-artifacts', 'delivery-files')
    AND public.is_staff()
  );
