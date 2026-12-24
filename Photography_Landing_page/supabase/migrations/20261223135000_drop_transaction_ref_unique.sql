-- ============================================================================
-- Migration: Allow Flexible / Non-Unique Transaction References
-- Forward-only migration:
--   Drops the UNIQUE constraint on public.payment_transactions(transaction_ref)
--   so manual RM payment entries are not blocked during manual/deferred flow.
-- ============================================================================

ALTER TABLE public.payment_transactions
  DROP CONSTRAINT IF EXISTS payment_transactions_transaction_ref_key;

DROP INDEX IF EXISTS public.payment_transactions_transaction_ref_key;

CREATE INDEX IF NOT EXISTS idx_payment_transactions_transaction_ref
  ON public.payment_transactions (transaction_ref);
