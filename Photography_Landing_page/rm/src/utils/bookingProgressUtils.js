import { parseInrAmount } from './customerUtils';

export const BOOKING_TRACK_STAGES = [
  {
    key: 'bookingConfirmed',
    title: 'Booking Confirmed',
    shortTitle: 'Booking Confirmed',
    description: 'Booking approved and event date locked in studio schedule.',
  },
  {
    key: 'advancePaid',
    title: 'Advance Payment Received',
    shortTitle: 'Advance Paid',
    description: 'Initial booking advance verified against transaction receipt.',
  },
  {
    key: 'locationChecked',
    title: 'Pre-Event Location Check Completed',
    shortTitle: 'Location Checked',
    description: 'Venue recce, lighting plan, and event timeline confirmed.',
  },
  {
    key: 'teamArrived',
    title: 'Photography Team Arrived on Event Date',
    shortTitle: 'Team Arrived',
    description: 'Lead photographer and crew checked in at the event venue.',
  },
  {
    key: 'photoEditing',
    title: 'Photo Editing In Progress',
    shortTitle: 'Editing',
    description: 'Image culling, color grading, and fine-art retouching underway.',
  },
  {
    key: 'albumWork',
    title: 'Album Work In Progress',
    shortTitle: 'Album Work',
    description: 'Heirloom album layout design, proofing, and printing in progress.',
  },
  {
    key: 'readyToDeliver',
    title: 'Ready to Deliver',
    shortTitle: 'Ready',
    description: 'Final digital gallery and printed album packed for handover.',
  },
  {
    key: 'delivered',
    title: 'Successfully Delivered',
    shortTitle: 'Delivered',
    description: 'Photographs and album handed over and confirmed with client.',
  },
];

export function createDefaultBookingProgress(booking, enquiry) {
  const totalAmount =
    parseInrAmount(booking?.bookingAmount) ||
    parseInrAmount(enquiry?.budget) ||
    150000;
  const advanceAmount = parseInrAmount(booking?.advancePaid) || 0;

  const stages = {};
  BOOKING_TRACK_STAGES.forEach((s) => {
    stages[s.key] = {
      completed: false,
      delayed: false,
      completedAt: '',
      verifiedBy: '',
      remarks: '',
    };
  });

  return {
    bookingId: booking?.id || '',
    totalPackageAmount: totalAmount,
    advanceAmount,
    additionalPayments: [],
    stages,
    auditHistory: [],
  };
}

export function computeBookingProgressStats(record) {
  const totalStages = BOOKING_TRACK_STAGES.length;
  if (!record) {
    return {
      totalStages,
      completedCount: 0,
      percentage: 0,
      currentStageKey: BOOKING_TRACK_STAGES[0].key,
    };
  }

  let completedCount = 0;
  let currentStageKey = null;

  BOOKING_TRACK_STAGES.forEach((s) => {
    if (record.stages?.[s.key]?.completed) {
      completedCount += 1;
    } else if (!currentStageKey) {
      currentStageKey = s.key;
    }
  });

  const percentage = Number(((completedCount / totalStages) * 100).toFixed(1));
  return {
    totalStages,
    completedCount,
    percentage,
    currentStageKey,
  };
}
