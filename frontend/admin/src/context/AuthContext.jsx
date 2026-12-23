import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { fetchUserProfileAndRoles, mapAuthErrorMessage } from '../../../../shared/auth/supabaseAuth';

const AUTH_STORAGE_KEY = 'm9_admin_auth';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    const syncSession = async (session) => {
      if (!active) return;
      if (!session?.user) {
        try {
          localStorage.removeItem(AUTH_STORAGE_KEY);
        } catch {
          /* ignore */
        }
        setUser(null);
        setLoading(false);
        return;
      }

      const { profile, roles } = await fetchUserProfileAndRoles(supabase, session.user.id);
      if (!active) return;

      if (!roles.includes('admin') || profile?.availability_status === 'Inactive') {
        await supabase.auth.signOut();
        setUser(null);
        setLoading(false);
        return;
      }

      const adminUser = {
        id: session.user.id,
        email: profile?.email || session.user.email || '',
        name: profile?.full_name || 'Admin User',
        role: 'Super Admin',
        roles,
      };
      setUser(adminUser);
      setLoading(false);
    };

    supabase.auth.getSession().then(({ data }) => syncSession(data?.session || null));

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSession(session || null);
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  }, []);

  const login = async (email, password) => {
    if (!supabase) {
      return { ok: false, error: 'Authentication service is unavailable.' };
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return { ok: false, error: 'Email and password are required.' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error || !data?.user) {
      return { ok: false, error: mapAuthErrorMessage(error, 'Invalid email or password.') };
    }

    const { profile, roles, error: roleErr } = await fetchUserProfileAndRoles(supabase, data.user.id);
    if (roleErr || !roles.includes('admin')) {
      await supabase.auth.signOut();
      return { ok: false, error: 'Access denied: Admin role required.' };
    }
    if (profile?.availability_status === 'Inactive') {
      await supabase.auth.signOut();
      return { ok: false, error: 'Account is disabled. Contact administrator.' };
    }

    const sessionUser = {
      id: data.user.id,
      email: profile?.email || data.user.email || normalizedEmail,
      name: profile?.full_name || 'Admin User',
      role: 'Super Admin',
      roles,
    };
    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  };

  const logout = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        /* ignore */
      }
    }
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
