import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../shared/auth/apiClient';
import { validateUploadFile } from '../../../../shared/storage/fileValidation';
import { uploadPrivateMedia } from '../../../../shared/storage/mediaService';

const storageApiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});
import { PRODUCTS } from '../data/products';
import {
  buildStorefrontCategories,
  fetchSyncedAdminProducts,
  mergeStorefrontProducts,
  readCachedAdminProducts,
} from '../utils/adminCatalogSync';

const StoreContext = createContext(null);

const PID_STORAGE_KEY = 'm9.pid';
const WISHLIST_STORAGE_KEY = 'm9_synced_wishlist';
const CART_COUNT_STORAGE_KEY = 'm9_synced_cart_count';
const CART_ITEMS_STORAGE_KEY = 'm9_synced_cart_items_v1';
const CART_MIGRATED_KEY = 'm9_cart_seed_cleaned_v1';
const LEGACY_SEED_KEYS = new Set(['cart-p14-default', 'cart-p10-default']);
const BUY_NOW_STORAGE_KEY = 'm9_product_buy_now_v1';
const CHECKOUT_SESSION_STORAGE_KEY = 'm9_product_checkout_session_v1';
const PRODUCT_DRAFTS_STORAGE_KEY = 'm9_product_drafts_v1';
const UPLOADED_PHOTOS_KEY = 'm9_product_uploaded_photos_v1';
const CUSTOMIZATION_KEY = 'm9_product_customization_v1';
const LAST_ORDER_KEY = 'm9_product_last_order_v1';
const ADDRESSES_KEY = 'm9_product_addresses_v1';
const SELECTED_ADDRESS_KEY = 'm9_product_selected_address_v1';
const CUSTOMER_INFO_KEY = 'm9_product_customer_info_v1';
const CHECKOUT_PREFS_KEY = 'm9_product_checkout_prefs_v1';

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-home',
    label: 'HOME',
    name: 'Ananya Sharma',
    phone: '+91 98765 43210',
    line1: 'Flat 402, Rosewood Residency',
    line2: '12th Main Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    country: 'India',
  },
  {
    id: 'addr-studio',
    label: 'STUDIO',
    name: 'Rohan Kulkarni',
    phone: '+91 98201 11234',
    line1: 'Suite 18, Heritage Courtyard',
    line2: 'Pali Hill, Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
    country: 'India',
  },
  {
    id: 'addr-parents',
    label: "PARENTS' HOME",
    name: 'Meera Nair',
    phone: '+91 94470 55678',
    line1: 'Villa 7, Palm Grove Enclave',
    line2: 'Panampilly Nagar',
    city: 'Kochi',
    state: 'Kerala',
    pincode: '682036',
    country: 'India',
  },
];

const DEFAULT_CUSTOMER_INFO = {
  name: 'Ananya Sharma',
  email: 'ananya.sharma@example.com',
  phone: '+91 98765 43210',
};

const DEFAULT_CHECKOUT_PREFS = {
  deliveryMethod: 'standard',
  deliveryInstructions: '',
  billingSameAsDelivery: true,
  billingAddress: {
    name: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  },
  appliedPoints: 0,
};

export const DEFAULT_CUSTOMIZATION = {
  size: '8 × 10 in',
  material: 'Solid Walnut',
  finish: 'Satin Matte',
  template: 'Timeless Editorial',
  engraving: '',
  designerNotes: '',
};

export function parseOptionWithPrice(rawLabel) {
  const text = String(rawLabel || '').trim();
  const match = text.match(/^(.*?)\s*\(\+₹([\d,]+)\)\s*$/);
  if (!match) {
    return { label: text, addon: 0 };
  }
  const addon = Number(String(match[2]).replace(/,/g, '')) || 0;
  return { label: match[1].trim(), addon };
}

export function computeConfiguredUnitPrice(product, customization, explicitUnitPrice = null) {
  if (explicitUnitPrice != null && Number.isFinite(Number(explicitUnitPrice)) && Number(explicitUnitPrice) > 0) {
    return Number(explicitUnitPrice);
  }
  const basePrice = Number(product?.price);
  const resolvedBase = Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 1299;
  const sizeAddon = parseOptionWithPrice(customization?.size).addon;
  const materialAddon = parseOptionWithPrice(customization?.material).addon;
  const finishAddon = parseOptionWithPrice(customization?.finish).addon;
  return resolvedBase + sizeAddon + materialAddon + finishAddon;
}

