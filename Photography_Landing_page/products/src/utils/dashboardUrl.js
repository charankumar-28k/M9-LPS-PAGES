const AUTH_STORAGE_KEY = 'm9_customer_session';

export function getUserDashboardUrl(tab = 'overview') {
  const safeTab = encodeURIComponent(tab || 'overview');
  return `/?dashboard=${safeTab}`;
}

export function getCustomerSession() {
  try {
    const raw =
      localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.email && parsed?.authenticated === true) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function isCustomerAuthenticated() {
  return Boolean(getCustomerSession());
}

export function getCustomerEmail() {
  return getCustomerSession()?.email || '';
}

export function signOutCustomer() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getLoginRedirectUrl(returnPath = '/products/') {
  const safePath = returnPath && returnPath.startsWith('/') ? returnPath : '/products/';
  return `/?auth=login&returnTo=${encodeURIComponent(safePath)}`;
}

export function getRegisterRedirectUrl(returnPath = '/products/') {
  const safePath = returnPath && returnPath.startsWith('/') ? returnPath : '/products/';
  return `/?auth=signup&returnTo=${encodeURIComponent(safePath)}`;
}

export function redirectToLogin(hashRoute) {
  const target = hashRoute
    ? `/products/#${hashRoute.startsWith('/') ? hashRoute : `/${hashRoute}`}`
    : `${window.location.pathname}${window.location.search}${window.location.hash}`;
  window.location.assign(getLoginRedirectUrl(target));
}
