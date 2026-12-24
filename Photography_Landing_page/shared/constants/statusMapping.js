/**
 * Canonical Memories 9 workflow stages & status mappings
 * Aligned 1:1 with PostgreSQL `workflow_stages` and CHECK constraints.
 */

export const EVENT_BOOKING_STAGES = [
  { index: 1, key: 'bookingConfirmed', label: 'Booking Confirmed' },
  { index: 2, key: 'advancePaid', label: 'Advance Payment Verified' },
  { index: 3, key: 'locationChecked', label: 'Pre-Event Location Check Completed' },
  { index: 4, key: 'teamArrived', label: 'Photography Team Arrived' },
  { index: 5, key: 'photoEditing', label: 'Photo Editing in Progress' },
  { index: 6, key: 'albumWork', label: 'Album Work in Progress' },
  { index: 7, key: 'readyToDeliver', label: 'Ready for Delivery' },
  { index: 8, key: 'delivered', label: 'Delivered' },
];

export const PRODUCT_ORDER_STAGES = [
  { index: 0, key: 'orderPlaced', label: 'Order placed' },
  { index: 1, key: 'paymentConfirmed', label: 'Payment confirmed' },
  { index: 2, key: 'processing', label: 'Processing' },
  { index: 3, key: 'personalisation', label: 'Personalisation' },
  { index: 4, key: 'production', label: 'Production' },
  { index: 5, key: 'qualityCheck', label: 'Quality check' },
  { index: 6, key: 'packed', label: 'Packed' },
  { index: 7, key: 'shipped', label: 'Shipped' },
  { index: 8, key: 'outForDelivery', label: 'Out for delivery' },
  { index: 9, key: 'delivered', label: 'Delivered' },
];

export const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Follow-up Required',
  'Quotation Sent',
  'Negotiation',
  'Confirmed',
  'Cancelled',
];

export const QUOTATION_STATUSES = ['Draft', 'Sent', 'Viewed', 'Approved', 'Rejected', 'Expired'];
export const PAYMENT_STATUSES = ['Pending', 'Authorized', 'Paid', 'Failed', 'Refunded'];