function normalizeCustomization(raw) {
  const merged = {
    ...DEFAULT_CUSTOMIZATION,
    ...(raw && typeof raw === 'object' ? raw : {}),
  };
  return {
    size: parseOptionWithPrice(merged.size).label || DEFAULT_CUSTOMIZATION.size,
    material: parseOptionWithPrice(merged.material).label || DEFAULT_CUSTOMIZATION.material,
    finish: parseOptionWithPrice(merged.finish).label || DEFAULT_CUSTOMIZATION.finish,
    template: String(merged.template || DEFAULT_CUSTOMIZATION.template),
    engraving: String(merged.engraving || ''),
    designerNotes: String(merged.designerNotes || ''),
  };
}

function buildSpecsString(customization) {
  const norm = normalizeCustomization(customization);
  return [norm.size, norm.material, norm.finish].filter(Boolean).join(' • ');
}

function buildConfigSignature(item) {
  const cust = normalizeCustomization(item?.customization);
  const photos = Array.isArray(item?.uploadedPhotos) ? item.uploadedPhotos : [];
  const photoSig = photos.map((p) => `${p?.name || ''}:${p?.size || 0}`).join('|');
  return [
    String(item?.id || ''),
    String(item?.specs || buildSpecsString(cust)).trim(),
    String(item?.engraving ?? cust.engraving ?? '').trim(),
    String(cust.template || '').trim(),
    String(cust.designerNotes || '').trim(),
    String(Number(item?.unitPrice) || 0),
    photoSig,
  ].join('::');
}

