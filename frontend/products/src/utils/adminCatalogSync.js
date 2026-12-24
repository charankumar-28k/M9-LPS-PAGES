import { PRODUCTS, PRODUCT_CATEGORIES } from '../data/products';

const STOREFRONT_ADMIN_PRODUCTS_CACHE_KEY = 'm9_storefront_admin_products_v1';
const ADMIN_LOCAL_PRODUCTS_KEY = 'm9_products_tab';

const CATEGORY_ALIASES = {
  frame: 'Frames',
  frames: 'Frames',
  'photo frame': 'Frames',
  'photo frames': 'Frames',
  album: 'Albums',
  albums: 'Albums',
  'photo album': 'Albums',
  'photo albums': 'Albums',
  calendar: 'Calendars',
  calendars: 'Calendars',
  'photo calendar': 'Calendars',
  'photo calendars': 'Calendars',
  polaroid: 'Polaroids',
  polaroids: 'Polaroids',
  combo: 'Combos',
  combos: 'Combos',
  addon: 'Add-ons',
  addons: 'Add-ons',
  'add-on': 'Add-ons',
  'add-ons': 'Add-ons',
};

const FALLBACK_IMAGE_BY_CATEGORY = {
  Frames: './images/product-03-12-x-18-wooden-photo-frame.jpg',
  Albums: './images/product-12-80-photos-album.jpg',
  Calendars: './images/product-10-6-page-calendar.jpg',
  Polaroids: './images/product-01-10-polaroid-photos.jpg',
  Combos: './images/product-18-family-mini-combo.jpg',
  'Add-ons': './images/product-20-journey-book.jpg',
};

export function normalizeAdminCategory(raw) {
  const cleaned = String(raw || '').trim();
  if (!cleaned) return 'Frames';
  const alias = CATEGORY_ALIASES[cleaned.toLowerCase()];
  if (alias) return alias;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function isUntouchedAdminSeedRow(row) {
  const id = String(row?.id || '');
  return /^products-\d+$/.test(id) && !String(row?.image || row?.img || '').trim();
}

export function mapAdminRowsToProducts(rows) {
  if (!Array.isArray(rows)) return [];
  const mapped = [];

  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    const status = String(row.Status || 'Available').trim().toLowerCase();
    if (status === 'unavailable' || status === 'inactive') continue;
    if (isUntouchedAdminSeedRow(row)) continue;

    const name = String(row.Product || row.name || '').trim();
    if (!name) continue;

    const cat = normalizeAdminCategory(row.Category || row.cat);
    const numericPrice = Number(String(row.Price ?? row.price ?? '').replace(/[^0-9.]/g, ''));
    const price = Number.isFinite(numericPrice) && numericPrice > 0 ? numericPrice : null;
    const rawImages = Array.isArray(row.images)
      ? row.images.map((src) => String(src || '').trim()).filter(Boolean)
      : [];
    const fallbackImg = FALLBACK_IMAGE_BY_CATEGORY[cat] || './images/product-03-12-x-18-wooden-photo-frame.jpg';
    const img = String(row.image || row.img || rawImages[0] || '').trim() || fallbackImg;
    const images = rawImages.length > 0 ? (rawImages.includes(img) ? rawImages : [img, ...rawImages]) : [img];
    const desc = String(row.description || row.desc || `${name} — Handcrafted Memories 9 keepsake`).trim();

    mapped.push({
      id: String(row.id || `admin-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`),
      name,
      cat,
      price,
      img,
      images,
      desc,
      isAdminProduct: true,
    });
  }

  return mapped;
}

export function readCachedAdminProducts() {
  try {
    const localTabRaw = localStorage.getItem(ADMIN_LOCAL_PRODUCTS_KEY);
    if (localTabRaw) {
      const parsedLocal = JSON.parse(localTabRaw);
      if (Array.isArray(parsedLocal)) {
        return mapAdminRowsToProducts(parsedLocal);
      }
    }
    const cachedRaw = localStorage.getItem(STOREFRONT_ADMIN_PRODUCTS_CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export function writeCachedAdminProducts(items) {
  try {
    localStorage.setItem(STOREFRONT_ADMIN_PRODUCTS_CACHE_KEY, JSON.stringify(items || []));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchSyncedAdminProducts() {
  const endpoints = ['/api/products'];
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    endpoints.push('http://localhost:4101/api/products');
  }

  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, { cache: 'no-store', headers: { accept: 'application/json' } });
      if (!res.ok) continue;
      const data = await res.json();
      const rows = data?.products;
      if (Array.isArray(rows) && rows.length > 0) {
        const mapped = rows.map((p) => {
          const catName = normalizeAdminCategory(p.category?.name || p.category_name || 'Frames');
          const img = String(p.image_url || '').trim() || FALLBACK_IMAGE_BY_CATEGORY[catName] || './images/product-03-12-x-18-wooden-photo-frame.jpg';
          return {
            id: String(p.id),
            sku: p.sku || null,
            name: p.name,
            cat: catName,
            price: p.base_price !== null && p.base_price !== undefined ? Number(p.base_price) : null,
            img,
            images: [img],
            desc: p.description || `${p.name} — Handcrafted Memories 9 keepsake`,
            occasionTags: Array.isArray(p.occasion_tags) ? p.occasion_tags : [],
            isCustomizable: p.is_customizable !== false,
            isAdminProduct: false,
            fromSupabase: true,
          };
        });
        writeCachedAdminProducts(mapped);
        return mapped;
      }
    } catch {
      // Try next endpoint
    }
  }

  return null;
}

export function mergeStorefrontProducts(adminProducts) {
  if (Array.isArray(adminProducts) && adminProducts.some((p) => p?.fromSupabase)) {
    return adminProducts;
  }
  const seenIds = new Set();
  const merged = [];
  for (const item of adminProducts || []) {
    if (!item?.id || seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    merged.push(item);
  }
  for (const base of PRODUCTS) {
    if (!base?.id || seenIds.has(base.id)) continue;
    seenIds.add(base.id);
    merged.push(base);
  }
  return merged;
}

export function buildStorefrontCategories(products) {
  const cats = [...PRODUCT_CATEGORIES];
  const seen = new Set(cats.map((c) => c.toLowerCase()));
  for (const p of products || []) {
    const c = String(p?.cat || '').trim();
    if (c && !seen.has(c.toLowerCase())) {
      seen.add(c.toLowerCase());
      cats.push(c);
    }
  }
  return cats;
}
