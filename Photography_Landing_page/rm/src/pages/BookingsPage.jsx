import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Eye,
  GitBranch,
  MapPin,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  MANUAL_CHECKLIST_ITEMS,
  computeVerificationProgress,
} from '../utils/verificationUtils';
import { formatInr } from '../utils/customerUtils';

export default function BookingsPage() {
  const {
    bookings,
    enquiries,
    quotations,
    communications,
    searchQuery,
    getVerificationForEnquiry,
    getBookingProgress,
  } = useApp();

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [sectionFilter, setSectionFilter] = useState('All');

  const { confirmedBookings, completedBookings } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matching = bookings.filter((b) => {
      if (b.status !== 'Confirmed' && b.status !== 'In Progress' && b.status !== 'Completed') return false;
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        (b.title || '').toLowerCase().includes(q) ||
        (b.customer || '').toLowerCase().includes(q) ||
        (b.venue || '').toLowerCase().includes(q)
      );
    });

    const confirmed = [];
    const completed = [];
    matching.forEach((b) => {
      const prog = getBookingProgress(b.id);
      const isDone =
        b.status === 'Completed' || Boolean(prog?.stages?.delivered?.completed);
      if (isDone) {
        completed.push({ ...b, _isCompleted: true, _completedAt: b.completedAt || prog?.stages?.delivered?.completedAt });
      } else {
        confirmed.push({ ...b, _isCompleted: false });
      }
    });

    return { confirmedBookings: confirmed, completedBookings: completed };
  }, [bookings, searchQuery, getBookingProgress]);

  const modalData = useMemo(() => {
    if (!selectedBooking) return null;
    const enquiry =
      enquiries.find((e) => e.id === selectedBooking.enquiryId) || null;
    const quotation =
      quotations.find((q) => q.enquiryId === selectedBooking.enquiryId) || null;
    const verification = getVerificationForEnquiry(selectedBooking.enquiryId);
    const progress = computeVerificationProgress(verification);
    const history = communications.filter(
      (c) =>
        c.enquiryId === selectedBooking.enquiryId ||
        (c.customer || '').toLowerCase() ===
          (selectedBooking.customer || '').toLowerCase()
    );
    return { enquiry, quotation, verification, progress, history };
  }, [
    selectedBooking,
    enquiries,
    quotations,
    communications,
    getVerificationForEnquiry,
  ]);

  const renderBookingCard = (b) => {
    const isCompleted = b._isCompleted;
    const enquiry = enquiries.find((e) => e.id === b.enquiryId) || null;
    const quotation =
      quotations.find((q) => q.enquiryId === b.enquiryId && q.status === 'Approved') ||
      quotations.find((q) => q.enquiryId === b.enquiryId) ||
      null;
    const prog = getBookingProgress(b.id);
    const latestVerifiedAdditional = (prog?.additionalPayments || []).find((p) => p.verified);
    const additionalVerified = latestVerifiedAdditional ? Number(latestVerifiedAdditional.amount) || 0 : 0;
    const totalAmt = prog?.totalPackageAmount || 0;
    const advanceAmt = prog?.advanceAmount || 0;
    const rawPaid = advanceAmt + additionalVerified;
    const finalPaidAmt = totalAmt > 0 ? Math.min(totalAmt, rawPaid) : rawPaid;
    const remainingAmt = Math.max(0, totalAmt - finalPaidAmt);
    const assignedRm = b.assignedRm || enquiry?.assignedTo || 'Ananya Verma';
    const approvedPackage =
      b.packageName || quotation?.packageName || `${enquiry?.category || 'Studio'} Package`;

    return (
      <article
        key={b.id}
        className={`bg-white rounded-[14px] border-2 p-gutter-lg shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-150 flex flex-col justify-between gap-gutter-md h-full ${
          isCompleted
            ? 'border-[#34D399] hover:border-[#176B42]'
            : 'border-[#60A5FA] hover:border-[#1D5FBF]'
        }`}
      >
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-start justify-between gap-gutter-sm border-b border-[#EAE5DC] pb-gutter-sm">
            <div className="min-w-0">
              <span className="text-[12px] font-medium text-[#888888] tabular-nums block">
                {b.id} · {b.enquiryId || '—'}
              </span>
              <h2 className="text-[16px] font-semibold text-[#292929] truncate mt-0.5">
                {b.title}
              </h2>
              <span className="text-[13px] text-[#888888] block">
                {b.customer} · RM: {assignedRm}
              </span>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                isCompleted
                  ? 'bg-[#E5F5ED] text-[#176B42]'
                  : 'bg-[#E8F1FC] text-[#1D5FBF]'
              }`}
            >
              {isCompleted ? 'Delivered' : 'Confirmed'}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 text-[13px] text-[#292929]">
            <div className="flex items-center gap-2">
              <Calendar
                className={`w-4 h-4 shrink-0 ${
                  isCompleted ? 'text-[#2E9D70]' : 'text-[#C5A46D]'
                }`}
              />
              <span className="tabular-nums">
                {b.date} · {enquiry?.category || 'Photography'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin
                className={`w-4 h-4 shrink-0 ${
                  isCompleted ? 'text-[#2E9D70]' : 'text-[#C5A46D]'
                }`}
              />
              <span className="truncate">{b.venue}</span>
            </div>
            <div className="text-[12px] text-[#6B7280] truncate">
              Package: <strong className="text-[#292929]">{approvedPackage}</strong>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-gutter-sm border-t border-[#EAE5DC]">
          <div className="text-[12px] text-[#888888] tabular-nums">
            {isCompleted ? (
              <>
                Total Amount: <strong className="text-[#292929]">{formatInr(totalAmt)}</strong> · Final Paid Amount:{' '}
                <strong className="text-[#176B42]">{formatInr(finalPaidAmt)}</strong> · Balance:{' '}
                <strong className={remainingAmt === 0 ? 'text-[#176B42]' : 'text-[#C45151]'}>
                  {formatInr(remainingAmt)}
                </strong>
              </>
            ) : (
              <>
                Total: <strong className="text-[#292929]">{formatInr(totalAmt)}</strong> · Adv:{' '}
                <strong className="text-[#176B42]">{formatInr(advanceAmt)}</strong> · Bal:{' '}
                <strong className={remainingAmt === 0 ? 'text-[#176B42]' : 'text-[#C45151]'}>
                  {formatInr(remainingAmt)}
                </strong>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedBooking(b)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F8F2E8] border border-[#EAE5DC] text-[12px] font-semibold text-[#292929] hover:border-[#C5A46D]"
            >
              <Eye className="w-3.5 h-3.5 text-[#C5A46D]" />
              View Details
            </button>
            <Link
              to={`/bookings/${b.id}/track`}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[12px] font-semibold ${
                isCompleted
                  ? 'bg-[#E5F5ED] border-[#B7E4C7] text-[#176B42] hover:opacity-90'
                  : 'bg-[#F3E5D0] border-[#C5A46D] text-[#292929] hover:bg-[#EAE0CE]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Checklist
            </Link>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Section Tabs: All / Confirmed / Completed */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          {
            id: 'All',
            label: `All Bookings (${confirmedBookings.length + completedBookings.length})`,
          },
          { id: 'Confirmed', label: `Confirmed (${confirmedBookings.length})` },
          { id: 'Completed', label: `Completed (${completedBookings.length})` },
        ].map((tab) => {
          const active = sectionFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSectionFilter(tab.id)}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold border transition-colors ${
                active
                  ? tab.id === 'Completed'
                    ? 'bg-[#E5F5ED] border-[#2E9D70] text-[#176B42]'
                    : 'bg-[#F3E5D0] border-[#C5A46D] text-[#292929]'
                  : 'bg-white border-[#EAE5DC] text-[#6B7280] hover:border-[#C5A46D]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Confirmed Bookings Section */}
      {(sectionFilter === 'All' || sectionFilter === 'Confirmed') && (
        <section aria-label="Confirmed Bookings" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#292929]">
              Confirmed Bookings
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E8F1FC] text-[#1D5FBF] text-[12px] font-semibold tabular-nums">
              {confirmedBookings.length}
            </span>
          </div>
          {confirmedBookings.length === 0 ? (
            <div className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-xl text-center text-[14px] text-[#888888]">
              No active confirmed bookings.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
              {confirmedBookings.map(renderBookingCard)}
            </div>
          )}
        </section>
      )}

      {/* Completed Bookings Section */}
      {(sectionFilter === 'All' || sectionFilter === 'Completed') && (
        <section aria-label="Completed Bookings" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#176B42]">
              Completed Bookings
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E5F5ED] text-[#176B42] text-[12px] font-semibold tabular-nums">
              {completedBookings.length}
            </span>
          </div>
          {completedBookings.length === 0 ? (
            <div className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-xl text-center text-[14px] text-[#888888]">
              No completed bookings yet. Mark a booking as completed in Track Progress to move it here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
              {completedBookings.map(renderBookingCard)}
            </div>
          )}
        </section>
      )}

      {/* Full Booking Details Modal (Including Checklist) */}
      {selectedBooking && modalData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-detail-title"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[14px] border border-[#EAE5DC] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-[#EAE5DC] bg-[#FAF9F6]">
              <div>
                <span className="text-[12px] font-medium text-[#888888]">
                  {selectedBooking.id} · {selectedBooking.enquiryId}
                </span>
                <h2
                  id="booking-detail-title"
                  className="text-[18px] font-semibold text-[#292929]"
                >
                  {selectedBooking.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                className="p-1.5 rounded-full text-[#888888] hover:bg-[#EAE5DC]/40"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-md text-[13px]">
              {/* Customer & Event Info */}
              <div className="rounded-lg border border-[#EAE5DC] p-gutter-md">
                <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider mb-2">
                  Customer &amp; Event Details
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <dt className="text-[#888888]">Customer</dt>
                    <dd className="font-semibold text-[#292929]">
                      {selectedBooking.customer}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Contact</dt>
                    <dd className="text-[#292929]">
                      {modalData.enquiry?.phone || '—'} ·{' '}
                      {modalData.enquiry?.email || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Event Date &amp; Time</dt>
                    <dd className="text-[#292929]">
                      {selectedBooking.date} · {selectedBooking.time}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#888888]">Venue</dt>
                    <dd className="text-[#292929]">{selectedBooking.venue}</dd>
                  </div>
                </dl>
              </div>

              {/* Payment & Package */}
              <div className="rounded-lg border border-[#EAE5DC] p-gutter-md bg-[#FAF9F6]">
                <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider mb-2">
                  Package &amp; Payment Summary
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <span className="text-[#888888] block">Package</span>
                    <strong className="text-[#292929]">
                      {modalData.quotation?.packageName ||
                        modalData.enquiry?.category ||
                        'Confirmed Package'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#888888] block">Total Amount</span>
                    <strong className="text-[#292929] tabular-nums">
                      {selectedBooking.bookingAmount ||
                        modalData.quotation?.amount ||
                        modalData.enquiry?.budget ||
                        '—'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#888888] block">Advance Paid</span>
                    <strong className="text-[#2E9D70] tabular-nums">
                      {selectedBooking.advancePaid}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[#888888] block">Payment Status</span>
                    <strong className="text-[#2E9D70]">
                      {selectedBooking.paymentStatus || 'Confirmed'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Verification Checklist */}
              <div className="rounded-lg border border-[#EAE5DC] p-gutter-md">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider">
                    Verification Checklist
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E5F5ED] text-[#176B42] text-[11px] font-semibold tabular-nums">
                    {MANUAL_CHECKLIST_ITEMS.length}/{MANUAL_CHECKLIST_ITEMS.length} completed
                  </span>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {MANUAL_CHECKLIST_ITEMS.map((item) => {
                    const checked =
                      selectedBooking.status === 'Confirmed' ||
                      Boolean(modalData.verification?.checklist?.[item.key]);
                    return (
                      <li
                        key={item.key}
                        className="flex items-center gap-2 p-2 rounded-md bg-[#FAF9F6] border border-[#EAE5DC]"
                      >
                        {checked ? (
                          <CheckCircle2 className="w-4 h-4 text-[#2E9D70] shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#CBD5E1] shrink-0" />
                        )}
                        <span
                          className={
                            checked ? 'text-[#292929] font-medium' : 'text-[#888888]'
                          }
                        >
                          {item.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Communication History */}
              <div className="rounded-lg border border-[#EAE5DC] p-gutter-md">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider">
                    Communication History
                  </h3>
                  <Link
                    to={`/enquiries/${selectedBooking.enquiryId}`}
                    className="text-[12px] font-medium text-[#C5A46D] hover:underline"
                  >
                    Open Full Enquiry →
                  </Link>
                </div>
                {modalData.history.length === 0 ? (
                  <p className="text-[#888888]">No communication records logged.</p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {modalData.history.map((h) => (
                      <div
                        key={h.id}
                        className="p-2 rounded-md bg-[#FAF9F6] border border-[#EAE5DC]"
                      >
                        <div className="flex justify-between text-[11px] text-[#888888]">
                          <strong className="text-[#292929]">{h.channel}</strong>
                          <span>{h.timestamp}</span>
                        </div>
                        <p className="text-[#292929] mt-0.5">{h.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
