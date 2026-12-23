import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  Edit3,
  Eye,
  History,
  Mail,
  MessageCircle,
  Phone,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { computeQuotationPricing } from '../quotations/QuotationDetailModal';
import { formatInr } from '../../utils/customerUtils';
import {
  BOOKING_STATUS_BADGES,
  computeVerificationProgress,
} from '../../utils/verificationUtils';
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  formatDateDisplay,
  formatTime12h,
  getOverdueDurationLabel,
} from '../../utils/followUpUtils';

const PRIORITY_BADGE = {
  High: 'bg-[#FCE4E4] text-[#C45151]',
  Medium: 'bg-[#FFF3D8] text-[#956716]',
  Low: 'bg-[#F1F3F5] text-[#6B7280]',
};

export default function FollowUpSectionCard({
  item,
  section, // 'overdue' | 'today' | 'upcoming' | 'completed'
  onCallLog,
  onWhatsAppLog,
  onEmailLog,
  onMarkCompleted,
  onReschedule,
  onEdit,
  onRequestCancel,
  onViewPaymentDetails,
  onOpenChecklist,
}) {
  const { enquiries, quotations, getVerificationForEnquiry, confirmCustomerBooking } = useApp();
  const { user } = useAuth();
  const [showInfo, setShowInfo] = useState(false);

  const enquiry = enquiries.find((e) => e.id === item.enquiryId);
  const approvedQuote =
    quotations.find((q) => q.enquiryId === item.enquiryId && q.status === 'Approved') ||
    quotations.find((q) => q.enquiryId === item.enquiryId) ||
    null;
  const quotePricing = approvedQuote ? computeQuotationPricing(approvedQuote) : null;
  const verification = getVerificationForEnquiry(item.enquiryId);
  const progress = computeVerificationProgress(verification);
  const { paymentSummary } = progress;
  const bookingStatus = verification.approval?.status || 'Payment Pending';
  const verifiedTxn = (verification?.payment?.transactions || []).find(
    (t) => t.verified && !t.rejected
  );
  const verifiedDate = verifiedTxn?.verifiedAt || '';
  const confirmedDate = verification?.approval?.confirmedAt || '';
  const isPaymentVerified = Boolean(
    progress.isPaymentVerified || progress.isBookingConfirmed || verifiedTxn
  );

  const cardAccentClass =
    section === 'overdue'
      ? 'followup-card-overdue'
      : section === 'today'
      ? 'followup-card-today'
      : section === 'upcoming'
      ? 'followup-card-upcoming'
      : 'followup-card-completed';

  return (
    <article
      onClick={() => setShowInfo(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setShowInfo(true);
        }
      }}
      role="button"
      tabIndex={0}
      className={`cursor-pointer bg-white rounded-lg border border-[#E5E7EB] p-gutter-lg shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-state-change ease-state-change flex flex-col justify-between gap-gutter-md ${cardAccentClass}`}
    >
      {/* Top Row */}
      <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <h3 className="font-title text-title-lg text-[#252525]">{item.customer}</h3>
            {section !== 'completed' && item.priority && (
              <span
                className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                  PRIORITY_BADGE[item.priority] || PRIORITY_BADGE.Medium
                }`}
              >
                {item.priority}
              </span>
            )}
          </div>
          <p className="font-body text-body-sm text-[#6B7280] mt-0.5">
            {item.enquiryId} · {enquiry?.category || item.eventType || 'Marriage'} ·{' '}
            {enquiry?.eventDate || formatDateDisplay(item.scheduledDate)}
          </p>
        </div>

        {/* Section / Booking Status Badge */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span
            className={`px-2.5 py-0.5 rounded-full font-label text-label-sm font-semibold ${
              BOOKING_STATUS_BADGES[bookingStatus] || 'bg-[#F1F3F5] text-[#6B7280]'
            }`}
          >
            {bookingStatus}
          </span>
          {section === 'overdue' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-[11px] followup-badge-overdue">
              <AlertTriangle className="w-3 h-3" />
              {getOverdueDurationLabel(item.scheduledDate, item.scheduledTime)}
            </span>
          )}
          {section === 'today' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-[11px] followup-badge-today tabular-nums">
              <Clock className="w-3 h-3" />
              {formatTime12h(item.scheduledTime)}
            </span>
          )}
        </div>
      </div>

      {/* Confirmed Date (Shown Once RM Confirms Booking) */}
      {progress.isBookingConfirmed && confirmedDate && (
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E5F5ED] border border-[#B7E4C7] text-[#176B42] font-medium tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-[#218653] shrink-0" />
            Confirmed Date: <strong>{confirmedDate}</strong>
          </span>
        </div>
      )}

      {/* Description & Approved Booking Preparation Summary */}
      <p className="font-body text-body-md text-[#6B7280]">{item.note}</p>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-gutter-md gap-y-1.5 rounded-lg bg-[#FAF9F6] border border-[#EAE5DC] p-2.5 text-[12px]">
        <div>
          <dt className="text-[#6B7280]">Contact Details</dt>
          <dd className="text-[#252525] font-medium truncate">
            {enquiry?.phone || item.phone || '—'} · {enquiry?.email || item.email || '—'}
          </dd>
        </div>
        <div>
          <dt className="text-[#6B7280]">Approved Package</dt>
          <dd className="text-[#252525] font-medium truncate">
            {approvedQuote?.packageName || `${enquiry?.category || item.eventType || 'Studio'} Package`}
          </dd>
        </div>
        <div>
          <dt className="text-[#6B7280]">Quotation / Booking Amount</dt>
          <dd className="text-[#252525] font-semibold tabular-nums">
            {quotePricing ? formatInr(quotePricing.finalPayable) : formatInr(paymentSummary.total)}{' '}
            / {formatInr(paymentSummary.total)}
          </dd>
        </div>
        <div>
          <dt className="text-[#6B7280]">Payment &amp; Prep Status</dt>
          <dd className={`font-medium ${isPaymentVerified ? 'text-[#176B42] font-semibold' : 'text-[#252525]'}`}>
            {isPaymentVerified ? 'Payment Verified' : paymentSummary.paymentStatus} ·{' '}
            {progress.completedItems}/{progress.totalItems} checks
          </dd>
        </div>
      </dl>

      {/* Primary Action: View Payment Details + Automatic Payment Verified Badge */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-xs pt-gutter-sm border-t border-[#E5E7EB]">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewPaymentDetails?.(item);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5E7EB] text-[#252525] font-label text-label-sm font-semibold hover:bg-[#F8F9FA] transition-colors"
        >
          <CreditCard className="w-3.5 h-3.5 text-[#64748B]" />
          View Payment Details
        </button>

        {isPaymentVerified && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E5F5ED] border border-[#B7E4C7] text-[#176B42] font-label text-label-sm font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Payment Verified
          </span>
        )}
      </div>

      {/* Centered White Customer Info Modal */}
      {showInfo &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`customer-info-title-${item.id}`}
            onClick={() => setShowInfo(false)}
          >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[14px] border border-[#EAE5DC] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-2 px-gutter-lg py-gutter-md border-b border-[#EAE5DC] bg-white">
              <div>
                <span className="text-[12px] font-medium text-[#888888] tabular-nums">
                  {item.enquiryId} · {bookingStatus}
                </span>
                <h2
                  id={`customer-info-title-${item.id}`}
                  className="text-[18px] font-semibold text-[#292929] mt-0.5"
                >
                  {enquiry?.customer || item.customer}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                aria-label="Close customer info"
                className="p-1.5 rounded-full text-[#888888] hover:bg-[#FAF8F4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-gutter-lg overflow-y-auto bg-white flex flex-col gap-gutter-md text-[13px]">
              {/* Contact & Customer Details */}
              <div className="rounded-xl border border-[#EAE5DC] bg-white p-gutter-md">
                <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider mb-2.5">
                  Customer &amp; Contact Information
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <dt className="text-[#888888]">Contact Name</dt>
                    <dd className="font-semibold text-[#292929]">
                      {enquiry?.customer || item.customer}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Phone Number</dt>
                    <dd className="font-medium text-[#292929] tabular-nums">
                      {enquiry?.phone || item.phone || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Email Address</dt>
                    <dd className="font-medium text-[#292929] break-all">
                      {enquiry?.email || item.email || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">City / Location</dt>
                    <dd className="font-medium text-[#292929]">
                      {enquiry?.city || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Assigned Relationship Manager</dt>
                    <dd className="font-medium text-[#292929]">
                      {enquiry?.assignedTo || item.rmName || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Lead Source &amp; Priority</dt>
                    <dd className="font-medium text-[#292929]">
                      {enquiry?.source || 'CRM'} · {item.priority || enquiry?.priority || 'Medium'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Event & Budget Details */}
              <div className="rounded-xl border border-[#EAE5DC] bg-white p-gutter-md">
                <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider mb-2.5">
                  Event &amp; Budget Details
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <dt className="text-[#888888]">Type of Event</dt>
                    <dd className="font-semibold text-[#292929]">
                      {enquiry?.category || item.eventType || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Event Date</dt>
                    <dd className="font-semibold text-[#292929] tabular-nums">
                      {enquiry?.eventDate || formatDateDisplay(item.scheduledDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Event Venue</dt>
                    <dd className="font-medium text-[#292929]">
                      {enquiry?.venue || 'To be finalized'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Budget</dt>
                    <dd className="font-semibold text-[#292929] tabular-nums">
                      {enquiry?.budget || `₹${paymentSummary.total.toLocaleString('en-IN')}`}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Enquiry Received Date</dt>
                    <dd className="font-medium text-[#292929] tabular-nums">
                      {enquiry?.receivedDate ? formatDateDisplay(enquiry.receivedDate) : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Follow-up Schedule</dt>
                    <dd className="font-medium text-[#292929] tabular-nums">
                      {formatDateDisplay(item.scheduledDate)} · {formatTime12h(item.scheduledTime)} ({item.channel})
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Payment, Verification & Checklist Summary */}
              <div className="rounded-xl border border-[#EAE5DC] bg-[#FAF9F6] p-gutter-md">
                <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider mb-2.5">
                  Payment &amp; Verification Status
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <span className="text-[#888888] block text-[12px]">Total Booking</span>
                    <strong className="text-[#292929] tabular-nums">
                      ₹{paymentSummary.total.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#888888] block text-[12px]">Amount Paid</span>
                    <strong className="text-[#176B42] tabular-nums">
                      ₹{paymentSummary.amountPaid.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#888888] block text-[12px]">Payment Status</span>
                    <strong className="text-[#292929]">{paymentSummary.paymentStatus}</strong>
                  </div>
                  <div>
                    <span className="text-[#888888] block text-[12px]">Checklist</span>
                    <strong className="text-[#292929] tabular-nums">
                      {progress.completedItems}/{progress.totalItems} completed
                    </strong>
                  </div>
                </div>
                {(verifiedDate || confirmedDate) && (
                  <div className="flex flex-wrap gap-3 mt-3 pt-2.5 border-t border-[#EAE5DC] text-[12px]">
                    {verifiedDate && (
                      <span className="text-[#176B42]">
                        Verified Date: <strong>{verifiedDate}</strong>
                      </span>
                    )}
                    {confirmedDate && (
                      <span className="text-[#786140]">
                        Confirmed Date: <strong>{confirmedDate}</strong>
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Notes */}
              {(enquiry?.notes || item.note) && (
                <div className="rounded-xl border border-[#EAE5DC] bg-white p-gutter-md">
                  <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider mb-1.5">
                    Notes &amp; Follow-up Summary
                  </h3>
                  {enquiry?.notes && (
                    <p className="text-[#292929]">{enquiry.notes}</p>
                  )}
                  {item.note && (
                    <p className="text-[#6B7280] mt-1">Follow-up Note: {item.note}</p>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-gutter-lg py-gutter-md border-t border-[#EAE5DC] bg-white flex justify-end">
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                className="px-4 py-1.5 rounded-full bg-[#292929] text-white text-[13px] font-semibold hover:opacity-90"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
          document.body
        )}
    </article>
  );
}
