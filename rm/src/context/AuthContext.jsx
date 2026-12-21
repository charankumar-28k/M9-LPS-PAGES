import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_PRODUCT_MANAGERS } from '../data/pmData';

const SESSION_STORAGE_KEY = 'memories9_auth_session';
const REMEMBERED_USER_KEY_RM = 'memories9_remembered_user_rm';
const REMEMBERED_USER_KEY_PM = 'memories9_remembered_user_pm';
const PASSWORD_OVERRIDES_KEY = 'memories9_password_overrides';

// Demo RM/Admin credentials for local demonstration; PM credentials come strictly from Admin's Product Managers list.
const DEMO_USERS = [
  {
    email: 'admin@memories9.com',
    password: 'Admin@123',
    role: 'Admin',
    name: 'Adithya',
    title: 'Studio Admin',
  },
  {
    email: 'rm@memories9.com',
    password: 'RM@123',
    role: 'RM',
    name: 'Ananya Verma',
    title: 'Senior RM',
  },
];

function getCombinedAccounts() {
  let syncedRms = [];
  try {
    const rawRms = localStorage.getItem('m9_relationship_managers');
    const parsedRms = rawRms ? JSON.parse(rawRms) : [];
    if (Array.isArray(parsedRms)) syncedRms = parsedRms;
  } catch {
    syncedRms = [];
  }

  let syncedPms = DEFAULT_PRODUCT_MANAGERS;
  try {
    const rawPms = localStorage.getItem('m9_product_managers');
    if (rawPms) {
      const parsedPms = JSON.parse(rawPms);
      if (Array.isArray(parsedPms)) {
        syncedPms = parsedPms;
      }
    }
  } catch {
    syncedPms = DEFAULT_PRODUCT_MANAGERS;
  }

  return [
    ...DEMO_USERS,
    ...syncedRms.map((rm) => ({
      email: (rm.email || rm.userId || '').toLowerCase(),
      userId: (rm.userId || '').toLowerCase(),
      password: rm.password,
      role: 'RM',
      name: rm.name,
      title: rm.role || 'Relationship Manager',
    })),
    ...syncedPms.map((pm) => ({
      email: (pm.email || pm.userId || '').toLowerCase(),
      userId: (pm.userId || '').toLowerCase(),
      password: pm.password,
      role: 'PM',
      name: pm.name,
      title: pm.role || 'Product Manager',
    })),
  ];
}

const AuthContext = createContext(null);

function readStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.email && parsed.role) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function getDashboardPathForRole(role) {
  if (role === 'PM') return '/pm-dashboard';
  return role === 'Admin' ? '/admin-dashboard' : '/rm-dashboard';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredSession());

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [user]);

  const login = useCallback((identifier, password, rememberDevice, expectedPortal = 'RM') => {
    const normalized = identifier.trim().toLowerCase();
    let overrides = {};
    try {
      overrides = JSON.parse(localStorage.getItem(PASSWORD_OVERRIDES_KEY) || '{}') || {};
    } catch {
      overrides = {};
    }

    const combinedUsers = getCombinedAccounts();

    const matched = combinedUsers.find((account) => {
      const effectivePwd = overrides[account.email?.toLowerCase()] || account.password;
      const matchesIdentity =
        (account.email && account.email.toLowerCase() === normalized) ||
        (account.userId && account.userId.toLowerCase() === normalized);
      return matchesIdentity && effectivePwd === password;
    });

    const portalMatches =
      matched &&
      ((expectedPortal === 'RM' && matched.role !== 'PM') ||
        (expectedPortal === 'PM' && matched.role === 'PM'));

    if (!portalMatches) {
      return {
        success: false,
        error: 'Invalid credentials.',
      };
    }

    const sessionUser = {
      email: matched.email,
      userId: matched.userId,
      role: matched.role,
      name: matched.name,
      title: matched.title,
    };

    const rememberKey = expectedPortal === 'PM' ? REMEMBERED_USER_KEY_PM : REMEMBERED_USER_KEY_RM;
    try {
      if (rememberDevice) {
        localStorage.setItem(rememberKey, identifier.trim());
      } else {
        localStorage.removeItem(rememberKey);
      }
    } catch {
      // Ignore storage errors
    }

    setUser(sessionUser);
    return { success: true, user: sessionUser };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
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
    (currentPassword, newPassword) => {
      if (!user?.email) {
        return { success: false, error: 'No authenticated user session found.' };
      }
      let overrides = {};
      try {
        overrides = JSON.parse(localStorage.getItem(PASSWORD_OVERRIDES_KEY) || '{}') || {};
      } catch {
        overrides = {};
      }
      const account = getCombinedAccounts().find(
        (u) => u.email.toLowerCase() === user.email.toLowerCase()
      );
      const effectiveCurrent =
        overrides[user.email.toLowerCase()] || account?.password || '';
      if (currentPassword !== effectiveCurrent) {
        return { success: false, error: 'Current password is incorrect.' };
      }
      if (!newPassword || newPassword.length < 8) {
        return {
          success: false,
          error: 'New password must be at least 8 characters long.',
        };
      }
      try {
        overrides[user.email.toLowerCase()] = newPassword;
        localStorage.setItem(PASSWORD_OVERRIDES_KEY, JSON.stringify(overrides));
      } catch {
        return { success: false, error: 'Unable to save password update.' };
      }
      return { success: true };
    },
    [user?.email]
  );

  const value = {
    user,
    isAuthenticated: Boolean(user),
    login,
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
