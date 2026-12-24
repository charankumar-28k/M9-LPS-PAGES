-- ============================================================================
-- PROPOSED Forward-Only Security Hardening (DO NOT APPLY WITHOUT APPROVAL)
-- ============================================================================

-- 1. Enable RLS on legacy public.m9_portal_sync and revoke all client grants
ALTER TABLE IF EXISTS public.m9_portal_sync ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.m9_portal_sync FROM PUBLIC, anon, authenticated;

-- 2. Restrict EXECUTE on SECURITY DEFINER RBAC helper functions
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

-- 3. Harden has_role() so callers cannot probe arbitrary user_ids unless admin/service_role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _user_id IS NULL THEN
    RETURN FALSE;
  END IF;

  IF auth.uid() IS DISTINCT FROM _user_id
     AND COALESCE(auth.role(), '') <> 'service_role'
     AND NOT EXISTS (
       SELECT 1 FROM public.user_roles ur_adm
       WHERE ur_adm.user_id = auth.uid() AND ur_adm.role = 'admin' AND ur_adm.is_active = TRUE
     ) THEN
    RETURN FALSE;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = _user_id
      AND ur.role = _role
      AND ur.is_active = TRUE
  );
END;
$$;
