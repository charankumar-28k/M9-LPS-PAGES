import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, FileCheck2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  BOOKING_STATUS_BADGES,
  MANUAL_CHECKLIST_ITEMS,
  computeVerificationProgress,
} from '../../utils/verificationUtils';

export default function BookingChecklistDrawer({
  followUp,
  isOpen,
  onClose,
  onOpenPaymentDetails,
}) {
  const {
    enquiries,
    getVerificationForEnquiry,
    toggleManualChecklistItem,
    confirmCustomerBooking,
  } = useApp();
  const { user } = useAuth();
  const [blockMessage, setBlockMessage] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const enquiryId = followUp?.enquiryId;
  const enquiry = useMemo(
    () => enquiries.find((e) => e.id === enquiryId) || null,
    [enquiries, enquiryId]
  );

  const record = useMemo(
    () => (enquiryId ? getVerificationForEnquiry(enquiryId) : null),
    [enquiryId, getVerificationForEnquiry]
  );

  const progress = useMemo(() => computeVerificationProgress(record), [record]);

  if (!isOpen || !followUp || !record) return null;

  const { paymentSummary } = progress;
  const bookingStatus = record.approval?.status || 'Payment Pending';

  const handleConfirmBooking = () => {
    setBlockMessage('');
    const res = confirmCustomerBooking(enquiryId, user?.name, user?.role);
    if (!res.success) {
      setBlockMessage(res.error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checklist-drawer-title"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl border-l border-[#E5E7EB] flex flex-col"
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-[#E5E7EB] px-gutter-lg py-gutter-md flex items-start justify-between gap-gutter-md">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-medium text-[#6B7280]">
                {enquiryId} · {enquiry?.customer || followUp.customer}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  BOOKING_STATUS_BADGES[bookingStatus] || 'bg-[#F1F3F5] text-[#6B7280]'
                }`}
              >
                {bookingStatus}
              </span>
            </div>
            <h2 id="checklist-drawer-title" className="text-[18px] font-semibold text-[#252525] mt-1">
              Verification Checklist
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checklist"
            className="p-gutter-xs rounded-full text-[#6B7280] hover:bg-[#F8F9FA]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Progress Tracker */}
          <section className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-gutter-md flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[14px] font-semibold text-[#252525]">
                Manual Checklist: {progress.completedItems}/{progress.totalItems} completed (
                {progress.percentage}%)
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${
                  BOOKING_STATUS_BADGES[paymentSummary.paymentStatus] ||
                  'bg-[#F1F3F5] text-[#6B7280]'
                }`}
              >
                {paymentSummary.paymentStatus}
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-[#E5E7EB] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progress.isBookingConfirmed || progress.isChecklistComplete
                    ? 'bg-[#218653]'
                    : 'bg-[#3B6FC4]'
                }`}
                style={{ width: `${progress.percentage}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-[12px]">
              <div>
                <span className="text-[#6B7280] block">Total Booking</span>
                <strong className="text-[#252525] tabular-nums">
                  ₹{paymentSummary.total.toLocaleString('en-IN')}
                </strong>
              </div>
              <div>
                <span className="text-[#6B7280] block">Amount Paid</span>
                <strong className="text-[#176B42] tabular-nums">
                  ₹{paymentSummary.amountPaid.toLocaleString('en-IN')}
                </strong>
              </div>
            </div>

            {!paymentSummary.isPaymentVerified && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#B45309] bg-[#FFF0E0] px-3 py-2 rounded-md">
                <span>
                  Payment is not yet verified. Inspect proof in View Payment Details before
                  confirming booking.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPaymentDetails?.(followUp);
                  }}
                  className="font-semibold underline"
                >
                  View Payment Details
                </button>
              </div>
            )}
          </section>

          {blockMessage && (
            <div
              role="alert"
              className="rounded-lg bg-[#FCE4E4] border border-[#F5C2C2] p-gutter-md flex items-start gap-2 text-[#A83D3D] text-[13px]"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{blockMessage}</span>
            </div>
          )}

          {/* 8 Manual Verification Checkboxes */}
          <section className="rounded-lg border border-[#E5E7EB] p-gutter-md flex flex-col gap-2.5">
            <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider mb-1">
              CRM Manager Verification Checklist
            </h3>
            {MANUAL_CHECKLIST_ITEMS.map((item) => {
              const checked = Boolean(record.checklist?.[item.key]);
              return (
                <label
                  key={item.key}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors cursor-pointer text-[14px] ${
                    checked
                      ? 'bg-[#DDF3E5]/40 border-[#B7E4C7]'
                      : 'bg-white border-[#E5E7EB] hover:bg-[#F8F9FA]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={progress.isBookingConfirmed}
                    onChange={(e) =>
                      toggleManualChecklistItem(
                        enquiryId,
                        item.key,
                        e.target.checked,
                        user?.name,
                        user?.role
                      )
                    }
                    className="h-4 w-4 rounded border-[#D1D5DB] text-[#218653] focus:ring-[#218653]"
                  />
                  <span
                    className={
                      checked ? 'font-medium text-[#176B42]' : 'text-[#252525]'
                    }
                  >
                    {item.label}
                  </span>
                </label>
              );
            })}
          </section>

          {/* Final Confirm Booking Button */}
          <div className="pt-2 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
            {progress.isBookingConfirmed ? (
              <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#176B42]">
                <CheckCircle2 className="w-5 h-5" />
                Booking Confirmed by {record.approval.confirmedBy} on{' '}
                {record.approval.confirmedAt}
              </div>
            ) : (
              <>
                <span className="text-[12px] text-[#6B7280]">
                  Requires {progress.totalItems}/{progress.totalItems} manual checks &amp; Payment
                  Verified
                </span>
                <button
                  type="button"
                  disabled={!progress.canConfirmBooking}
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded-full bg-[#218653] text-white text-[14px] font-semibold hover:opacity-90 disabled:bg-[#E5E7EB] disabled:text-[#6B7280] disabled:cursor-not-allowed transition-colors"
                >
                  <FileCheck2 className="w-4 h-4" />
                  Confirm Booking
                </button>
              </>
            )}
          </div>

          {/* Audit History */}
          {(record.approval?.history || []).length > 0 && (
            <section className="rounded-lg border border-[#E5E7EB] p-gutter-md">
              <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider mb-2">
                Verification History
              </h3>
              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto">
                {record.approval.history.map((h) => (
                  <div
                    key={h.id}
                    className="p-2 rounded-md bg-[#F8F9FA] border border-[#E5E7EB] text-[12px]"
                  >
                    <div className="flex items-center justify-between font-medium text-[#252525]">
                      <span>{h.action}</span>
                      <span className="text-[#6B7280]">{h.timestamp}</span>
                    </div>
                    <span className="text-[#6B7280] block">
                      {h.actor} ({h.role}) — {h.note}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </aside>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[14px] border border-[#EAE5DC] shadow-2xl w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h3 className="text-[17px] font-semibold text-[#292929]">Confirm Booking?</h3>
            <p className="text-[13px] text-[#6B7280]">
              Confirm booking for <strong>{enquiry?.customer || followUp.customer}</strong> ({enquiryId}) and move it into Booking Management?
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#EAE5DC]">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-1.5 rounded-full border border-[#EAE5DC] text-[13px] font-medium text-[#292929]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  handleConfirmBooking();
                  setConfirmOpen(false);
                }}
                className="px-4 py-1.5 rounded-full bg-[#218653] text-white text-[13px] font-semibold hover:opacity-90"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
