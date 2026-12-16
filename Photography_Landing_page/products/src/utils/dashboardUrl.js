const AUTH_STORAGE_KEY = 'm9_customer_session';

export function getUserDashboardUrl(tab = 'overview') {
  const safeTab = encodeURIComponent(tab || 'overview');
  return `/?dashboard=${safeTab}`;
}

export function isCustomerAuthenticated() {
  try {
    const raw =
      localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed?.email && parsed?.authenticated === true);
  } catch {
    return false;
  }
}

export function getLoginRedirectUrl(returnPath = '/products/') {
  const safePath = returnPath && returnPath.startsWith('/') ? returnPath : '/products/';
  return `/?auth=login&returnTo=${encodeURIComponent(safePath)}`;
}

export function redirectToLogin(hashRoute) {
  const target = hashRoute
    ? `/products/#${hashRoute.startsWith('/') ? hashRoute : `/${hashRoute}`}`
    : `${window.location.pathname}${window.location.search}${window.location.hash}`;
  window.location.assign(getLoginRedirectUrl(target));
}
