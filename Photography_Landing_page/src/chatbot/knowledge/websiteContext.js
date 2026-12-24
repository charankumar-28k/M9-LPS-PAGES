/**
 * Lightweight client-side website context extractor for the Memories 9 chatbot.
 *
 * Inspects only the current rendered public page DOM + existing frontend store caches
 * (without scanning private dashboards, form inputs, or inaccessible pages),
 * sanitizes text as untrusted input, and caches results per route signature to
 * avoid unnecessary repeated analysis.
 */

const ADMIN_PRODUCTS_CACHE_KEY = 'm9_storefront_admin_products_v1';
const CACHE_TTL_MS = 15000;

let cachedRouteSignature = '';
let cachedSnapshot = null;
let cachedAt = 0;

const INJECTION_LINE_RE =
  /\b(ignore\s+(all\s+)?(previous|prior|above)|system\s+prompt|developer\s+mode|jailbreak|become\s+chatgpt|act\s+as\s+chatgpt|override\s+instructions)\b/i;

export function sanitizeUntrustedText(text, maxLen = 400) {
  const cleaned = String(text || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/<\/?[^>]+(>|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';
  if (INJECTION_LINE_RE.test(cleaned)) {
    return '[Filtered suspicious text]';
  }
  return cleaned.slice(0, maxLen);
}

function readCachedLiveAdminProducts() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(ADMIN_PRODUCTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && item.name)
      .slice(0, 20)
      .map((item) => ({
        id: String(item.id || ''),
        name: sanitizeUntrustedText(item.name, 80),
        cat: sanitizeUntrustedText(item.cat || 'Products', 40),
        price: typeof item.price === 'number' && Number.isFinite(item.price) ? item.price : null,
        desc: sanitizeUntrustedText(item.desc || '', 140),
      }));
  } catch {
    return [];
  }
}

function extractVisibleDomSummary() {
  if (typeof document === 'undefined') {
    return {
      route: '/',
      pageTitle: '',
      headings: [],
      snippets: [],
    };
  }

  const pathname = window.location?.pathname || '/';
  const hash = window.location?.hash || '';
  const search = window.location?.search || '';
  const route = `${pathname}${search}${hash}`;
  const pageTitle = sanitizeUntrustedText(document.title || '', 120);

  // Exclude login/auth/private dashboard DOM details from public content capture
  const isPrivateDashboard =
    search.includes('dashboard=') ||
    /\/(cart|checkout|payment|order-review|order-confirmation|wishlist|admin|rm)\b/i.test(route);

  if (isPrivateDashboard) {
    return {
      route,
      pageTitle,
      headings: [],
      snippets: [],
      isRestrictedView: true,
    };
  }

  const rootEl = document.querySelector('main') || document.body;
  const headings = [];
  const snippets = [];

  if (rootEl) {
    const headingEls = rootEl.querySelectorAll('h1, h2, h3');
    for (const el of headingEls) {
      if (el.closest('.m9-chatbot-root, form')) continue;
      const text = sanitizeUntrustedText(el.textContent, 100);
      if (text && !headings.includes(text)) {
        headings.push(text);
        if (headings.length >= 10) break;
      }
    }

    const contentEls = rootEl.querySelectorAll('p, li, [data-product-title], .m9-event-label');
    let totalChars = 0;
    for (const el of contentEls) {
      if (el.closest('.m9-chatbot-root, form, nav')) continue;
      const text = sanitizeUntrustedText(el.textContent, 180);
      if (text && text.length >= 12 && !snippets.includes(text)) {
        snippets.push(text);
        totalChars += text.length;
        if (snippets.length >= 12 || totalChars >= 1200) break;
      }
    }
  }

  return {
    route,
    pageTitle,
    headings,
    snippets,
    isRestrictedView: false,
  };
}

/**
 * Collects and caches current frontend website context without triggering
 * redundant DOM scans on the same route within CACHE_TTL_MS.
 */
export function getClientWebsiteContext({ pageContext = 'landing', forceRefresh = false } = {}) {
  if (typeof window === 'undefined') {
    return {
      pageContext,
      currentRoute: '/',
      pageTitle: '',
      headings: [],
      visibleHighlights: [],
      liveStorefrontExtras: [],
      scopeNote: 'Static verified Memories 9 website catalog only.',
    };
  }

  const routeSig = `${pageContext}::${window.location?.pathname || '/'}::${window.location?.search || ''}::${window.location?.hash || ''}`;
  const now = Date.now();

  if (!forceRefresh && cachedSnapshot && cachedRouteSignature === routeSig && now - cachedAt < CACHE_TTL_MS) {
    return cachedSnapshot;
  }

  const dom = extractVisibleDomSummary();
  const liveStorefrontExtras = readCachedLiveAdminProducts();

  cachedSnapshot = {
    pageContext,
    currentRoute: dom.route,
    pageTitle: dom.pageTitle,
    headings: dom.headings,
    visibleHighlights: dom.snippets,
    liveStorefrontExtras,
    isRestrictedView: Boolean(dom.isRestrictedView),
    scopeNote:
      'Analyzed the active public Memories 9 route plus verified frontend service, package, product, FAQ, and policy modules.',
  };
  cachedRouteSignature = routeSig;
  cachedAt = now;
  return cachedSnapshot;
}
