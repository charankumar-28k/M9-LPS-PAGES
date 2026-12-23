import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { fetchUserProfileAndRoles, mapAuthErrorMessage } from '../../../../shared/auth/supabaseAuth';

const SESSION_STORAGE_KEY = 'memories9_auth_session';
const REMEMBERED_USER_KEY_RM = 'memories9_remembered_user_rm';
const REMEMBERED_USER_KEY_PM = 'memories9_remembered_user_pm';

const AuthContext = createContext(null);

export function getDashboardPathForRole(role) {
  if (role === 'PM') return '/pm-dashboard';
  return role === 'Admin' ? '/admin-dashboard' : '/rm-dashboard';
}

function mapDbRoleToUiRole(dbRoles, expectedPortal = 'RM') {
  if (expectedPortal === 'PM') {
    return dbRoles.includes('pm') ? 'PM' : null;
  }
  if (dbRoles.includes('rm')) return 'RM';
  if (dbRoles.includes('admin')) return 'Admin';
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateUser = useCallback(async (session, preferredPortal = null) => {
    if (!session?.user) {
      try {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      } catch {
        /* ignore */
      }
      setUser(null);
      setLoading(false);
      return null;
    }

    const { profile, roles } = await fetchUserProfileAndRoles(supabase, session.user.id);
    if (profile?.availability_status === 'Inactive') {
      await supabase.auth.signOut();
      setUser(null);
      setLoading(false);
      return null;
    }

    const staffRoles = roles.filter((r) => ['rm', 'pm', 'admin'].includes(r));
    if (staffRoles.length === 0) {
      await supabase.auth.signOut();
      setUser(null);
      setLoading(false);
      return null;
    }

    let portal = preferredPortal;
    if (!portal) {
      try {
        const prev = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || '{}');
        if (prev?.role === 'PM') portal = 'PM';
      } catch {
        /* ignore */
      }
    }

    let uiRole = mapDbRoleToUiRole(staffRoles, portal || 'RM');
    if (!uiRole) {
      uiRole = staffRoles.includes('pm') ? 'PM' : staffRoles.includes('rm') ? 'RM' : 'Admin';
    }

    const sessionUser = {
      id: session.user.id,
      email: profile?.email || session.user.email || '',
      userId: profile?.employee_id || session.user.id,
      role: uiRole,
      verifiedRoles: staffRoles,
      name: profile?.full_name || session.user.email?.split('@')[0] || 'Staff User',
      title:
        uiRole === 'PM'
          ? 'Product Manager'
          : uiRole === 'Admin'
            ? 'Studio Admin'
            : 'Relationship Manager',
    };

    try {
      localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({ email: sessionUser.email, role: sessionUser.role })
      );
    } catch {
      /* ignore */
    }
    setUser(sessionUser);
    setLoading(false);
    return sessionUser;
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) hydrateUser(data?.session || null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) hydrateUser(session || null);
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, [hydrateUser]);

  const login = useCallback(
    async (identifier, password, rememberDevice, expectedPortal = 'RM') => {
      if (!supabase) {
        return { success: false, error: 'Authentication service is unavailable.' };
      }

      const normalized = String(identifier || '').trim().toLowerCase();
      if (!normalized || !password) {
        return { success: false, error: 'Email and password are required.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalized,
        password,
      });

      if (error || !data?.session?.user) {
        return {
          success: false,
          error: mapAuthErrorMessage(error, 'Invalid credentials.'),
        };
      }

      const { profile, roles, error: roleErr } = await fetchUserProfileAndRoles(
        supabase,
        data.session.user.id
      );

      if (roleErr || profile?.availability_status === 'Inactive') {
        await supabase.auth.signOut();
        return { success: false, error: 'Account is disabled or unauthorized.' };
      }

      const uiRole = mapDbRoleToUiRole(roles, expectedPortal);
      if (!uiRole) {
        await supabase.auth.signOut();
        return {
          success: false,
          error:
            expectedPortal === 'PM'
              ? 'Access denied: Product Manager role required.'
              : 'Access denied: Relationship Manager or Admin role required.',
        };
      }

      const rememberKey =
        expectedPortal === 'PM' ? REMEMBERED_USER_KEY_PM : REMEMBERED_USER_KEY_RM;
      try {
        if (rememberDevice) {
          localStorage.setItem(rememberKey, identifier.trim());
        } else {
          localStorage.removeItem(rememberKey);
        }
      } catch {
        /* ignore */
      }

      const hydrated = await hydrateUser(data.session, expectedPortal);
      return { success: true, user: hydrated };
    },
    [hydrateUser]
  );

  const switchRole = useCallback(
    (targetUiRole) => {
      if (!user) return { success: false, error: 'Not authenticated.' };
      const dbRole = targetUiRole.toLowerCase();
      if (!user.verifiedRoles?.includes(dbRole)) {
        return { success: false, error: 'Unauthorized role selection.' };
      }
      const next = { ...user, role: targetUiRole };
      setUser(next);
      return { success: true, user: next };
    },
    [user]
  );

  const logout = useCallback(async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        /* ignore */
      }
    }
    setUser(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const getRememberedUser = useCallback((portal = 'RM') => {
    try {
      const key = portal === 'PM' ? REMEMBERED_USER_KEY_PM : REMEMBERED_USER_KEY_RM;
      return localStorage.getItem(key) || '';
    } catch {
      return '';
    }
  }, []);

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      if (!user?.email || !supabase) {
        return { success: false, error: 'No authenticated user session found.' };
      }
      if (!newPassword || newPassword.length < 8) {
        return {
          success: false,
          error: 'New password must be at least 8 characters long.',
        };
      }
      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (verifyErr) {
        return { success: false, error: 'Current password is incorrect.' };
      }
      const { error: updErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updErr) {
        return { success: false, error: mapAuthErrorMessage(updErr, 'Unable to update password.') };
      }
      return { success: true };
    },
    [user?.email]
  );

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    switchRole,
    logout,
    getRememberedUser,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
