import { useMemo } from 'react';
import { CheckCircle2, Circle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { computeVerificationProgress } from '../../utils/verificationUtils';

export default function BookingTrackerModal({ followUp, isOpen, onClose, onOpenChecklist }) {
  const { enquiries, quotations, bookings, communications, getVerificationForEnquiry } = useApp();

  const enquiry = useMemo(
    () => enquiries.find((e) => e.id === followUp?.enquiryId) || null,
    [enquiries, followUp]
  );

  const quotation = useMemo(
    () => quotations.find((q) => q.enquiryId === followUp?.enquiryId) || null,
    [quotations, followUp]
  );

  const booking = useMemo(
    () => bookings.find((b) => b.enquiryId === followUp?.enquiryId && b.status === 'Confirmed') || null,
    [bookings, followUp]
  );

  const verification = useMemo(
    () => (followUp ? getVerificationForEnquiry(followUp.enquiryId) : null),
    [followUp, getVerificationForEnquiry]
  );

  const progress = useMemo(
    () => computeVerificationProgress(verification),
    [verification]
  );

  if (!isOpen || !followUp) return null;

  const hasContact =
    communications.some((c) => c.enquiryId === followUp.enquiryId) ||
    (enquiry?.lastContactedDate && enquiry.lastContactedDate !== 'Not contacted yet');

  const stages = [
    {
      label: 'Enquiry received',
      completed: Boolean(enquiry),
      timestamp: enquiry?.receivedDate || 'Recorded',
    },
    {
      label: 'First contact completed',
      completed: Boolean(hasContact || verification?.customerChecks?.phoneVerified),
      timestamp: enquiry?.lastContactedDate && enquiry.lastContactedDate !== 'Not contacted yet'
        ? enquiry.lastContactedDate
        : hasContact
        ? 'Completed'
        : '',
    },
    {
      label: 'Customer requirements collected',
      completed: Boolean(
        enquiry?.notes &&
          verification?.customerChecks?.eventCategoryVerified &&
          verification?.customerChecks?.eventDateConfirmed
      ),
      timestamp:
        verification?.customerChecks?.eventCategoryVerified &&
        verification?.customerChecks?.eventDateConfirmed
          ? 'Verified'
          : '',
    },
    {
      label: 'Quotation prepared',
      completed: Boolean(quotation || verification?.packageChecks?.quotationGenerated),
      timestamp: quotation?.sentDate || (verification?.packageChecks?.quotationGenerated ? 'Prepared' : ''),
    },
    {
      label: 'Quotation approved',
      completed: Boolean(
        quotation?.status === 'Approved' || verification?.packageChecks?.customerApprovalReceived
      ),
      timestamp: verification?.packageChecks?.customerApprovalReceived ? 'Approved by client' : '',
    },
    {
      label: 'Advance payment received',
      completed: progress.paymentSummary.isAdvanceMetAndVerified,
      timestamp: progress.paymentSummary.isAdvanceMetAndVerified
        ? `₹${progress.paymentSummary.verifiedTotal.toLocaleString('en-IN')} verified`
        : '',
    },
    {
      label: 'Booking verification',
      completed:
        progress.isChecklistReadyForSubmission &&
        ['Verification Pending', 'Approved'].includes(verification?.approval?.status),
      timestamp: verification?.approval?.submissionDate || '',
    },
    {
      label: 'Manager approval',
      completed: verification?.approval?.status === 'Approved',
      timestamp: verification?.approval?.approvalDate || '',
    },
    {
      label: 'Booking confirmed',
      completed: Boolean(booking && enquiry?.status === 'Confirmed' && progress.isFullyApproved),
      timestamp: booking?.confirmedAt || booking?.date || '',
    },
  ];

  const completedCount = stages.filter((s) => s.completed).length;
  const percent = Math.round((completedCount / stages.length) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-tracker-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-[16px] border border-[#E5E7EB] shadow-xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-[#E5E7EB] bg-[#F8F9FA]">
          <div>
            <span className="text-[12px] font-medium text-[#6B7280]">
              {followUp.enquiryId} · {followUp.customer}
            </span>
            <h2 id="booking-tracker-title" className="text-[18px] font-semibold text-[#252525]">
              Customer Booking Progress Tracker
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tracker"
            className="p-gutter-xs rounded-full text-[#6B7280] hover:bg-[#E5E7EB]/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-lg">
          {/* Progress Bar */}
          <div className="rounded-lg border border-[#E5E7EB] p-gutter-md bg-[#F8F9FA]">
            <div className="flex items-center justify-between text-[13px] font-medium mb-2">
              <span className="text-[#252525]">
                Overall Journey ({completedCount} of {stages.length} stages)
              </span>
              <span className="text-[#285DA8] font-semibold tabular-nums">{percent}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#E5E7EB] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#218653] transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          {/* 9-Stage Timeline */}
          <ol className="flex flex-col gap-3">
            {stages.map((stage, idx) => (
              <li key={stage.label} className="flex items-start gap-3">
                {stage.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#218653] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-[#CBD5E1] shrink-0 mt-0.5" />
                )}
                <div className="flex-1 flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E5E7EB]">
                  <span
                    className={`text-[14px] ${
                      stage.completed
                        ? 'font-semibold text-[#252525]'
                        : 'text-[#6B7280]'
                    }`}
                  >
                    {idx + 1}. {stage.label}
                  </span>
                  {stage.timestamp && (
                    <span className="text-[12px] px-2 py-0.5 rounded-full bg-[#DDF3E5] text-[#176B42] font-medium">
                      {stage.timestamp}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ol>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenChecklist?.(followUp);
              }}
              className="px-gutter-lg py-2 rounded-full bg-[#252525] text-white text-[13px] font-semibold hover:bg-[#374151]"
            >
              Open Verification Checklist
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
