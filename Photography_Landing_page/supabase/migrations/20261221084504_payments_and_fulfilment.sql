-- ============================================================================
-- Migration 04: Payments and Fulfilment
-- Tables: payment_transactions, payment_webhook_events, production_jobs,
--         quality_checks, deliveries
-- ============================================================================

-- 24. payment_transactions (pending records separated from verified/captured state)
CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_ref TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  order_id UUID REFERENCES public.product_orders(id) ON DELETE RESTRICT,
  booking_id UUID REFERENCES public.event_bookings(id) ON DELETE RESTRICT,
  payment_purpose TEXT NOT NULL CHECK (payment_purpose IN ('product_order', 'booking_advance', 'booking_balance')),
  provider TEXT NOT NULL DEFAULT 'pending_gateway'
    CHECK (provider IN ('razorpay', 'stripe', 'upi', 'manual_verified', 'pending_gateway')),
  method TEXT CHECK (method IS NULL OR method IN ('UPI', 'Card', 'NetBanking', 'BankTransfer', 'Cash')),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Authorized', 'Captured', 'Failed', 'Refunded')),
  provider_order_id TEXT,
  provider_payment_id TEXT,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_payment_target CHECK (order_id IS NOT NULL OR booking_id IS NOT NULL)
);

-- 25. payment_webhook_events (idempotent webhook deduplication)
CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  transaction_id UUID REFERENCES public.payment_transactions(id) ON DELETE SET NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  processed BOOLEAN NOT NULL DEFAULT FALSE,
  processed_at TIMESTAMPTZ,
  error_message TEXT,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 26. production_jobs
CREATE TABLE IF NOT EXISTS public.production_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.product_orders(id) ON DELETE CASCADE,
  order_item_id UUID REFERENCES public.product_order_items(id) ON DELETE SET NULL,
  pm_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  job_status TEXT NOT NULL DEFAULT 'Queued'
    CHECK (job_status IN ('Queued', 'Personalisation', 'In Production', 'Completed', 'On Hold')),
  specs JSONB NOT NULL DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 27. quality_checks
CREATE TABLE IF NOT EXISTS public.quality_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.product_orders(id) ON DELETE CASCADE,
  production_job_id UUID REFERENCES public.production_jobs(id) ON DELETE SET NULL,
  inspector_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  checked_at TIMESTAMPTZ,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 28. deliveries (courier and tracking info)
CREATE TABLE IF NOT EXISTS public.deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL UNIQUE REFERENCES public.product_orders(id) ON DELETE CASCADE,
  courier TEXT,
  tracking_id TEXT,
  shipping_label_url TEXT,
  dispatch_status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (dispatch_status IN ('Pending', 'Packed', 'Shipped', 'Out for delivery', 'Delivered', 'Returned')),
  dispatched_at TIMESTAMPTZ,
  estimated_delivery DATE,
  delivered_at TIMESTAMPTZ,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
