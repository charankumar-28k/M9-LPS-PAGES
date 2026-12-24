import { parseInrAmount } from './customerUtils';
import { getLocalDateStr } from './followUpUtils';

export const MANUAL_CHECKLIST_ITEMS = [
  { key: 'eventDetailsVerified', label: 'User details received' },
  { key: 'termsConfirmed', label: 'User confirmed event' },
  { key: 'advancePaymentReceived', label: 'Advance received' },
  { key: 'finalBookingApproval', label: 'Payment verified' },
];

export const BOOKING_STATUS_BADGES = {
  'New Enquiry': 'bg-[#E8F0FE] text-[#285DA8]',
  'Follow-up Required': 'bg-[#FFF3D8] text-[#956716]',
  'Payment Pending': 'bg-[#FCE4E4] text-[#C45151]',
  'Pending Verification': 'bg-[#FFF0E0] text-[#B45309]',
  'Payment Verified': 'bg-[#DDF3E5] text-[#176B42]',
  'Confirmed Booking': 'bg-[#DDF3E5] text-[#176B42]',
  'Rejected / On Hold': 'bg-[#FCE4E4] text-[#C45151]',
};

export function generateSampleReceiptDataUrl({ customer, enquiryId, amount, reference, date }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="320" viewBox="0 0 520 320">
    <rect width="520" height="320" rx="16" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
    <rect x="0" y="0" width="520" height="64" rx="16" fill="#F8F9FA"/>
    <text x="28" y="38" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="#252525">UPI / Bank Payment Receipt</text>
    <text x="28" y="96" font-family="Inter, Arial, sans-serif" font-size="13" fill="#6B7280">Customer:</text>
    <text x="180" y="96" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#252525">${customer || 'Client'}</text>
    <text x="28" y="128" font-family="Inter, Arial, sans-serif" font-size="13" fill="#6B7280">Enquiry ID:</text>
    <text x="180" y="128" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#252525">${enquiryId || 'ENQ'}</text>
    <text x="28" y="160" font-family="Inter, Arial, sans-serif" font-size="13" fill="#6B7280">Amount Paid:</text>
    <text x="180" y="160" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="#218653">INR ${Number(amount || 0).toLocaleString('en-IN')}</text>
    <text x="28" y="192" font-family="Inter, Arial, sans-serif" font-size="13" fill="#6B7280">Transaction Ref:</text>
    <text x="180" y="192" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#252525">${reference || 'UPI-REF-90421'}</text>
    <text x="28" y="224" font-family="Inter, Arial, sans-serif" font-size="13" fill="#6B7280">Payment Date:</text>
    <text x="180" y="224" font-family="Inter, Arial, sans-serif" font-size="14" fill="#252525">${date || getLocalDateStr()}</text>
    <rect x="28" y="252" width="464" height="40" rx="8" fill="#DDF3E5"/>
    <text x="44" y="277" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="600" fill="#176B42">Paid to Memories 9 Studio · Awaiting / Verified Settlement</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createDefaultVerification(enquiry, quotation, booking) {
  const totalAmount =
    parseInrAmount(quotation?.amount) ||
    parseInrAmount(enquiry?.budget) ||
    150000;
  const advanceRequired = Math.round(totalAmount * 0.3);
  const hasUploadedSampleProof =
    enquiry?.id === 'ENQ-2026-0412' ||
    enquiry?.id === 'ENQ-2026-0407' ||
    Boolean(booking);
  const paidAmt = booking
    ? parseInrAmount(booking.advancePaid) || advanceRequired
    : hasUploadedSampleProof
    ? advanceRequired
    : 0;
  const todayStr = getLocalDateStr();

  const initialTransactions = hasUploadedSampleProof
    ? [
        {
          id: `TXN-${enquiry?.id || 'INIT'}`,
          amount: paidAmt,
          date: todayStr,
          method: 'UPI',
          reference: `UPI-${(enquiry?.id || '0412').slice(-4)}-8821`,
          proofName: 'payment-screenshot.svg',
          proofDataUrl: generateSampleReceiptDataUrl({
            customer: enquiry?.customer,
            enquiryId: enquiry?.id,
            amount: paidAmt,
            reference: `UPI-${(enquiry?.id || '0412').slice(-4)}-8821`,
            date: todayStr,
          }),
          uploadedAt: `${todayStr} · 10:15 AM`,
          verified: false, // Manager must manually verify payment
          rejected: false,
          rejectionReason: '',
          verifiedBy: '',
          verifiedAt: '',
        },
      ]
    : [];

  // IMPORTANT: Every checklist item starts unchecked (0/8) and must be ticked manually.
  const checklist = {};
  MANUAL_CHECKLIST_ITEMS.forEach((item) => {
    checklist[item.key] = false;
  });

  return {
    enquiryId: enquiry?.id || '',
    checklist,
    payment: {
      totalPackageAmount: totalAmount,
      advanceRequired,
      transactions: initialTransactions,
    },
    approval: {
      status: hasUploadedSampleProof
        ? 'Pending Verification'
        : enquiry?.status === 'New'
        ? 'New Enquiry'
        : enquiry?.status === 'Follow-up Required'
        ? 'Follow-up Required'
        : 'Payment Pending',
      confirmedBy: '',
      confirmedAt: '',
      rejectionReason: '',
      history: [],
    },
  };
}

export function computePaymentSummary(payment) {
  const total = Number(payment?.totalPackageAmount) || 0;
  const advanceRequired = Number(payment?.advanceRequired) || 0;
  const txns = Array.isArray(payment?.transactions) ? payment.transactions : [];
  const latestTxn = txns[0] || null;

  const activeTxns = txns.filter((t) => !t.rejected);
  const advIdx = activeTxns.findIndex(
    (t) => !['final', 'partial', 'booking_balance'].includes(t.paymentType)
  );
  const balIdx = activeTxns.findIndex((t) =>
    ['final', 'partial', 'booking_balance'].includes(t.paymentType)
  );
  const latestAdvance = advIdx >= 0 ? activeTxns[advIdx] : null;
  // Only add a balance payment if it was recorded more recently than the advance payment (or no advance exists)
  const latestBalance =
    balIdx >= 0 && (advIdx === -1 || balIdx < advIdx) ? activeTxns[balIdx] : null;

  const amountPaid =
    (latestAdvance ? Number(latestAdvance.amount) || 0 : 0) +
    (latestBalance ? Number(latestBalance.amount) || 0 : 0);

  const verifiedAmount =
    (latestAdvance?.verified ? Number(latestAdvance.amount) || 0 : 0) +
    (latestBalance?.verified ? Number(latestBalance.amount) || 0 : 0);

  const remainingBalance = Math.max(0, total - amountPaid);

  let paymentStatus = 'Payment Pending';
  if (latestTxn?.rejected) {
    paymentStatus = 'Rejected / On Hold';
  } else if (verifiedAmount >= advanceRequired && advanceRequired > 0) {
    paymentStatus = 'Payment Verified';
  } else if (txns.some((t) => !t.verified && !t.rejected)) {
    paymentStatus = 'Pending Verification';
  }

  return {
    total,
    advanceRequired,
    amountPaid,
    verifiedAmount,
    remainingBalance,
    latestTxn,
    isPaymentVerified: paymentStatus === 'Payment Verified',
    paymentStatus,
  };
}

export function computeVerificationProgress(record) {
  const totalItems = MANUAL_CHECKLIST_ITEMS.length;
  if (!record) {
    return {
      totalItems,
      completedItems: 0,
      pendingItems: totalItems,
      percentage: 0,
      isChecklistComplete: false,
      canConfirmBooking: false,
      isBookingConfirmed: false,
      paymentSummary: computePaymentSummary(null),
    };
  }

  const completedItems = MANUAL_CHECKLIST_ITEMS.filter(
    (item) => Boolean(record.checklist?.[item.key])
  ).length;
  const pendingItems = totalItems - completedItems;
  const percentage = Math.round((completedItems / totalItems) * 100);
  const paymentSummary = computePaymentSummary(record.payment);

  const isChecklistComplete = completedItems === totalItems;
  const isBookingConfirmed = record.approval?.status === 'Confirmed Booking';
  const canConfirmBooking =
    isChecklistComplete && paymentSummary.isPaymentVerified && !isBookingConfirmed;

  return {
    totalItems,
    completedItems,
    pendingItems,
    percentage,
    isChecklistComplete,
    canConfirmBooking,
    isBookingConfirmed,
    paymentSummary,
  };
}
