// Demo data layer. To integrate a REST API, replace getDashboardData with an async fetch
// (e.g. GET /api/admin/dashboard?range=...) returning the same shape.
import { NAMES, BUSINESSES, pick, dateOf, amountOf } from './people.js';

export const RANGE_OPTIONS = ['Today', 'Last 7 Days', 'Last 30 Days', 'This Year', 'Custom Range'];

const RANGES = {
  'Today': { factor: 0.02, scale: 40, labels: ['6am', '9am', '12pm', '3pm', '6pm', '9pm', '12am', '3am'] },
  'Last 7 Days': { factor: 0.2, scale: 260, labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'] },
  'Last 30 Days': { factor: 1, scale: 1000, labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7', 'Wk 8'] },
  'This Year': { factor: 1, scale: 10500, labels: ['Jan', 'Mar', 'May', 'Jun', 'Aug', 'Sep', 'Nov', 'Dec'] },
};
const CURRENT = [42, 55, 48, 66, 61, 78, 72, 90];
const PREVIOUS = [38, 44, 45, 52, 58, 60, 66, 70];

export function getDashboardData(range, customDays = 14) {
  const r = range === 'Custom Range'
    ? { factor: Math.max(0.05, customDays / 30), scale: Math.max(30, customDays * 33), labels: ['D1', 'D4', 'D8', 'D12', 'D16', 'D20', 'D24', 'D28'] }
    : RANGES[range];
  const f = r.factor;
  const revenue = r.labels.map((label, i) => ({ label, current: CURRENT[i] * r.scale, previous: PREVIOUS[i] * r.scale }));
  const currentTotal = revenue.reduce((a, d) => a + d.current, 0);
  const previousTotal = revenue.reduce((a, d) => a + d.previous, 0);

  return {
    kpis: [
      { key: 'newOrders', title: 'New Orders', value: 184 * f, growth: 9.8, accent: 'blue' },
      { key: 'bookings', title: 'Total Bookings', value: 3860 * f, growth: 15.3, accent: 'orange' },
      { key: 'completed', title: 'Completed', value: 342 * Math.max(f, 0.3), growth: 14.2, accent: 'green' },
      { key: 'users', title: 'Total Users', value: 12480, growth: 12.4 },
      { key: 'revenue', title: 'Total Revenue', value: 845600 * f, growth: 18.7, currency: true },
    ],
    revenue, currentTotal, previousTotal,
    growth: ((currentTotal / previousTotal - 1) * 100).toFixed(1),
    bookingStatus: [
      { name: 'Completed', value: 62, color: '#2E9D70' },
      { name: 'Pending', value: 24, color: '#F59E0B' },
      { name: 'Cancelled', value: 14, color: '#EF4444' },
    ],
    userDistribution: [
      { name: 'Active Users', value: 68, color: '#C5A46D' },
      { name: 'Inactive Users', value: 18, color: '#7655B5' },
      { name: 'New Users', value: 14, color: '#3B82F6' },
    ],
    transactions: [0, 1, 2, 3, 4].map((i) => ({
      id: `TXN-${98100 + i}`, customer: pick(NAMES, i), business: pick(BUSINESSES, i, 2), amount: amountOf(i),
      method: ['UPI', 'Card', 'Net Banking', 'Wallet', 'UPI'][i], date: dateOf(i),
      status: ['Success', 'Pending', 'Success', 'Failed', 'Success'][i],
    })),
    activities: [
      { title: 'New user registered', detail: 'Priya Nair', time: '2 min ago', color: '#3B82F6', status: 'New' },
      { title: 'New business registered', detail: 'Bloom Events', time: '18 min ago', color: '#7655B5', status: 'Pending' },
      { title: 'Booking confirmed', detail: 'BK-2403 · Golden Frames Studio', time: '45 min ago', color: '#2E9D70', status: 'Completed' },
      { title: 'Payment received', detail: '₹24,500 via UPI', time: '1 hr ago', color: '#C5A46D', status: 'Success' },
      { title: 'Subscription upgraded', detail: 'Lens & Light to Pro', time: '3 hr ago', color: '#F59E0B', status: 'Active' },
    ],
    topBusinesses: BUSINESSES.slice(0, 5).map((name, i) => ({
      name, bookings: Math.round((420 - i * 55) * f), revenue: (312000 - i * 41000) * f, performance: 96 - i * 7,
    })),
  };
}
