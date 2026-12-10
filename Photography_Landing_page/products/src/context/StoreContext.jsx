import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from '../data/products';

const StoreContext = createContext(null);

const PID_STORAGE_KEY = 'm9.pid';
const WISHLIST_STORAGE_KEY = 'm9_synced_wishlist';
const CART_COUNT_STORAGE_KEY = 'm9_synced_cart_count';

function readStoredPid() {
  try {
    return sessionStorage.getItem(PID_STORAGE_KEY) || 'p14';
  } catch {
    return 'p14';
  }
}

function readStoredWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : ['p14', 'p19', 'p20', 'p25'];
  } catch {
    return ['p14', 'p19', 'p20', 'p25'];
  }
}

function readStoredCartCount() {
  try {
    const raw = localStorage.getItem(CART_COUNT_STORAGE_KEY);
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) && n >= 0 ? n : 2;
  } catch {
    return 2;
  }
}

export function StoreProvider({ children }) {
  const [selectedProductId, setSelectedProductId] = useState(readStoredPid);
  const [wishlistIds, setWishlistIds] = useState(readStoredWishlist);
  const [cartCount, setCartCount] = useState(readStoredCartCount);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_COUNT_STORAGE_KEY, String(cartCount));
    } catch {
      // Ignore storage errors
    }
  }, [cartCount]);

  const selectProduct = useCallback((pid) => {
    if (!pid) return;
    setSelectedProductId(pid);
    try {
      sessionStorage.setItem(PID_STORAGE_KEY, pid);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const selectedProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[13] || PRODUCTS[0],
    [selectedProductId]
  );

  const toggleWishlist = useCallback((pid) => {
    setWishlistIds((prev) =>
      prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid]
    );
  }, []);

  const addToCart = useCallback((qty = 1) => {
    setCartCount((c) => c + qty);
  }, []);

  const value = useMemo(
    () => ({
      selectedProductId,
      selectedProduct,
      selectProduct,
      wishlistIds,
      toggleWishlist,
      cartCount,
      setCartCount,
      addToCart,
    }),
    [selectedProductId, selectedProduct, selectProduct, wishlistIds, toggleWishlist, cartCount, addToCart]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
