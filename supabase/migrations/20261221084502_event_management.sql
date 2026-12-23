-- ============================================================================
-- Migration 02: Event Management
-- Tables: event_categories, event_venues, event_enquiries, rm_assignments,
--         rm_followups, rm_tasks, rm_communications, quotations, quotation_items,
--         event_bookings, booking_progress
-- ============================================================================

-- 4. event_categories
CREATE TABLE IF NOT EXISTS public.event_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  services_catalog JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. event_venues
CREATE TABLE IF NOT EXISTS public.event_venues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address_line TEXT,
  city TEXT NOT NULL,
  state TEXT,
  pincode TEXT,
  capacity INTEGER CHECK (capacity IS NULL OR capacity > 0),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. event_enquiries (starts unassigned; Admin manually assigns RM via rm_assignments)
CREATE TABLE IF NOT EXISTS public.event_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  category_id UUID REFERENCES public.event_categories(id) ON DELETE SET NULL,
  venue_id UUID REFERENCES public.event_venues(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT,
  event_type TEXT NOT NULL,
  event_date DATE,
  venue_name TEXT,
  guest_count INTEGER CHECK (guest_count IS NULL OR guest_count >= 0),
  package_type TEXT CHECK (package_type IS NULL OR package_type IN ('budget', 'premium', 'elite', 'luxury')),
  budget_tier TEXT,
  budget_amount NUMERIC(12, 2) CHECK (budget_amount IS NULL OR budget_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  selected_services JSONB NOT NULL DEFAULT '[]'::jsonb,
  selected_features JSONB NOT NULL DEFAULT '[]'::jsonb,
  preferred_contact_time TEXT,
  special_instructions TEXT,
  special_requirements TEXT,
  status TEXT NOT NULL DEFAULT 'New'
    CHECK (status IN ('New', 'Contacted', 'Follow-up Required', 'Quotation Sent', 'Negotiation', 'Confirmed', 'Cancelled')),
  priority TEXT NOT NULL DEFAULT 'Medium'
    CHECK (priority IN ('Low', 'Medium', 'High')),
  source TEXT NOT NULL DEFAULT 'm9-booking',
  received_date DATE NOT NULL DEFAULT CURRENT_DATE,
  last_contacted_at TIMESTAMPTZ,
  next_followup_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. rm_assignments (manual Admin assignment only; one active assignment per enquiry)
CREATE TABLE IF NOT EXISTS public.rm_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES public.event_enquiries(id) ON DELETE CASCADE,
  rm_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  region TEXT,
  admin_note TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unassigned_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_rm_assignments_active_enquiry
  ON public.rm_assignments (enquiry_id)
  WHERE is_active = TRUE;

-- 8. rm_followups
CREATE TABLE IF NOT EXISTS public.rm_followups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES public.event_enquiries(id) ON DELETE CASCADE,
  rm_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME,
  channel TEXT NOT NULL DEFAULT 'Phone'
    CHECK (channel IN ('Phone', 'WhatsApp', 'Email', 'In-Person')),
  priority TEXT NOT NULL DEFAULT 'Medium'
    CHECK (priority IN ('Low', 'Medium', 'High')),
  status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Completed', 'Cancelled', 'Rescheduled')),
  notes TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. rm_tasks
CREATE TABLE IF NOT EXISTS public.rm_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID REFERENCES public.event_enquiries(id) ON DELETE CASCADE,
  rm_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  due_label TEXT,
  due_at TIMESTAMPTZ,
  priority TEXT NOT NULL DEFAULT 'Medium'
    CHECK (priority IN ('Low', 'Medium', 'High')),
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. rm_communications
CREATE TABLE IF NOT EXISTS public.rm_communications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES public.event_enquiries(id) ON DELETE CASCADE,
  rm_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  channel TEXT NOT NULL CHECK (channel IN ('Phone', 'WhatsApp', 'Email', 'SMS', 'Internal')),
  direction TEXT NOT NULL DEFAULT 'Outbound' CHECK (direction IN ('Inbound', 'Outbound', 'Note')),
  subject TEXT,
  message TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. quotations (Draft quotations remain private to Admin & assigned RM)
CREATE TABLE IF NOT EXISTS public.quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_number TEXT NOT NULL UNIQUE,
  enquiry_id UUID NOT NULL REFERENCES public.event_enquiries(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_by_rm_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  category TEXT,
  status TEXT NOT NULL DEFAULT 'Draft'
    CHECK (status IN ('Draft', 'Sent', 'Viewed', 'Approved', 'Rejected', 'Expired')),
  subtotal_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (subtotal_amount >= 0),
  discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  valid_until DATE,
  notes TEXT,
  terms TEXT,
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  approved_at TIMESTAMPTZ,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. quotation_items
CREATE TABLE IF NOT EXISTS public.quotation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES public.quotations(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  description TEXT,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  total_price NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_price >= 0),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. event_bookings
CREATE TABLE IF NOT EXISTS public.event_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_number TEXT NOT NULL UNIQUE,
  enquiry_id UUID NOT NULL UNIQUE REFERENCES public.event_enquiries(id) ON DELETE RESTRICT,
  quotation_id UUID REFERENCES public.quotations(id) ON DELETE SET NULL,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  assigned_rm_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT,
  venue_id UUID REFERENCES public.event_venues(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_date DATE,
  venue_name TEXT,
  total_package_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_package_amount >= 0),
  advance_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (advance_amount >= 0),
  balance_due NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (balance_due >= 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  verification_checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
  verification_status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (verification_status IN ('Pending', 'Payment Verified', 'Confirmed Booking')),
  status TEXT NOT NULL DEFAULT 'Confirmed'
    CHECK (status IN ('Confirmed', 'In Progress', 'Completed', 'Cancelled')),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  confirmed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. booking_progress (exact 8 event progress stages)
CREATE TABLE IF NOT EXISTS public.booking_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.event_bookings(id) ON DELETE CASCADE,
  stage_key TEXT NOT NULL CHECK (
    stage_key IN (
      'bookingConfirmed',
      'advancePaid',
      'locationChecked',
      'teamArrived',
      'photoEditing',
      'albumWork',
      'readyToDeliver',
      'delivered'
    )
  ),
  stage_label TEXT NOT NULL,
  stage_order INTEGER NOT NULL CHECK (stage_order BETWEEN 1 AND 8),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  delayed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (booking_id, stage_key)
);
