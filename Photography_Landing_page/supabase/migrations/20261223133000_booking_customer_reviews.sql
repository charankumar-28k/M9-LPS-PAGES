-- ============================================================================
-- Migration: Customer Rating & Review Columns on event_bookings
-- Forward-only migration:
--   Adds customer_rating (1..5), customer_review, and reviewed_at to
--   public.event_bookings so customers can rate completed events and Admins
--   can view them in Bookings Management.
-- ============================================================================

ALTER TABLE public.event_bookings
  ADD COLUMN IF NOT EXISTS customer_rating INTEGER CHECK (customer_rating IS NULL OR customer_rating BETWEEN 1 AND 5),
  ADD COLUMN IF NOT EXISTS customer_review TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
