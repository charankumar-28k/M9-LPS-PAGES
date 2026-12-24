/**
 * Canonical Supabase Realtime publication configuration for Memories 9.
 * Matches `supabase_realtime` publication in Migration 08.
 */

export const REALTIME_TABLES = Object.freeze({
  EVENT_ENQUIRIES: 'event_enquiries',
  RM_ASSIGNMENTS: 'rm_assignments',
  QUOTATIONS: 'quotations',
  EVENT_BOOKINGS: 'event_bookings',
  BOOKING_PROGRESS: 'booking_progress',
  PRODUCT_ORDERS: 'product_orders',
  PRODUCT_ORDER_PROGRESS: 'product_order_progress',
  PAYMENT_TRANSACTIONS: 'payment_transactions',
  NOTIFICATIONS: 'notifications',
});

export const REALTIME_DEBOUNCE_MS = 100;
export const REALTIME_MAX_RETRIES = 5;
export const REALTIME_BASE_RETRY_MS = 1000;
