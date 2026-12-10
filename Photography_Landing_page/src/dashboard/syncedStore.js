import { useEffect, useState } from 'react';

const ENQUIRIES_KEY = 'm9_synced_enquiries';
const ORDERS_KEY = 'm9_synced_orders';
const WISHLIST_KEY = 'm9_synced_wishlist';
const CART_COUNT_KEY = 'm9_synced_cart_count';
const SESSION_KEY = 'm9_customer_session';

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function readSyncedSnapshot() {
  const enquiries = safeReadJson(ENQUIRIES_KEY, []);
  const orders = safeReadJson(ORDERS_KEY, []);
  const wishlist = safeReadJson(WISHLIST_KEY, []);
  const session = safeReadJson(SESSION_KEY, null);
  let cartCount = 0;
  try {
    const rawCart = localStorage.getItem(CART_COUNT_KEY);
    cartCount = rawCart ? Number(rawCart) || 0 : 0;
  } catch {
    cartCount = 0;
  }

  return {
    enquiries: Array.isArray(enquiries) ? enquiries : [],
    orders: Array.isArray(orders) ? orders : [],
    wishlist: Array.isArray(wishlist) ? wishlist : [],
    cartCount,
    session,
  };
}

export function useSyncedDashboardData() {
  const [snapshot, setSnapshot] = useState(readSyncedSnapshot);

  useEffect(() => {
    const refresh = () => setSnapshot(readSyncedSnapshot());
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return snapshot;
}
