import { useEffect, useState, useCallback } from 'react';

const PROFILE_STORAGE_KEY = 'm9_customer_profile';
const SESSION_STORAGE_KEY = 'm9_customer_session';
const PROFILE_UPDATED_EVENT = 'm9:customer-profile-updated';

export const DEFAULT_CUSTOMER_PROFILE = {
  customerId: 'M9-20481',
  fullName: 'Ananya Sharma',
  email: 'ananya.sharma@memories9.com',
  phone: '+91 98114 23890',
  city: 'New Delhi',
  memberSince: 'Oct 2022',
  relationshipManager: 'Rohan Kapoor',
};

function readSessionEmail() {
  try {
    const raw =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    return typeof parsed?.email === 'string' ? parsed.email.trim() : '';
  } catch {
    return '';
  }
}

function normalizeProfile(raw, sessionEmail = '') {
  const base = { ...DEFAULT_CUSTOMER_PROFILE };
  if (raw && typeof raw === 'object') {
    if (typeof raw.customerId === 'string' && raw.customerId.trim()) {
      base.customerId = raw.customerId.trim();
    }
    if (typeof raw.fullName === 'string') {
      base.fullName = raw.fullName;
    }
    if (typeof raw.email === 'string' && raw.email.trim()) {
      base.email = raw.email.trim();
    }
    if (typeof raw.phone === 'string') {
      base.phone = raw.phone;
    }
    if (typeof raw.city === 'string') {
      base.city = raw.city;
    }
    if (typeof raw.memberSince === 'string' && raw.memberSince.trim()) {
      base.memberSince = raw.memberSince.trim();
    }
    if (typeof raw.relationshipManager === 'string' && raw.relationshipManager.trim()) {
      base.relationshipManager = raw.relationshipManager.trim();
    }
  }
  if (sessionEmail) {
    base.email = sessionEmail;
  }
  return base;
}

/**
 * API-ready persistence interface.
 * Currently backed by temporary browser localStorage until customer auth/API is connected.
 */
export const customerProfileRepository = {
  load() {
    const sessionEmail = readSessionEmail();
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return normalizeProfile(parsed, sessionEmail);
    } catch {
      return normalizeProfile(null, sessionEmail);
    }
  },

  save(patch) {
    const current = this.load();
    const next = normalizeProfile({ ...current, ...patch }, patch?.email || readSessionEmail());
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT, { detail: next }));
    } catch {
      // Ignore storage errors in restricted browsers
    }
    return next;
  },

  syncSessionEmail(email) {
    if (!email || typeof email !== 'string') return this.load();
    return this.save({ email: email.trim() });
  },
};

export function useSharedCustomerProfile() {
  const [profile, setProfile] = useState(() => customerProfileRepository.load());

  useEffect(() => {
    const handleProfileUpdate = (event) => {
      if (event?.detail) {
        setProfile(event.detail);
      } else {
        setProfile(customerProfileRepository.load());
      }
    };

    const handleStorage = (event) => {
      if (event.key === PROFILE_STORAGE_KEY || event.key === SESSION_STORAGE_KEY) {
        setProfile(customerProfileRepository.load());
      }
    };

    window.addEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, handleProfileUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const updateProfile = useCallback((patch) => {
    const next = customerProfileRepository.save(patch);
    setProfile(next);
    return next;
  }, []);

  return { profile, updateProfile };
}
