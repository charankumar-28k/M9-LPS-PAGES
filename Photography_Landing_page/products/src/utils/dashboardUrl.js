import { supabase } from '../lib/supabaseClient';

const AUTH_STORAGE_KEY = 'm9_customer_session';
const SUPABASE_AUTH_KEY = 'm9-customer-auth';
const AUTH_SYNC_CHANNEL = 'm9_auth_sync_v1';
const AUTH_LOCAL_EVENT = 'm9-customer-auth-changed';

function broadcastAuthChange(type) {
  try {
    window.dispatchEvent(new CustomEvent(AUTH_LOCAL_EVENT, { detail: { type } }));
  } catch {
    // Ignore custom event errors
  }
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(AUTH_SYNC_CHANNEL);
      ch.postMessage({ type, at: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel errors
  }
}

export function getHomeLandingUrl() {
  return '/?home=1';
}

export function getUserDashboardUrl(tab = 'overview') {
  const safeTab = encodeURIComponent(tab || 'overview');
  return `/?dashboard=${safeTab}`;
}

export function getCustomerSession() {
  try {
    const sbRaw = localStorage.getItem(SUPABASE_AUTH_KEY);
    if (!sbRaw) return null;
    const sbParsed = JSON.parse(sbRaw);
    const sbUser = sbParsed?.user || sbParsed?.currentSession?.user;
    if (!sbUser?.email || !sbParsed?.access_token) return null;
    return { email: sbUser.email, userId: sbUser.id, authenticated: true };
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

export async function signOutCustomer() {
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore signOut errors
    }
  }
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  broadcastAuthChange('logout');
}

export function subscribeAuthChanges(onChange) {
  const handle = () => onChange();
  const onStorage = (e) => {
    if (!e.key || e.key === AUTH_STORAGE_KEY || e.key === SUPABASE_AUTH_KEY) handle();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener('focus', handle);
  window.addEventListener('pageshow', handle);
  window.addEventListener(AUTH_LOCAL_EVENT, handle);

  const authSub = supabase?.auth.onAuthStateChange(() => handle());

  let channel = null;
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(AUTH_SYNC_CHANNEL);
    channel.onmessage = handle;
  }

  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('focus', handle);
    window.removeEventListener('pageshow', handle);
    window.removeEventListener(AUTH_LOCAL_EVENT, handle);
    authSub?.data?.subscription?.unsubscribe();
    if (channel) channel.close();
  };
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
