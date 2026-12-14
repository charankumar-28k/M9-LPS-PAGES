import { createContext, useContext, useState } from 'react';

const AUTH_STORAGE_KEY = 'm9_admin_auth';
const ADMIN_EMAIL = 'admin@memories9.com';
const ADMIN_PASSWORD = 'admin123';

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredAuth);

  const login = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return { ok: false, error: 'Invalid email or password.' };
    }

    const session = {
      email: ADMIN_EMAIL,
      name: 'Admin User',
      role: 'Super Admin',
    };
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } catch {
      /* storage unavailable */
    }
    setUser(session);
    return { ok: true };
  };

  const logout = () => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
