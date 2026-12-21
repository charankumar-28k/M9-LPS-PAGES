import { NAMES, CITIES, pick, dateOf } from './people.js';

export const RM_LIST = [
  { id: 'rm-1', name: 'Rohan Kulkarni', region: 'Chennai & South', phone: '+91 98401 11223', email: 'rohan.rm@memories9.com' },
  { id: 'rm-2', name: 'Sneha Nair', region: 'Bengaluru & Kochi', phone: '+91 98450 22334', email: 'sneha.rm@memories9.com' },
  { id: 'rm-3', name: 'Vikram Joshi', region: 'Coimbatore & Madurai', phone: '+91 98422 33445', email: 'vikram.rm@memories9.com' },
  { id: 'rm-4', name: 'Ananya Rao', region: 'Trichy & Puducherry', phone: '+91 98431 44556', email: 'ananya.rm@memories9.com' },
];

const EVENT_TYPES = [
  'Wedding Photography',
  'Pre-Wedding Shoot',
  'Engagement Ceremony',
  'Reception Coverage',
  'Maternity & Newborn',
  'Corporate Event Coverage',
];
const BUDGETS = ['₹1,50,000', '₹2,80,000', '₹4,50,000', '₹95,000', '₹6,00,000', '₹1,20,000'];
const ADVANCE_AMOUNTS = ['₹50,000', '₹1,00,000', '₹1,50,000', '₹35,000', '₹2,00,000', '₹40,000'];
const BALANCE_AMOUNTS = ['₹1,00,000', '₹1,80,000', '₹3,00,000', '₹60,000', '₹4,00,000', '₹80,000'];
const VENUES = ['Grand Palace Convention', 'Bayview Lawn & Resort', 'Taj Coromandel Hall', 'Lotus Courtyard', 'Emerald Banquet', 'Skyline Terrace'];
const SOURCES = ['Website', 'Instagram', 'Referral', 'Walk-in'];
const NOTES = [
  'Looking for 2-day candid wedding photography, cinematic highlight film, and heirloom flush-mount album.',
  'Prefers editorial pre-wedding shoot with drone aerial coverage and fine-art print box.',
  'Needs engagement ceremony coverage with lead photographer, same-day reel, and online digital gallery.',
  'Requires full wedding + reception cinematography, 2 candid photographers, and edited photo gallery.',
];
const PACKAGE_TYPES = [
  'Signature Wedding Package',
  'Pre-Wedding Editorial Package',
  'Candid & Cinema Package',
];
const SERVICE_PRESETS = [
  ['Candid Photography', 'Cinematic Video', 'Flush-Mount Album'],
  ['Lead Photographer', 'Drone Coverage', 'Fine-Art Print Box'],
  ['Candid Photography', 'Same-Day Reel', 'Edited Digital Gallery'],
];

export const DEFAULT_CHECKLIST = [
  { id: 'chk-1', label: 'Initial customer call & shoot brief confirmation', done: true },
  { id: 'chk-2', label: 'Photography shot-list & venue timeline finalized', done: true },
  { id: 'chk-3', label: 'Quotation & package approved', done: false },
  { id: 'chk-4', label: 'Advance payment verified', done: false },
  { id: 'chk-5', label: 'Final gallery editing & album handover', done: false },
];

export const INITIAL_ORDERS = Array.from({ length: 9 }, (_, i) => {
  const customerName = NAMES[i % NAMES.length];
  const firstName = customerName.split(' ')[0].toLowerCase();
  const budget = BUDGETS[i % BUDGETS.length];
  const advancePaid = ADVANCE_AMOUNTS[i % ADVANCE_AMOUNTS.length];
  const balanceDue = BALANCE_AMOUNTS[i % BALANCE_AMOUNTS.length];
  const isCompletedSeed = i === 0;
  const isInProgressSeed = i === 1;

  return {
    id: `ord-${1001 + i}`,
    orderId: `ORD-${1001 + i}`,
    customerName,
    email: `${firstName}@mail.in`,
    phone: `+91 98${String(10000000 + i * 1357911).slice(0, 8)}`,
    city: pick(CITIES, i),
    eventType: EVENT_TYPES[i % EVENT_TYPES.length],
    eventDate: dateOf(i + 2),
    budget,
    guests: 80 + (i % 5) * 60,
    venue: VENUES[i % VENUES.length],
    notes: NOTES[i % NOTES.length],
    status: isCompletedSeed ? 'Completed' : isInProgressSeed ? 'In Progress' : ['Pending', 'New', 'In Progress'][i % 3],
    assignedRm: isCompletedSeed
      ? { id: 'rm-1', name: 'Rohan Kulkarni', region: 'Chennai & South', assignedAt: '02 Nov 2026', note: 'Full wedding photography package confirmed.' }
      : isInProgressSeed
      ? { id: 'rm-2', name: 'Sneha Nair', region: 'Bengaluru & Kochi', assignedAt: '05 Nov 2026', note: 'Coordinate shoot schedule & camera crew.' }
      : null,
    checklist: DEFAULT_CHECKLIST.map((item, idx) => ({
      ...item,
      done: isCompletedSeed ? true : isInProgressSeed ? idx < 3 : idx < 2,
    })),
    payment: {
      totalAmount: budget,
      advancePaid,
      balanceDue: isCompletedSeed ? '₹0' : balanceDue,
      balanceReceivedAmount: isCompletedSeed ? balanceDue : '₹0',
      balanceReceived: isCompletedSeed,
      method: ['UPI', 'Bank Transfer', 'Card'][i % 3],
      transactionId: `TXN-${88400 + i}`,
      paymentStatus: isCompletedSeed ? 'Paid' : ['Partial', 'Paid', 'Pending'][i % 3],
    },
    enquiryDetails: {
      source: SOURCES[i % SOURCES.length],
      enquiryDate: dateOf(i),
      packageType: PACKAGE_TYPES[i % PACKAGE_TYPES.length],
      selectedServices: SERVICE_PRESETS[i % SERVICE_PRESETS.length],
      specialRequests: NOTES[i % NOTES.length],
    },
    screenshots: [
      { id: `ss-${i}-1`, title: 'Payment Receipt Screenshot', uploadedAt: dateOf(i), type: 'Payment Proof' },
      { id: `ss-${i}-2`, title: 'Photography Moodboard Reference', uploadedAt: dateOf(i + 1), type: 'Enquiry Attachment' },
    ],
  };
});
