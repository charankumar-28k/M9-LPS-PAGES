/**
 * Utilities for Customer Directory segmentation, confirmed revenue calculation,
 * and INR currency formatting.
 */

export function parseInrAmount(value) {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const digits = String(value).replace(/[^\d.]/g, '');
  const parsed = Number(digits);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function formatInr(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function normalizePhone(phone) {
  return String(phone || '').replace(/\D/g, '');
}

export function getCustomerConfirmedBookings(customer, bookings) {
  return bookings.filter((b) => {
    if (!['Confirmed', 'In Progress', 'Completed'].includes(b.status)) return false;
    if (customer.enquiryId) return b.enquiryId === customer.enquiryId;
    return (
      b.customerId === customer.id ||
      (b.customer || '').toLowerCase() === (customer.name || '').toLowerCase()
    );
  });
}

export function getCustomerEnquiries(customer, enquiries) {
  return enquiries.filter((e) => {
    if (customer.enquiryId) return e.id === customer.enquiryId;
    return (
      e.customerId === customer.id ||
      (e.customer || '').toLowerCase() === (customer.name || '').toLowerCase()
    );
  });
}

export function getCustomerQuotations(customer, quotations, customerEnquiries) {
  const enqIds = new Set(customerEnquiries.map((e) => e.id));
  return quotations.filter(
    (q) =>
      enqIds.has(q.enquiryId) ||
      (q.customer || '').toLowerCase() === (customer.name || '').toLowerCase()
  );
}

export function getCustomerValue(customer, bookings) {
  const confirmed = getCustomerConfirmedBookings(customer, bookings);
  return confirmed.reduce(
    (sum, b) => sum + parseInrAmount(b.bookingAmount || b.advancePaid),
    0
  );
}

/**
 * Derives customer segment from actual enquiry, quotation, and booking records:
 * - Returning Customers: >= 2 confirmed bookings
 * - Booked Customers: 1 confirmed booking
 * - Proposal Sent: 0 confirmed bookings & active sent quotation
 * - New Leads: 0 confirmed bookings & has New enquiry
 * - Active Customers: 0 confirmed bookings & has active enquiry
 * - Inactive Customers: no active engagement
 */
export function deriveCustomerSegment(customer, enquiries, bookings, quotations) {
  const confirmed = getCustomerConfirmedBookings(customer, bookings);
  if (confirmed.length >= 2) return 'Returning Customers';
  if (confirmed.length === 1) return 'Booked Customers';

  const custEnqs = getCustomerEnquiries(customer, enquiries);
  const custQuotes = getCustomerQuotations(customer, quotations, custEnqs);
  const hasSentQuote = custQuotes.some((q) => q.status === 'Sent');
  if (hasSentQuote) return 'Proposal Sent';

  const hasNewEnq = custEnqs.some((e) => e.status === 'New');
  if (hasNewEnq) return 'New Leads';

  const hasActiveEnq = custEnqs.some(
    (e) => e.status !== 'Lost' && e.status !== 'On Hold'
  );
  if (hasActiveEnq || customer.stage === 'Active Customer') return 'Active Customers';

  return 'Inactive Customers';
}

export function getCustomerLastInteraction(customer, communications, customerEnquiries) {
  const enqIds = new Set(customerEnquiries.map((e) => e.id));
  const matches = communications.filter(
    (c) =>
      c.enquiryId === customer.id ||
      enqIds.has(c.enquiryId) ||
      (c.customer || '').toLowerCase() === (customer.name || '').toLowerCase()
  );
  if (matches.length === 0) return 'No interactions yet';
  return matches[0].timestamp || 'Recent';
}
