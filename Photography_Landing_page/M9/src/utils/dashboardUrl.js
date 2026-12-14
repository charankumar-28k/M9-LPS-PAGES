export function getUserDashboardUrl(tab = 'overview') {
  const safeTab = encodeURIComponent(tab || 'overview');
  if (typeof window !== 'undefined') {
    const { hostname, port, protocol } = window.location;
    if ((hostname === 'localhost' || hostname === '127.0.0.1') && port && port !== '5175') {
      return `${protocol}//${hostname}:5175/?dashboard=${safeTab}`;
    }
  }
  return `/?dashboard=${safeTab}`;
}
