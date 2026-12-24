/**
 * Verified website navigation registry for the Memories 9 business chatbot.
 * Every route and dashboard target maps strictly to existing application routes.
 */

export const ALLOWED_ACTIONS = {
  explore_services: {
    id: 'explore_services',
    label: 'Explore Photography Services',
    requiresAuth: false,
    type: 'external_path',
    target: '/m9/#/#events',
  },
  view_packages: {
    id: 'view_packages',
    label: 'View Event Packages',
    requiresAuth: false,
    type: 'external_path',
    target: '/m9/#/deliverables-and-packages',
  },
  browse_products: {
    id: 'browse_products',
    label: 'Browse Products',
    requiresAuth: false,
    type: 'external_path',
    target: '/products/#/shop',
  },
  booking_assistance: {
    id: 'booking_assistance',
    label: 'Booking Assistance',
    requiresAuth: false,
    type: 'external_path',
    target: '/m9/',
  },
  contact_memories9: {
    id: 'contact_memories9',
    label: 'Contact Memories 9',
    requiresAuth: false,
    type: 'external_path',
    target: '/products/#/contact',
  },
  browse_collections: {
    id: 'browse_collections',
    label: 'View Product Collections',
    requiresAuth: false,
    type: 'external_path',
    target: '/products/#/collections',
  },
  view_policies: {
    id: 'view_policies',
    label: 'Shipping & Policies',
    requiresAuth: false,
    type: 'external_path',
    target: '/products/#/policies',
  },
  about_memories9: {
    id: 'about_memories9',
    label: 'About Memories 9',
    requiresAuth: false,
    type: 'external_path',
    target: '/products/#/about',
  },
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

export const ALLOWED_ACTION_IDS = Object.keys(ALLOWED_ACTIONS);

export const UNRELATED_SUGGESTION_ACTION_IDS = [
  'explore_services',
  'view_packages',
  'browse_products',
  'booking_assistance',
  'contact_memories9',
];

export const UNRELATED_SUGGESTION_ACTIONS = UNRELATED_SUGGESTION_ACTION_IDS.map(
  (id) => ALLOWED_ACTIONS[id]
);

export function filterAllowedActions(actionIds = [], { maxActions = 5 } = {}) {
  if (!Array.isArray(actionIds)) return [];
  const seen = new Set();
  const result = [];
  for (const id of actionIds) {
    if (typeof id === 'string' && ALLOWED_ACTIONS[id] && !seen.has(id)) {
      seen.add(id);
      result.push(ALLOWED_ACTIONS[id]);
      if (result.length >= maxActions) break;
    }
  }
  return result;
}

export function executeAllowedAction(
  actionId,
  { isAuthenticated, onNavigateDashboardTab, onNavigatePath }
) {
  const action = ALLOWED_ACTIONS[actionId];
  if (!action) {
    return { ok: false, message: 'Requested route is not in the verified website registry.' };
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
    if (typeof window !== 'undefined') {
      window.location.assign(`/?dashboard=${encodeURIComponent(action.target)}`);
    }
    return { ok: true, message: `Navigated to ${action.label}.` };
  }

  if (action.type === 'external_path') {
    if (typeof window !== 'undefined') {
      const currentPath = window.location.pathname || '/';
      if (currentPath.startsWith('/m9') && action.target.startsWith('/m9/#')) {
        window.location.hash = action.target.slice('/m9/'.length);
        return { ok: true, message: `Navigated to ${action.label}.` };
      }
      if (currentPath.startsWith('/products') && action.target.startsWith('/products/#')) {
        window.location.hash = action.target.slice('/products/'.length);
        return { ok: true, message: `Navigated to ${action.label}.` };
      }
    }
    if (typeof onNavigatePath === 'function') {
      onNavigatePath(action.target);
      return { ok: true, message: `Opened ${action.label}.` };
    }
    if (typeof window !== 'undefined') {
      window.location.assign(action.target);
    }
    return { ok: true, message: `Navigated to ${action.label}.` };
  }

  return { ok: false, message: 'Unsupported action type.' };
}
