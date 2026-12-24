-- ============================================================================
-- Migration: Private Payment Proofs Storage Bucket & Media Relationship
-- Forward-only migration:
--   1. Creates private `payment-proofs` bucket (10 MB, JPEG/PNG/WEBP only).
--   2. Adds Storage policies for Admins and assigned RMs.
--   3. Extends `media_assets.entity_type` to allow `'payment_proof'`.
--   4. Adds `proof_media_id` FK to `public.payment_transactions`.
-- ============================================================================

-- 1. Create private `payment-proofs` bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'payment-proofs',
  'payment-proofs',
  FALSE,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = FALSE,
  file_size_limit = 10485760,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- 2. Storage policies for `payment-proofs` (path: {customer_uuid}/{payment_uuid}/{unique_filename})
DROP POLICY IF EXISTS "Payment proofs admin or assigned rm select" ON storage.objects;
CREATE POLICY "Payment proofs admin or assigned rm select"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (
      public.is_admin()
      OR (
        public.is_rm()
        AND EXISTS (
          SELECT 1
          FROM public.event_enquiries e
          WHERE e.customer_id::text = (storage.foldername(name))[1]
            AND public.is_assigned_rm(e.id)
        )
      )
    )
  );

DROP POLICY IF EXISTS "Payment proofs admin or assigned rm insert" ON storage.objects;
CREATE POLICY "Payment proofs admin or assigned rm insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (
      public.is_admin()
      OR (
        public.is_rm()
        AND EXISTS (
          SELECT 1
          FROM public.event_enquiries e
          WHERE e.customer_id::text = (storage.foldername(name))[1]
            AND public.is_assigned_rm(e.id)
        )
      )
    )
  );

DROP POLICY IF EXISTS "Payment proofs admin or assigned rm update" ON storage.objects;
CREATE POLICY "Payment proofs admin or assigned rm update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (
      public.is_admin()
      OR (
        public.is_rm()
        AND EXISTS (
          SELECT 1
          FROM public.event_enquiries e
          WHERE e.customer_id::text = (storage.foldername(name))[1]
            AND public.is_assigned_rm(e.id)
        )
      )
    )
  )
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (
      public.is_admin()
      OR (
        public.is_rm()
        AND EXISTS (
          SELECT 1
          FROM public.event_enquiries e
          WHERE e.customer_id::text = (storage.foldername(name))[1]
            AND public.is_assigned_rm(e.id)
        )
      )
    )
  );

-- 3. Extend media_assets.entity_type CHECK constraint to include 'payment_proof'
ALTER TABLE public.media_assets
  DROP CONSTRAINT IF EXISTS media_assets_entity_type_check;

ALTER TABLE public.media_assets
  ADD CONSTRAINT media_assets_entity_type_check CHECK (
    entity_type IN (
      'product_upload',
      'product_customization',
      'event_gallery',
      'quotation_doc',
      'order_bundle',
      'delivery_proof',
      'payment_proof'
    )
  );

-- 4. Add proof_media_id FK on payment_transactions
ALTER TABLE public.payment_transactions
  ADD COLUMN IF NOT EXISTS proof_media_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_payment_transactions_proof_media_id
  ON public.payment_transactions (proof_media_id)
  WHERE proof_media_id IS NOT NULL;
