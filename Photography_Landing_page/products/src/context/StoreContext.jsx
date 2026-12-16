import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
const UPLOADED_PHOTOS_KEY = 'm9_product_uploaded_photos_v1';

const DEFAULT_CART_ITEMS = [
  {
    key: 'cart-p14-default',
    id: 'p14',
    cat: 'Photo Frames',
    name: 'Personalized Photo Frame',
    specs: '12 × 16 in • Solid Walnut • Satin Matte',
    engraving: 'The Sharma Family • 2025',
    unitPrice: 1749,
    qty: 1,
    img: './images/thumb-frame.jpg',
  },
  {
    key: 'cart-p10-default',
    id: 'p10',
    cat: 'Photo Calendars',
    name: 'Custom Desk Calendar',
    specs: '5 × 7 in Desk Easel • 300gsm Cotton Card + Oak Base • Textured Matte',
    engraving: '',
    unitPrice: 699,
    qty: 1,
    img: './images/thumb-calendar.jpg',
  },
];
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

const DEFAULT_CUSTOMIZATION = {
  size: '8 × 10 in',
  material: 'Solid Walnut',
  finish: 'Satin Matte',
  template: 'Timeless Editorial',
  engraving: '',
  designerNotes: '',
};

function readStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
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

function readStoredCartCount() {
  try {
    const raw = localStorage.getItem(CART_COUNT_STORAGE_KEY);
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) && n >= 0 ? n : 2;
  } catch {
    return 2;
  }
}

function readFileAsOptimizedDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read file'));
    reader.onload = () => {
      const rawDataUrl = String(reader.result || '');
      // Compress large images (> 350KB) cleanly so multi-photo preview & ZIP sync stay fast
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

const BUY_NOW_STORAGE_KEY = 'm9_product_buy_now_v1';

function readStoredSessionJson(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function buildCheckoutItem(source, qty = 1, customItem = null, customization = {}) {
  const safeQty = Math.max(1, Number(qty) || 1);
  const itemId = source?.id || 'p14';
  const itemSpecs =
    customItem?.specs ||
    [customization?.size, customization?.material, customization?.finish].filter(Boolean).join(' • ');
  const itemEngraving = customItem?.engraving ?? customization?.engraving ?? '';
  const unitPrice = Number(customItem?.unitPrice ?? source?.price) || 1299;

  return {
    key: `item-${itemId}-${Date.now()}`,
    id: itemId,
    cat: source?.cat || 'Photo Keepsakes',
    name: source?.name || 'Personalized Keepsake',
    specs: itemSpecs || source?.desc || '',
    engraving: itemEngraving,
    unitPrice,
    qty: safeQty,
    img: source?.img || './images/thumb-frame.jpg',
  };
}

function computeTotalsForItems(items, deliveryMethod, appliedPointsPref) {
  const subtotal = (items || []).reduce(
    (sum, item) => sum + (Number(item.unitPrice) || 0) * Math.max(1, Number(item.qty) || 1),
    0
  );
  const deliveryCharge = deliveryMethod === 'express' && subtotal > 0 ? 149 : 0;
  const taxes = subtotal > 0 ? Math.round(subtotal * 0.09) : 0;
  const maxPoints = Math.min(450, Math.max(0, subtotal));
  const appliedPoints = Math.min(maxPoints, Math.max(0, Number(appliedPointsPref) || 0));
  const total = Math.max(0, subtotal + deliveryCharge + taxes - appliedPoints);
  return {
    subtotal,
    deliveryCharge,
    taxes,
    availablePoints: 450,
    appliedPoints,
    total,
  };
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
    const timer = window.setInterval(refresh, 6000);
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refreshFromLocal);

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('m9_portal_sync_v1');
      channel.onmessage = () => refresh();
    }

    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refreshFromLocal);
      if (channel) channel.close();
    };
  }, []);

  const [selectedProductId, setSelectedProductId] = useState(readStoredPid);
  const [wishlistIds, setWishlistIds] = useState(readStoredWishlist);
  const [buyNowItem, setBuyNowItem] = useState(() => readStoredSessionJson(BUY_NOW_STORAGE_KEY, null));
  const [cartItems, setCartItems] = useState(() => {
    const stored = readStoredJson(CART_ITEMS_STORAGE_KEY, null);
    return Array.isArray(stored) ? stored : DEFAULT_CART_ITEMS;
  });
  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + Math.max(1, Number(item.qty) || 1), 0),
    [cartItems]
  );
  const setCartCount = useCallback((nextOrUpdater) => {
    setCartItems((prev) => {
      const currentTotal = prev.reduce((s, it) => s + Math.max(1, Number(it.qty) || 1), 0);
      const nextTotal = typeof nextOrUpdater === 'function' ? nextOrUpdater(currentTotal) : Number(nextOrUpdater);
      if (!Number.isFinite(nextTotal) || nextTotal <= 0) return [];
      if (prev.length === 0) return DEFAULT_CART_ITEMS;
      const diff = nextTotal - currentTotal;
      if (diff === 0) return prev;
      return prev.map((it, i) =>
        i === 0 ? { ...it, qty: Math.max(1, (Number(it.qty) || 1) + diff) } : it
      );
    });
  }, []);
  const [uploadedPhotos, setUploadedPhotos] = useState(() => {
    const stored = readStoredJson(UPLOADED_PHOTOS_KEY, []);
    return Array.isArray(stored) ? stored : [];
  });
  const [customization, setCustomization] = useState(() => ({
    ...DEFAULT_CUSTOMIZATION,
    ...(readStoredJson(CUSTOMIZATION_KEY, {}) || {}),
  }));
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
      // Ignore storage errors
    }
  }, [cartItems, cartCount]);

  useEffect(() => {
    try {
      localStorage.setItem(UPLOADED_PHOTOS_KEY, JSON.stringify(uploadedPhotos));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [uploadedPhotos]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOMIZATION_KEY, JSON.stringify(customization));
    } catch {
      // Ignore storage errors
    }
  }, [customization]);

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
    (qty = 1, customItem = null) => {
      const nextItem = buildCheckoutItem(
        customItem || selectedProduct,
        qty,
        customItem,
        customization
      );

      setCartItems((prev) => {
        const existingIdx = prev.findIndex(
          (it) => it.id === nextItem.id && it.specs === nextItem.specs
        );
        if (existingIdx >= 0) {
          return prev.map((it, idx) =>
            idx === existingIdx
              ? { ...it, qty: Math.min(99, (Number(it.qty) || 1) + nextItem.qty) }
              : it
          );
        }
        return [
          {
            ...nextItem,
            key: `cart-${nextItem.id}-${Date.now()}`,
          },
          ...prev,
        ];
      });
    },
    [selectedProduct, customization]
  );

  const startBuyNow = useCallback(
    (qty = 1, customItem = null) => {
      const nextItem = {
        ...buildCheckoutItem(customItem || selectedProduct, qty, customItem, customization),
        key: `buynow-${(customItem || selectedProduct)?.id || 'p14'}-${Date.now()}`,
      };
      setBuyNowItem(nextItem);
      try {
        sessionStorage.setItem(BUY_NOW_STORAGE_KEY, JSON.stringify(nextItem));
      } catch {
        // Ignore storage errors
      }
      return nextItem;
    },
    [selectedProduct, customization]
  );

  const clearBuyNow = useCallback(() => {
    setBuyNowItem(null);
    try {
      sessionStorage.removeItem(BUY_NOW_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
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

  const addUploadedPhotos = useCallback(async (fileList) => {
    const files = Array.from(fileList || []).filter((f) =>
      f.type?.startsWith('image/') || /\.(png|jpe?g|webp|gif|avif|bmp|svg)$/i.test(f.name || '')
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
      setUploadedPhotos((prev) => [...prev, ...processed]);
    }
    return processed;
  }, []);

  const removeUploadedPhoto = useCallback((id) => {
    setUploadedPhotos((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const clearUploadedPhotos = useCallback(() => {
    setUploadedPhotos([]);
  }, []);

  const updateCustomization = useCallback((patch) => {
    setCustomization((prev) => ({ ...prev, ...patch }));
  }, []);

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null,
    [addresses, selectedAddressId]
  );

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
        a.id === id ? { ...a, ...patch, label: (patch.label ?? a.label ?? 'HOME').toUpperCase() } : a
      )
    );
  }, []);

  const deleteAddress = useCallback(
    (id) => {
      setAddresses((prev) => {
        const remaining = prev.filter((a) => a.id !== id);
        if (selectedAddressId === id) {
          setSelectedAddressId(remaining[0]?.id || '');
        }
        return remaining;
      });
    },
    [selectedAddressId]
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
      setCartCount,
      addToCart,
      buyNowItem,
      startBuyNow,
      clearBuyNow,
      updateCartItemQty,
      removeCartItem,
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
      setCartCount,
      addToCart,
      buyNowItem,
      startBuyNow,
      clearBuyNow,
      updateCartItemQty,
      removeCartItem,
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
