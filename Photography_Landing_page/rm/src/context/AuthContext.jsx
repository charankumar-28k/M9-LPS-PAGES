import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const SESSION_STORAGE_KEY = 'memories9_auth_session';
const REMEMBERED_USER_KEY = 'memories9_remembered_user';
const PASSWORD_OVERRIDES_KEY = 'memories9_password_overrides';

// Demo credentials for local demonstration only.
// In production, authenticate against a secure backend with HttpOnly, Secure, SameSite cookies.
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

  const login = useCallback((identifier, password, rememberDevice) => {
    const normalized = identifier.trim().toLowerCase();
    let overrides = {};
    try {
      overrides = JSON.parse(localStorage.getItem(PASSWORD_OVERRIDES_KEY) || '{}') || {};
    } catch {
      overrides = {};
    }
    let syncedRms = [];
    try {
      const rawRms = localStorage.getItem('m9_relationship_managers');
      const parsedRms = rawRms ? JSON.parse(rawRms) : [];
      if (Array.isArray(parsedRms)) syncedRms = parsedRms;
    } catch {
      syncedRms = [];
    }

    const combinedUsers = [
      ...DEMO_USERS,
      ...syncedRms.map((rm) => ({
        email: (rm.email || rm.userId || '').toLowerCase(),
        userId: (rm.userId || '').toLowerCase(),
        password: rm.password,
        role: 'RM',
        name: rm.name,
        title: rm.role || 'Relationship Manager',
      })),
    ];

    const matched = combinedUsers.find((account) => {
      const effectivePwd = overrides[account.email?.toLowerCase()] || account.password;
      const matchesIdentity =
        (account.email && account.email.toLowerCase() === normalized) ||
        (account.userId && account.userId.toLowerCase() === normalized);
      return matchesIdentity && effectivePwd === password;
    });

    if (!matched) {
      return {
        success: false,
        error: 'Invalid email or password. Please check your credentials and try again.',
      };
    }

    const sessionUser = {
      email: matched.email,
      role: matched.role,
      name: matched.name,
      title: matched.title,
    };

    try {
      if (rememberDevice) {
        localStorage.setItem(REMEMBERED_USER_KEY, matched.email);
      } else {
        localStorage.removeItem(REMEMBERED_USER_KEY);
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

  const getRememberedUser = useCallback(() => {
    try {
      return localStorage.getItem(REMEMBERED_USER_KEY) || '';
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
      const account = DEMO_USERS.find(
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
