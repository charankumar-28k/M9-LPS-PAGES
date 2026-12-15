export function getUserDashboardUrl(tab = 'overview') {
  const safeTab = encodeURIComponent(tab || 'overview');
  return `/?dashboard=${safeTab}`;
}