function normalizeCartItem(raw, idx = 0) {
  if (!raw || typeof raw !== 'object' || !raw.id) return null;
  const cust = normalizeCustomization(raw.customization);
  const specs = String(raw.specs || buildSpecsString(cust)).trim();
  const engraving = String(raw.engraving ?? cust.engraving ?? '');
  const uploadedPhotos = Array.isArray(raw.uploadedPhotos) ? raw.uploadedPhotos.filter((p) => p && p.dataUrl) : [];
  const unitPrice = Number(raw.unitPrice) > 0 ? Number(raw.unitPrice) : 1299;
  const qty = Math.max(1, Math.min(99, Math.floor(Number(raw.qty) || 1)));
  return {
    key: String(raw.key || `cart-${raw.id}-${idx}-${Date.now()}`),
    id: String(raw.id),
    cat: String(raw.cat || 'Photo Keepsakes'),
    name: String(raw.name || 'Personalized Keepsake'),
    specs,
    customization: { ...cust, engraving },
    engraving,
    uploadedPhotos,
    unitPrice,
    qty,
    img: String(raw.img || './images/thumb-frame.jpg'),
  };
}

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readStoredSessionJson(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readStoredPid() {
  try {
    return sessionStorage.getItem(PID_STORAGE_KEY) || 'p14';
  } catch {
    return 'p14';
  }
}

function readStoredWishlist() {
  const parsed = readStoredJson(WISHLIST_STORAGE_KEY, null);
  return Array.isArray(parsed) ? parsed : ['p14', 'p19', 'p20', 'p25'];
}

function readInitialCartItems() {
  const stored = readStoredJson(CART_ITEMS_STORAGE_KEY, null);
  if (!Array.isArray(stored)) return [];
  let cleanedLegacy = false;
  try {
    cleanedLegacy = localStorage.getItem(CART_MIGRATED_KEY) === '1';
  } catch {
    cleanedLegacy = false;
  }

  const seenKeys = new Set();
  const normalized = [];
  stored.forEach((raw, idx) => {
    if (!cleanedLegacy && raw && LEGACY_SEED_KEYS.has(raw.key)) {
      return;
    }
    const item = normalizeCartItem(raw, idx);
    if (!item) return;
    let uniqueKey = item.key;
    while (seenKeys.has(uniqueKey)) {
      uniqueKey = `${item.key}-${idx}`;
    }
    seenKeys.add(uniqueKey);
    normalized.push({ ...item, key: uniqueKey });
  });

  if (!cleanedLegacy) {
    try {
      localStorage.setItem(CART_MIGRATED_KEY, '1');
      localStorage.setItem(CART_ITEMS_STORAGE_KEY, JSON.stringify(normalized));
      localStorage.setItem(CART_COUNT_STORAGE_KEY, String(normalized.length));
    } catch {
      // Ignore storage errors
    }
  }
  return normalized;
}

function readInitialCheckoutSession() {
  const storedSession = readStoredSessionJson(CHECKOUT_SESSION_STORAGE_KEY, null);
  if (storedSession && typeof storedSession === 'object') {
    const mode = storedSession.mode === 'buy-now' ? 'buy-now' : 'cart';
    const rawItems = Array.isArray(storedSession.buyNowItems) ? storedSession.buyNowItems : [];
    const buyNowItems = rawItems.map((it, idx) => normalizeCartItem(it, idx)).filter(Boolean).slice(0, 1);
    return {
      sessionId: storedSession.sessionId || null,
      mode: mode === 'buy-now' && buyNowItems.length > 0 ? 'buy-now' : mode,
      buyNowItems,
    };
  }
  const legacyBuyNow = readStoredSessionJson(BUY_NOW_STORAGE_KEY, null);
  const normalizedLegacy = normalizeCartItem(legacyBuyNow, 0);
  if (normalizedLegacy) {
    return {
      sessionId: `chk-legacy-${Date.now()}`,
      mode: 'buy-now',
      buyNowItems: [normalizedLegacy],
    };
  }
  return {
    sessionId: null,
    mode: 'cart',
    buyNowItems: [],
  };
}

function readFileAsOptimizedDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read file'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      if (file.size <= 350 * 1024 || typeof document === 'undefined') {
        resolve(rawDataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function buildCheckoutItem(product, qty = 1, customConfig = null, fallbackCustomization = DEFAULT_CUSTOMIZATION, fallbackPhotos = []) {
  const safeQty = Math.max(1, Math.min(99, Math.floor(Number(qty) || 1)));
  const targetProduct = customConfig?.product || product;
  const itemId = String(customConfig?.id || targetProduct?.id || 'p14');
  const rawCust = customConfig?.customization || fallbackCustomization;
  const normalizedCust = normalizeCustomization({
    ...rawCust,
    engraving: customConfig?.engraving ?? rawCust?.engraving ?? '',
  });
  const itemSpecs =
    customConfig?.specs ||
    buildSpecsString(normalizedCust) ||
    targetProduct?.desc ||
    '';
  const unitPrice = computeConfiguredUnitPrice(
    targetProduct,
    rawCust,
    customConfig?.unitPrice
  );
  const itemPhotos = Array.isArray(customConfig?.uploadedPhotos)
    ? customConfig.uploadedPhotos
    : Array.isArray(fallbackPhotos)
    ? fallbackPhotos
    : [];

  return {
    key: `item-${itemId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    id: itemId,
    cat: customConfig?.cat || targetProduct?.cat || 'Photo Keepsakes',
    name: customConfig?.name || targetProduct?.name || 'Personalized Keepsake',
    specs: itemSpecs,
    customization: normalizedCust,
    engraving: normalizedCust.engraving,
    uploadedPhotos: itemPhotos,
    unitPrice,
    qty: safeQty,
    img: customConfig?.img || targetProduct?.img || './images/thumb-frame.jpg',
  };
}

export function computeTotalsForItems(items, deliveryMethod, appliedPointsPref) {
  const safeItems = Array.isArray(items) ? items : [];
  const distinctItemCount = safeItems.length;
  const totalUnitQuantity = safeItems.reduce(
    (sum, item) => sum + Math.max(1, Math.floor(Number(item.qty) || 1)),
    0
  );
  const subtotal = safeItems.reduce(
    (sum, item) =>
      sum + (Number(item.unitPrice) || 0) * Math.max(1, Math.floor(Number(item.qty) || 1)),
    0
  );
  const deliveryCharge = deliveryMethod === 'express' && subtotal > 0 ? 149 : 0;
  const taxes = subtotal > 0 ? Math.round(subtotal * 0.09) : 0;
  const availablePoints = 450;
  const maxPoints = Math.min(availablePoints, Math.max(0, subtotal));
  const appliedPoints = Math.min(maxPoints, Math.max(0, Number(appliedPointsPref) || 0));
  const total = Math.max(0, subtotal + deliveryCharge + taxes - appliedPoints);
  return {
    distinctItemCount,
    totalUnitQuantity,
    subtotal,
    deliveryCharge,
    taxes,
    availablePoints,
    appliedPoints,
    total,
  };
}

function createEmptyDraft() {
  return {
    customization: { ...DEFAULT_CUSTOMIZATION },
    uploadedPhotos: [],
  };
}

function readInitialProductDrafts() {
  const stored = readStoredJson(PRODUCT_DRAFTS_STORAGE_KEY, null);
  if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
    return stored;
  }
  return {};
}

export function StoreProvider({ children }) {
  const [adminProducts, setAdminProducts] = useState(readCachedAdminProducts);
  const products = useMemo(() => mergeStorefrontProducts(adminProducts), [adminProducts]);
  const categories = useMemo(() => buildStorefrontCategories(products), [products]);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      const serverProducts = await fetchSyncedAdminProducts();
      if (active && Array.isArray(serverProducts)) {
        setAdminProducts(serverProducts);
      }
    };

    const refreshFromLocal = () => {
      if (!active) return;
      const local = readCachedAdminProducts();
      setAdminProducts(local);
    };

    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refreshFromLocal);

    return () => {
      active = false;
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refreshFromLocal);
    };
  }, []);

  const [selectedProductId, setSelectedProductId] = useState(readStoredPid);
  const [wishlistIds, setWishlistIds] = useState(readStoredWishlist);
  const [cartItems, setCartItems] = useState(readInitialCartItems);
  const [checkoutSession, setCheckoutSession] = useState(readInitialCheckoutSession);
  const [productDrafts, setProductDrafts] = useState(readInitialProductDrafts);
  const [lastOrderSummary, setLastOrderSummary] = useState(() =>
    readStoredJson(LAST_ORDER_KEY, null)
  );
  const [addresses, setAddresses] = useState(() => {
    const stored = readStoredJson(ADDRESSES_KEY, null);
    return Array.isArray(stored) ? stored : DEFAULT_ADDRESSES;
  });
  const [selectedAddressId, setSelectedAddressId] = useState(() => {
    try {
      return localStorage.getItem(SELECTED_ADDRESS_KEY) || 'addr-home';
    } catch {
      return 'addr-home';
    }
  });
  const [customerInfo, setCustomerInfo] = useState(() => ({
    ...DEFAULT_CUSTOMER_INFO,
    ...(readStoredJson(CUSTOMER_INFO_KEY, {}) || {}),
  }));
  const [checkoutPrefs, setCheckoutPrefs] = useState(() => ({
    ...DEFAULT_CHECKOUT_PREFS,
    ...(readStoredJson(CHECKOUT_PREFS_KEY, {}) || {}),
  }));

  // Distinct product entries in shopping cart (used for header badge & item count)
  const cartCount = cartItems.length;
  // Total units across all cart entries
  const cartTotalUnits = useMemo(
    () => cartItems.reduce((sum, item) => sum + Math.max(1, Math.floor(Number(item.qty) || 1)), 0),
    [cartItems]
  );

  const buyNowItem = checkoutSession.buyNowItems[0] || null;

  // Per-product customization and uploaded photos for the currently selected product
  const currentDraft = productDrafts[selectedProductId] || createEmptyDraft();
  const customization = useMemo(
    () => ({ ...DEFAULT_CUSTOMIZATION, ...(currentDraft.customization || {}) }),
    [currentDraft.customization]
  );
  const uploadedPhotos = useMemo(
    () => (Array.isArray(currentDraft.uploadedPhotos) ? currentDraft.uploadedPhotos : []),
    [currentDraft.uploadedPhotos]
  );

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_ITEMS_STORAGE_KEY, JSON.stringify(cartItems));
      localStorage.setItem(CART_COUNT_STORAGE_KEY, String(cartCount));
    } catch {
      // If photos exceed localStorage quota, store cart items without large photo dataUrls so items & quantities stay intact
      try {
        const compact = cartItems.map((it) => ({
          ...it,
          uploadedPhotos: (it.uploadedPhotos || []).map((p) => ({
            id: p.id,
            name: p.name,
            type: p.type,
            size: p.size,
            uploadedAt: p.uploadedAt,
          })),
        }));
        localStorage.setItem(CART_ITEMS_STORAGE_KEY, JSON.stringify(compact));
        localStorage.setItem(CART_COUNT_STORAGE_KEY, String(cartCount));
      } catch {
        // Ignore storage errors
      }
    }
  }, [cartItems, cartCount]);

  useEffect(() => {
    try {
      sessionStorage.setItem(CHECKOUT_SESSION_STORAGE_KEY, JSON.stringify(checkoutSession));
      if (checkoutSession.buyNowItems.length > 0) {
        sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(checkoutSession.buyNowItems[0]));
      } else {
        sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [checkoutSession]);

  useEffect(() => {
    try {
      localStorage.setItem(PRODUCT_DRAFTS_STORAGE_KEY, JSON.stringify(productDrafts));
    } catch {
      // Fallback: persist only customizations without large base64 photos
      try {
        const lightDrafts = {};
        for (const [pid, draft] of Object.entries(productDrafts)) {
          lightDrafts[pid] = {
            customization: draft?.customization || DEFAULT_CUSTOMIZATION,
            uploadedPhotos: [],
          };
        }
        localStorage.setItem(PRODUCT_DRAFTS_STORAGE_KEY, JSON.stringify(lightDrafts));
      } catch {
        // Ignore storage errors
      }
    }
  }, [productDrafts]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOMIZATION_KEY, JSON.stringify(customization));
      localStorage.setItem(UPLOADED_PHOTOS_KEY, JSON.stringify(uploadedPhotos));
    } catch {
      // Ignore storage errors
    }
  }, [customization, uploadedPhotos]);

  useEffect(() => {
    try {
      localStorage.setItem(ADDRESSES_KEY, JSON.stringify(addresses));
    } catch {
      // Ignore storage errors
    }
  }, [addresses]);

  useEffect(() => {
    try {
      if (selectedAddressId) {
        localStorage.setItem(SELECTED_ADDRESS_KEY, selectedAddressId);
      } else {
        localStorage.removeItem(SELECTED_ADDRESS_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [selectedAddressId]);

  // Keep selectedAddressId valid if addresses list changes externally
  useEffect(() => {
    if (addresses.length === 0) {
      if (selectedAddressId !== '') setSelectedAddressId('');
      return;
    }
    if (!addresses.some((a) => a.id === selectedAddressId)) {
      setSelectedAddressId(addresses[0].id);
    }
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOMER_INFO_KEY, JSON.stringify(customerInfo));
    } catch {
      // Ignore storage errors
    }
  }, [customerInfo]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKOUT_PREFS_KEY, JSON.stringify(checkoutPrefs));
    } catch {
      // Ignore storage errors
    }
  }, [checkoutPrefs]);

  useEffect(() => {
    try {
      if (lastOrderSummary) {
        localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(lastOrderSummary));
      }
    } catch {
      // Ignore storage errors
    }
  }, [lastOrderSummary]);

  // Sync cart & addresses across tabs WITHOUT ever merging into buy-now session
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === CART_ITEMS_STORAGE_KEY) {
        setCartItems(readInitialCartItems());
      } else if (e.key === ADDRESSES_KEY) {
        const stored = readStoredJson(ADDRESSES_KEY, null);
        if (Array.isArray(stored)) setAddresses(stored);
      } else if (e.key === SELECTED_ADDRESS_KEY) {
        setSelectedAddressId(e.newValue || '');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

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
    () => products.find((p) => p.id === selectedProductId) || PRODUCTS[13] || products[0],
    [products, selectedProductId]
  );

  const toggleWishlist = useCallback((pid) => {
    setWishlistIds((prev) =>
      prev.includes(pid) ? prev.filter((id) => id !== pid) : [...prev, pid]
    );
  }, []);

  const addToCart = useCallback(
    (qty = 1, customConfig = null) => {
      const targetProduct = customConfig?.product || selectedProduct;
      const pid = String(customConfig?.id || targetProduct?.id || selectedProductId || 'p14');
      const draft = productDrafts[pid] || createEmptyDraft();
      const nextItem = buildCheckoutItem(
        targetProduct,
        qty,
        customConfig,
        draft.customization,
        draft.uploadedPhotos
      );
      const nextSig = buildConfigSignature(nextItem);

      setCartItems((prev) => {
        const existingIdx = prev.findIndex((it) => buildConfigSignature(it) === nextSig);
        if (existingIdx >= 0) {
          return prev.map((it, idx) =>
            idx === existingIdx
              ? { ...it, qty: Math.min(99, Math.max(1, Number(it.qty) || 1) + nextItem.qty) }
              : it
          );
        }
        return [
          {
            ...nextItem,
            key: `cart-${nextItem.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          },
          ...prev,
        ];
      });
      return nextItem;
    },
    [selectedProduct, selectedProductId, productDrafts]
  );

  const updateCartItemConfig = useCallback((itemKey, patch) => {
    if (!itemKey) return;
    setCartItems((prev) =>
      prev.map((it) => {
        if (it.key !== itemKey) return it;
        const nextCust = normalizeCustomization(patch?.customization || it.customization);
        const nextSpecs = patch?.specs || buildSpecsString(nextCust) || it.specs;
        const nextPhotos = Array.isArray(patch?.uploadedPhotos)
          ? patch.uploadedPhotos
          : it.uploadedPhotos;
        const nextUnitPrice =
          patch?.unitPrice != null && Number(patch.unitPrice) > 0
            ? Number(patch.unitPrice)
            : it.unitPrice;
        return {
          ...it,
          specs: nextSpecs,
          customization: nextCust,
          engraving: nextCust.engraving,
          uploadedPhotos: nextPhotos,
          unitPrice: nextUnitPrice,
        };
      })
    );
  }, []);

  const loadCartItemIntoDraft = useCallback((item) => {
    if (!item?.id) return;
    const pid = String(item.id);
    setSelectedProductId(pid);
    try {
      sessionStorage.setItem(PID_STORAGE_KEY, pid);
    } catch {
      // Ignore
    }
    setProductDrafts((prev) => ({
      ...prev,
      [pid]: {
        customization: normalizeCustomization({
          ...(item.customization || {}),
          engraving: item.engraving ?? item.customization?.engraving ?? '',
        }),
        uploadedPhotos: Array.isArray(item.uploadedPhotos) ? item.uploadedPhotos : [],
      },
    }));
  }, []);

  const startBuyNow = useCallback(
    (qty = 1, customConfig = null) => {
      const targetProduct = customConfig?.product || selectedProduct;
      const pid = String(customConfig?.id || targetProduct?.id || selectedProductId || 'p14');
      const draft = productDrafts[pid] || createEmptyDraft();
      const built = buildCheckoutItem(
        targetProduct,
        qty,
        customConfig,
        draft.customization,
        draft.uploadedPhotos
      );
      const nextItem = {
        ...built,
        key: `buynow-${built.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      };
      const nextSession = {
        sessionId: `chk-bn-${Date.now()}`,
        mode: 'buy-now',
        buyNowItems: [nextItem],
      };
      setCheckoutSession(nextSession);
      try {
        sessionStorage.setItem(CHECKOUT_SESSION_STORAGE_KEY, JSON.stringify(nextSession));
        sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(nextItem));
      } catch {
        // Ignore storage errors
      }
      return nextItem;
    },
    [selectedProduct, selectedProductId, productDrafts]
  );

  const startCartCheckout = useCallback(() => {
    const nextSession = {
      sessionId: `chk-cart-${Date.now()}`,
      mode: 'cart',
      buyNowItems: [],
    };
    setCheckoutSession(nextSession);
    try {
      sessionStorage.setItem(CHECKOUT_SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearBuyNow = useCallback(() => {
    const nextSession = {
      sessionId: null,
      mode: 'cart',
      buyNowItems: [],
    };
    setCheckoutSession(nextSession);
    try {
      sessionStorage.setItem(CHECKOUT_SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const updateCartItemQty = useCallback((itemKey, nextQty) => {
    const parsed = Math.max(1, Math.min(99, Math.floor(Number(nextQty) || 1)));
    setCartItems((prev) =>
      prev.map((it) => (it.key === itemKey ? { ...it, qty: parsed } : it))
    );
  }, []);

  const removeCartItem = useCallback((itemKey) => {
    setCartItems((prev) => prev.filter((it) => it.key !== itemKey));
  }, []);

  const resolveCheckoutContext = useCallback(
    (modeParam) => {
      if (modeParam === 'buy-now') {
        return {
          isBuyNow: true,
          mode: 'buy-now',
          items: checkoutSession.buyNowItems,
        };
      }
      if (modeParam === 'cart') {
        return {
          isBuyNow: false,
          mode: 'cart',
          items: cartItems,
        };
      }
      if (checkoutSession.mode === 'buy-now' && checkoutSession.buyNowItems.length > 0) {
        return {
          isBuyNow: true,
          mode: 'buy-now',
          items: checkoutSession.buyNowItems,
        };
      }
      return {
        isBuyNow: false,
        mode: 'cart',
        items: cartItems,
      };
    },
    [checkoutSession, cartItems]
  );

  const addPhotosToCartItem = useCallback(async (itemKey, fileList) => {
    if (!itemKey) return [];
    const files = Array.from(fileList || []).filter(
      (f) =>
        f.type?.startsWith('image/') ||
        /\.(png|jpe?g|webp|gif|avif|bmp|svg)$/i.test(f.name || '')
    );
    if (files.length === 0) return [];

    const processed = (
      await Promise.all(
        files.map(async (file, idx) => {
          try {
            const dataUrl = await readFileAsOptimizedDataUrl(file);
            if (!dataUrl) return null;
            return {
              id: `photo-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
              name: file.name || `photo-${idx + 1}.jpg`,
              type: file.type || 'image/jpeg',
              size: file.size || 0,
              dataUrl,
              uploadedAt: new Date().toISOString(),
            };
          } catch {
            return null;
          }
        })
      )
    ).filter(Boolean);

    if (processed.length > 0) {
      setCartItems((prev) =>
        prev.map((it) =>
          it.key === itemKey
            ? {
                ...it,
                uploadedPhotos: [...(Array.isArray(it.uploadedPhotos) ? it.uploadedPhotos : []), ...processed],
              }
            : it
        )
      );
    }
    return processed;
  }, []);

  const removePhotoFromCartItem = useCallback((itemKey, photoId) => {
    if (!itemKey || !photoId) return;
    setCartItems((prev) =>
      prev.map((it) =>
        it.key === itemKey
          ? {
              ...it,
              uploadedPhotos: (Array.isArray(it.uploadedPhotos) ? it.uploadedPhotos : []).filter(
                (p) => p.id !== photoId
              ),
            }
          : it
      )
    );
  }, []);

  const addUploadedPhotos = useCallback(
    async (fileList, targetPid = null) => {
      const pid = String(targetPid || selectedProductId || 'p14');
      const files = Array.from(fileList || []);
      if (files.length === 0) return [];

      const { data: sessionData } = supabase ? await supabase.auth.getSession() : { data: null };
      const hasAuth = Boolean(sessionData?.session?.access_token);

      const processed = (
        await Promise.all(
          files.map(async (file, idx) => {
            try {
              const check = await validateUploadFile(file, 'product_upload');
              if (!check.valid) return null;
              const previewUrl = typeof URL !== 'undefined' ? URL.createObjectURL(file) : '';
              if (hasAuth) {
                const asset = await uploadPrivateMedia({
                  supabase,
                  apiFetch: storageApiFetch,
                  file,
                  purpose: 'product_upload',
                  entityId: pid,
                });
                return {
                  id: asset?.id || `photo-${Date.now()}-${idx}`,
                  mediaAssetId: asset?.id || null,
                  storagePath: asset?.storage_path || null,
                  bucket: asset?.bucket_name || 'customer-uploads',
                  name: asset?.file_name || check.safeFileName,
                  type: check.mimeType,
                  size: check.byteSize,
                  dataUrl: previewUrl,
                  uploadedAt: new Date().toISOString(),
                };
              }
              return {
                id: `photo-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
                name: check.safeFileName,
                type: check.mimeType,
                size: check.byteSize,
                dataUrl: previewUrl,
                pendingUpload: true,
                uploadedAt: new Date().toISOString(),
              };
            } catch {
              return null;
            }
          })
        )
      ).filter(Boolean);

      if (processed.length > 0) {
        setProductDrafts((prev) => {
          const existing = prev[pid] || createEmptyDraft();
          return {
            ...prev,
            [pid]: {
              ...existing,
              uploadedPhotos: [...(existing.uploadedPhotos || []), ...processed],
            },
          };
        });
      }
      return processed;
    },
    [selectedProductId]
  );

  const removeUploadedPhoto = useCallback(
    (id, targetPid = null) => {
      const pid = String(targetPid || selectedProductId || 'p14');
      setProductDrafts((prev) => {
        const existing = prev[pid] || createEmptyDraft();
        return {
          ...prev,
          [pid]: {
            ...existing,
            uploadedPhotos: (existing.uploadedPhotos || []).filter((p) => p.id !== id),
          },
        };
      });
    },
    [selectedProductId]
  );

  const clearUploadedPhotos = useCallback(
    (targetPid = null) => {
      const pid = String(targetPid || selectedProductId || 'p14');
      setProductDrafts((prev) => {
        const existing = prev[pid] || createEmptyDraft();
        return {
          ...prev,
          [pid]: {
            ...existing,
            uploadedPhotos: [],
          },
        };
      });
    },
    [selectedProductId]
  );

  const updateCustomization = useCallback(
    (patch, targetPid = null) => {
      const pid = String(targetPid || selectedProductId || 'p14');
      setProductDrafts((prev) => {
        const existing = prev[pid] || createEmptyDraft();
        return {
          ...prev,
          [pid]: {
            ...existing,
            customization: {
              ...DEFAULT_CUSTOMIZATION,
              ...(existing.customization || {}),
              ...(patch || {}),
            },
          },
        };
      });
    },
    [selectedProductId]
  );

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null,
    [addresses, selectedAddressId]
  );

  // Address actions ONLY update address state — strictly independent of cart and checkout items
  const selectAddress = useCallback((id) => {
    setSelectedAddressId(id);
  }, []);

  const addAddress = useCallback((addr) => {
    const next = {
      ...addr,
      id: `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: (addr.label || 'HOME').toUpperCase(),
      country: addr.country || 'India',
    };
    setAddresses((prev) => [next, ...prev]);
    setSelectedAddressId(next.id);
    return next;
  }, []);

  const updateAddress = useCallback((id, patch) => {
    setAddresses((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, ...patch, label: (patch.label ?? a.label ?? 'HOME').toUpperCase() }
          : a
      )
    );
  }, []);

  const deleteAddress = useCallback(
    (id) => {
      const remaining = addresses.filter((a) => a.id !== id);
      setAddresses(remaining);
      if (selectedAddressId === id) {
        setSelectedAddressId(remaining[0]?.id || '');
      }
    },
    [addresses, selectedAddressId]
  );

  const restoreDefaultAddresses = useCallback(() => {
    setAddresses(DEFAULT_ADDRESSES);
    setSelectedAddressId(DEFAULT_ADDRESSES[0].id);
  }, []);

  const updateCustomerInfo = useCallback((patch) => {
    setCustomerInfo((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateCheckoutPrefs = useCallback((patch) => {
    setCheckoutPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const checkoutTotals = useMemo(
    () =>
      computeTotalsForItems(
        cartItems,
        checkoutPrefs.deliveryMethod,
        checkoutPrefs.appliedPoints
      ),
    [cartItems, checkoutPrefs.deliveryMethod, checkoutPrefs.appliedPoints]
  );

  const computeTotals = useCallback(
    (items) =>
      computeTotalsForItems(
        items,
        checkoutPrefs.deliveryMethod,
        checkoutPrefs.appliedPoints
      ),
    [checkoutPrefs.deliveryMethod, checkoutPrefs.appliedPoints]
  );

  const value = useMemo(
    () => ({
      products,
      adminProducts,
      categories,
      selectedProductId,
      selectedProduct,
      selectProduct,
      wishlistIds,
      toggleWishlist,
      cartItems,
      cartCount,
      cartTotalUnits,
      addToCart,
      updateCartItemConfig,
      loadCartItemIntoDraft,
      buyNowItem,
      checkoutSession,
      startBuyNow,
      startCartCheckout,
      clearBuyNow,
      clearCart,
      resolveCheckoutContext,
      updateCartItemQty,
      removeCartItem,
      addPhotosToCartItem,
      removePhotoFromCartItem,
      uploadedPhotos,
      addUploadedPhotos,
      removeUploadedPhoto,
      clearUploadedPhotos,
      customization,
      updateCustomization,
      addresses,
      selectedAddressId,
      selectedAddress,
      selectAddress,
      addAddress,
      updateAddress,
      deleteAddress,
      restoreDefaultAddresses,
      customerInfo,
      updateCustomerInfo,
      checkoutPrefs,
      updateCheckoutPrefs,
      checkoutTotals,
      computeTotals,
      lastOrderSummary,
      setLastOrderSummary,
    }),
    [
      products,
      adminProducts,
      categories,
      selectedProductId,
      selectedProduct,
      selectProduct,
      wishlistIds,
      toggleWishlist,
      cartItems,
      cartCount,
      cartTotalUnits,
      addToCart,
      updateCartItemConfig,
      loadCartItemIntoDraft,
      buyNowItem,
      checkoutSession,
      startBuyNow,
      startCartCheckout,
      clearBuyNow,
      clearCart,
      resolveCheckoutContext,
      updateCartItemQty,
      removeCartItem,
      addPhotosToCartItem,
      removePhotoFromCartItem,
      uploadedPhotos,
      addUploadedPhotos,
      removeUploadedPhoto,
      clearUploadedPhotos,
      customization,
      updateCustomization,
      addresses,
      selectedAddressId,
      selectedAddress,
      selectAddress,
      addAddress,
      updateAddress,
      deleteAddress,
      restoreDefaultAddresses,
      customerInfo,
      updateCustomerInfo,
      checkoutPrefs,
      updateCheckoutPrefs,
      checkoutTotals,
      computeTotals,
      lastOrderSummary,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
