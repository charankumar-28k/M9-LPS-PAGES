// Config + demo rows for every admin module. Each module drives the generic ModulePage.
import { NAMES, BUSINESSES, CITIES, pick, dateOf, amountOf } from './people.js';

const inr = (n) => '₹' + n.toLocaleString('en-IN');

const defs = {
  users: {
    title: 'User Management', add: 'Add User',
    columns: ['Name', 'Email', 'Role', 'Joined', 'Status'],
    gen: (i) => [NAMES[i % 12], NAMES[i % 12].split(' ')[0].toLowerCase() + '@mail.in', ['User', 'Admin', 'Developer', 'Project Manager'][i % 4], dateOf(i), ['Active', 'Active', 'Inactive'][i % 3]],
  },
  roles: {
    title: 'Role & Permissions', add: 'Create Role',
    columns: ['Role', 'Users', 'Permissions', 'Access Level', 'Status'],
    gen: (i) => [['Admin', 'Project Manager', 'Developer', 'User', 'Support', 'Finance'][i % 6] + (i > 5 ? ' ' + (i - 4) : ''), 8 + i * 3, 'Read, Write' + (i % 2 ? ', Delete' : ''), ['Full', 'Limited', 'Read only'][i % 3], 'Active'],
  },
  businesses: {
    title: 'Business Management', add: 'Add Business',
    columns: ['Business', 'Owner', 'City', 'Verification Status', 'Status'],
    gen: (i) => [pick(BUSINESSES, i) + (i > 7 ? ' ' + i : ''), pick(NAMES, i, 1), pick(CITIES, i), ['Verified', 'Pending', 'Rejected', 'Verified'][i % 4], ['Active', 'Active', 'Inactive'][i % 3]],
  },
  products: {
    title: 'Products', add: 'Add Product', storageKey: 'm9_products_tab',
    columns: ['Product', 'Category', 'Price', 'Status'],
    gen: (i) => [['Wedding Album', 'Photo Frame Set', 'Invitation Box', 'Return Gift Hamper', 'LED Backdrop', 'Floral Arch'][i % 6] + ' ' + (i + 1), ['Prints', 'Decor', 'Gifts', 'Stationery'][i % 4], amountOf(i), ['Available', 'Available', 'Unavailable'][i % 3]],
  },
  services: {
    title: 'Services', add: 'Add Service', storageKey: 'm9_services_tab',
    columns: ['Service', 'Category', 'Price', 'Status'],
    gen: (i) => [['Wedding Photography', 'Bridal Makeup', 'Stage Decor', 'Catering Package', 'Video Shoot', 'Hall Rental'][i % 6] + ' ' + (i + 1), ['Photography', 'Beauty', 'Decor', 'Food'][i % 4], amountOf(i), ['Available', 'Available', 'Unavailable'][i % 3]],
  },
  bookings: {
    title: 'Bookings Management', add: 'New Booking',
    columns: ['Booking ID', 'Customer', 'Business', 'Date', 'Payment Status', 'Status'],
    gen: (i) => ['BK-' + (2400 + i), pick(NAMES, i), pick(BUSINESSES, i, 2), dateOf(i), ['Paid', 'Pending', 'Paid', 'Failed'][i % 4], ['Completed', 'Pending', 'Cancelled', 'Completed'][i % 4]],
  },
  payments: {
    title: 'Payments & Transactions', add: 'Record Payment',
    columns: ['Transaction ID', 'Customer', 'Method', 'Amount', 'Date', 'Status'],
    gen: (i) => ['TXN-' + (98100 + i), pick(NAMES, i), ['UPI', 'Card', 'Net Banking', 'Wallet'][i % 4], amountOf(i), dateOf(i), ['Success', 'Pending', 'Success', 'Failed'][i % 4]],
  },
  analytics: {
    title: 'Analytics & Reports', add: 'New Report', download: true,
    columns: ['Report', 'Period', 'Generated', 'Format', 'Status'],
    gen: (i) => [['Revenue Report', 'User Growth', 'Business Performance', 'Booking Analytics', 'Payment Analytics'][i % 5], ['Monthly', 'Weekly', 'Quarterly'][i % 3], dateOf(i), ['PDF', 'CSV', 'XLSX'][i % 3], 'Completed'],
  },
  support: {
    title: 'Support & Complaints', add: 'New Ticket',
    columns: ['Ticket', 'Subject', 'Priority', 'Assigned To', 'Status'],
    gen: (i) => ['TCK-' + (1030 + i), ['Payment not reflected', 'Booking cancelled', 'Login issue', 'Refund request'][i % 4], ['High', 'Medium', 'Low'][i % 3], pick(NAMES, i, 2), ['Open', 'In Progress', 'Resolved'][i % 3]],
  },
  notifications: {
    title: 'Notifications', add: 'Send Notification',
    columns: ['Title', 'Audience', 'Sent On', 'Status'],
    gen: (i) => [['Platform maintenance', 'New plans live', 'Festive offers', 'Policy update'][i % 4], ['All Users', 'Businesses', 'Admins'][i % 3], dateOf(i), ['Read', 'Unread'][i % 2]],
  },
  logs: {
    title: 'Activity Logs', add: null, readOnly: true,
    columns: ['Timestamp', 'Actor', 'Action', 'Module', 'Status'],
    gen: (i) => [`${dateOf(i)}, ${9 + (i % 9)}:${String((i * 7) % 60).padStart(2, '0')}`, pick(NAMES, i), ['Logged in', 'Updated record', 'Approved business', 'Deleted user'][i % 4], ['Auth', 'Users', 'Businesses', 'Users'][i % 4], 'Success'],
  },
};

export const MODULES = Object.fromEntries(
  Object.entries(defs).map(([key, d]) => [
    key,
    {
      ...d,
      rows: Array.from({ length: 14 }, (_, i) => ({
        id: `${key}-${i}`,
        ...Object.fromEntries(d.columns.map((c, j) => [c, d.gen(i)[j]])),
      })),
    },
  ])
);

// Status flip used by the "Toggle" action in tables.
export const STATUS_FLIP = {
  Active: 'Inactive', Inactive: 'Active', Pending: 'Completed', Completed: 'Pending', Open: 'Resolved', Resolved: 'Open',
  Unread: 'Read', Read: 'Unread', Available: 'Unavailable', Unavailable: 'Available', Verified: 'Rejected', Rejected: 'Verified',
  Success: 'Failed', Failed: 'Success', Paid: 'Pending', Approved: 'Pending', 'In Progress': 'Resolved', Expired: 'Active', Cancelled: 'Pending',
};
