/**
 * Allowlisted safe website actions for the Memories 9 chatbot.
 * The LLM may suggest an action ID, but only validated allowlisted actions
 * can be executed by the application. Arbitrary URLs, JS, or DOM manipulation are forbidden.
 */

export const ALLOWED_ACTIONS = {
  navigate_event_booking: {
    id: 'navigate_event_booking',
    label: 'Open Event Booking',
    requiresAuth: false,
    type: 'external_path',
    target: '/m9/',
  },
  navigate_products: {
    id: 'navigate_products',
    label: 'Browse Photo Keepsakes',
    requiresAuth: false,
    type: 'external_path',
    target: '/products/',
  },
  navigate_dashboard: {
    id: 'navigate_dashboard',
    label: 'Go to Dashboard',
    requiresAuth: true,
    type: 'dashboard_tab',
    target: 'overview',
  },
  navigate_enquiries: {
    id: 'navigate_enquiries',
    label: 'View My Enquiries',
    requiresAuth: true,
    type: 'dashboard_tab',
    target: 'enquiries',
  },
  navigate_bookings: {
    id: 'navigate_bookings',
    label: 'View My Bookings',
    requiresAuth: true,
    type: 'dashboard_tab',
    target: 'bookings',
  },
  navigate_orders: {
    id: 'navigate_orders',
    label: 'View My Orders',
    requiresAuth: true,
    type: 'dashboard_tab',
    target: 'orders',
  },
  navigate_support: {
    id: 'navigate_support',
    label: 'Open Support',
    requiresAuth: true,
    type: 'dashboard_tab',
    target: 'support',
  },
};

/**
 * Execute an allowlisted action safely.
 * Returns { ok: boolean, message: string }.
 */
export function executeAllowedAction(actionId, { isAuthenticated, onNavigateDashboardTab, onNavigatePath }) {
  const action = ALLOWED_ACTIONS[actionId];
  if (!action) {
    return { ok: false, message: 'Requested action is not in the allowlist.' };
  }

  if (action.requiresAuth && !isAuthenticated) {
    return {
      ok: false,
      message: `Please sign in to your Memories 9 account to access ${action.label}.`,
    };
  }

  if (action.type === 'dashboard_tab') {
    if (typeof onNavigateDashboardTab === 'function') {
      onNavigateDashboardTab(action.target);
      return { ok: true, message: `Opened ${action.label}.` };
    }
    window.location.assign(`/?dashboard=${encodeURIComponent(action.target)}`);
    return { ok: true, message: `Navigated to ${action.label}.` };
  }

  if (action.type === 'external_path') {
    if (typeof onNavigatePath === 'function') {
      onNavigatePath(action.target);
      return { ok: true, message: `Opened ${action.label}.` };
    }
    window.location.assign(action.target);
    return { ok: true, message: `Navigated to ${action.label}.` };
  }

  return { ok: false, message: 'Unsupported action type.' };
}
