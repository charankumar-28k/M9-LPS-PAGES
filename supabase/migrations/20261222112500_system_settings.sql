-- ============================================================================
-- Migration 11: System Settings Table
-- Stores persistent platform-wide Admin settings from SettingsPage.jsx
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.system_settings (
  key TEXT PRIMARY KEY DEFAULT 'default' CHECK (key = 'default'),
  platform_name TEXT NOT NULL DEFAULT 'Memories 9',
  support_email TEXT NOT NULL DEFAULT 'support@memories9.in',
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  email_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  push_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  weekly_digest BOOLEAN NOT NULL DEFAULT FALSE,
  two_factor BOOLEAN NOT NULL DEFAULT TRUE,
  login_alerts BOOLEAN NOT NULL DEFAULT FALSE,
  maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.system_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.system_settings TO authenticated;

DROP POLICY IF EXISTS "System settings admin only" ON public.system_settings;
CREATE POLICY "System settings admin only" ON public.system_settings
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP TRIGGER IF EXISTS trg_system_settings_updated_at ON public.system_settings;
CREATE TRIGGER trg_system_settings_updated_at
  BEFORE UPDATE ON public.system_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
