-- ============================================================================
-- Migration 09: Database Security Hardening
-- ============================================================================

-- 1. Enable RLS on legacy public.m9_portal_sync and revoke all client grants
ALTER TABLE IF EXISTS public.m9_portal_sync ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.m9_portal_sync FROM PUBLIC, anon, authenticated;

-- 2. Private, non-exposed schema for privileged role-lookup helpers
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO service_role;

CREATE OR REPLACE FUNCTION private.check_user_role(_user_id UUID, _role TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = private, public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = _user_id
      AND ur.role = _role
      AND ur.is_active = TRUE
  );
$$;

REVOKE ALL ON FUNCTION private.check_user_role(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.check_user_role(UUID, TEXT) TO service_role;

-- 3. Harden public RBAC wrappers (preserve signatures used by existing RLS policies)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, private
AS $$
BEGIN
  IF _user_id IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Prevent arbitrary user role enumeration by non-admin callers
  IF auth.uid() IS DISTINCT FROM _user_id
     AND COALESCE(auth.role(), '') <> 'service_role'
     AND NOT private.check_user_role(auth.uid(), 'admin') THEN
    RETURN FALSE;
  END IF;

  RETURN private.check_user_role(_user_id, _role);
END;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, private
AS $$
  SELECT private.check_user_role(auth.uid(), 'admin');
$$;

CREATE OR REPLACE FUNCTION public.is_rm()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, private
AS $$
  SELECT private.check_user_role(auth.uid(), 'rm');
$$;

CREATE OR REPLACE FUNCTION public.is_pm()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, private
AS $$
  SELECT private.check_user_role(auth.uid(), 'pm');
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, private
AS $$
  SELECT private.check_user_role(auth.uid(), 'admin')
      OR private.check_user_role(auth.uid(), 'rm')
      OR private.check_user_role(auth.uid(), 'pm');
$$;

-- 4. Restrict EXECUTE on RBAC helpers & trigger functions (revoke PUBLIC and anon)
REVOKE ALL ON FUNCTION public.has_role(UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_rm() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_pm() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_staff() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_assigned_rm(UUID) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.has_role(UUID, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_rm() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_pm() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_assigned_rm(UUID) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_customer_protected_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enforce_and_log_status_transition() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_append_only_mutation() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.bump_version() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- 5. Revoke PUBLIC/anon/authenticated execute on Supabase-managed rls_auto_enable if present
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = 'rls_auto_enable'
  ) THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated';
  END IF;
END
$$;
