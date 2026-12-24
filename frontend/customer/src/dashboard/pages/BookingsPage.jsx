import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient';
import { useRealtimeSubscription } from '../../../../../shared/realtime/useRealtimeSubscription';
import { REALTIME_TABLES } from '../../../../../shared/realtime/realtimeConfig';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

const DEFAULT_EVENT_STAGES = [
  { stage_key: 'bookingConfirmed', stage_label: 'Booking Confirmed', stage_order: 1 },
  { stage_key: 'advancePaid', stage_label: 'Advance Payment Verified', stage_order: 2 },
  { stage_key: 'locationChecked', stage_label: 'Pre-Event Location Check Completed', stage_order: 3 },
  { stage_key: 'teamArrived', stage_label: 'Photography Team Arrived', stage_order: 4 },
  { stage_key: 'photoEditing', stage_label: 'Photo Editing in Progress', stage_order: 5 },
  { stage_key: 'albumWork', stage_label: 'Album Work in Progress', stage_order: 6 },
  { stage_key: 'readyToDeliver', stage_label: 'Ready for Delivery', stage_order: 7 },
  { stage_key: 'delivered', stage_label: 'Delivered', stage_order: 8 },
];

export default function BookingsPage({ onNavigate, initialBookingTarget = null, onClearInitialTarget }) {
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [downloadingId, setDownloadingId] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [ratingInput, setRatingInput] = useState(0);
  const [reviewInput, setReviewInput] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (!selectedBooking) return;
    setRatingInput(Number(selectedBooking.customerRating || 0));
    setReviewInput(selectedBooking.customerReview || '');
    setReviewMessage('');
    setReviewError('');
  }, [selectedBooking?.id]);

  const submitReview = useCallback(async (e) => {
    e.preventDefault();
    if (!selectedBooking?.dbId) return;
    if (!ratingInput || ratingInput < 1 || ratingInput > 5) {
      setReviewError('Please select a star rating from 1 to 5.');
      return;
    }
    setReviewSubmitting(true);
    setReviewError('');
    setReviewMessage('');
    try {
      const res = await apiFetch(`/api/customer/event-bookings/${selectedBooking.dbId}/review`, {
        method: 'POST',
        body: { rating: ratingInput, review: reviewInput.trim() },
      });
      const saved = res?.review || {};
      const nextRating = Number(saved.customer_rating ?? ratingInput);
      const nextReview = saved.customer_review ?? reviewInput.trim();
      const nextReviewedAt = saved.reviewed_at || new Date().toISOString();
      setBookings((prev) =>
        prev.map((b) =>
          b.id === selectedBooking.id
            ? { ...b, customerRating: nextRating, customerReview: nextReview, reviewedAt: nextReviewedAt }
            : b
        )
      );
      setSelectedBooking((prev) =>
        prev ? { ...prev, customerRating: nextRating, customerReview: nextReview, reviewedAt: nextReviewedAt } : prev
      );
      setReviewMessage('Thank you! Your rating and comment have been saved.');
    } catch (err) {
      setReviewError(err?.message || 'Unable to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  }, [selectedBooking, ratingInput, reviewInput]);

  const downloadEBill = useCallback(async (bk) => {
    const targetEnqId = bk?.enquiryId;
    if (!targetEnqId) return;
    setDownloadingId(bk.id);
    setDownloadError('');
    try {
      const token = supabase ? (await supabase.auth.getSession())?.data?.session?.access_token : null;
      const res = await fetch(`/api/customer/event-enquiries/${targetEnqId}/ebill`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody?.error || `Failed to download Invoice (${res.status})`);
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `INVOICE-${bk.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (err) {
      setDownloadError(err?.message || 'Unable to download Invoice.');
    } finally {
      setDownloadingId('');
    }
  }, []);

  const loadBookings = useCallback(async () => {
    try {
      let rawBookings = [];
      try {
        const res = await apiFetch('/api/customer/event-bookings');
        rawBookings = res?.bookings || [];
      } catch (err) {
        if (supabase && (err?.status === 503 || /backend service is unavailable|failed to fetch/i.test(err?.message || ''))) {
          const { data } = await supabase
            .from('event_bookings')
            .select('*, booking_progress(*), payment_transactions(*)')
            .order('created_at', { ascending: false });
          rawBookings = data || [];
        } else {
          throw err;
        }
      }

      const mapped = rawBookings.map((b) => {
        const rawStages =
          Array.isArray(b.booking_progress) && b.booking_progress.length > 0
            ? [...b.booking_progress].sort((x, y) => x.stage_order - y.stage_order)
            : DEFAULT_EVENT_STAGES.map((s) => ({ ...s, completed: b.status === 'Completed' }));
        const isBookingCompleted = b.status === 'Completed';
        const stages = rawStages.map((s) => ({
          ...s,
          completed: isBookingCompleted ? true : Boolean(s.completed),
        }));
        const completedCount = stages.filter((s) => s.completed).length;
        const allDone = stages.length > 0 && completedCount === stages.length;
        const txns = Array.isArray(b.payment_transactions) ? b.payment_transactions : [];
        const verifiedPaid = txns
          .filter((t) => t.verification_status === 'Verified' || t.status === 'Captured')
          .reduce((sum, t) => sum + Number(t.amount || 0), 0);
        return {
          id: b.booking_number || b.id,
          dbId: b.id,
          enquiryId: b.enquiry_id,
          title: b.title || b.event_type,
          date: b.event_date || 'Date TBD',
          venue: b.venue_name || 'Venue TBD',
          status: allDone ? 'Completed' : b.status || 'Confirmed',
          badgeClass:
            allDone || b.status === 'Completed'
              ? 'bg-success-tint text-on-success-tint border border-success/35'
              : 'bg-accent-tint text-on-accent-tint border border-accent/35',
          package: b.event_type,
          leadPhotographer: 'Studio Crew',
          advancePaid: verifiedPaid > 0 || Number(b.advance_amount || 0) > 0 || completedCount > 0,
          completedCount,
          allDone,
          customerRating: Number(b.customer_rating || 0),
          customerReview: b.customer_review || '',
          reviewedAt: b.reviewed_at || null,
          currentStageIndex: allDone ? stages.length - 1 : Math.min(completedCount, Math.max(stages.length - 1, 0)),
          stages: stages.map((s) => ({
            key: s.stage_key || s.stage_label,
            label: s.stage_label,
            completed: Boolean(s.completed),
            time: s.completed_at ? new Date(s.completed_at).toLocaleDateString('en-IN') : s.completed ? 'Completed' : 'Upcoming',
            note: s.remarks || (s.completed ? 'Completed' : 'Scheduled'),
          })),
        };
      });
      setBookings(mapped);
      setSelectedBooking((prev) => (prev ? mapped.find((m) => m.id === prev.id) || prev : null));
    } catch {
      setBookings([]);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!initialBookingTarget || bookings.length === 0) return;
    const match = bookings.find(
      (b) =>
        (initialBookingTarget.bookingId && b.dbId === initialBookingTarget.bookingId) ||
        (initialBookingTarget.bookingNumber && b.id === initialBookingTarget.bookingNumber) ||
        (initialBookingTarget.enquiryId && b.enquiryId === initialBookingTarget.enquiryId)
    );
    if (match) {
      setSelectedBooking(match);
      onClearInitialTarget?.();
    }
  }, [initialBookingTarget, bookings, onClearInitialTarget]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'customer-bookings',
    scope: 'customer',
    subscriptions: [
      { table: REALTIME_TABLES.EVENT_BOOKINGS },
      { table: REALTIME_TABLES.BOOKING_PROGRESS },
      { table: REALTIME_TABLES.PAYMENT_TRANSACTIONS },
    ],
    onInvalidate: loadBookings,
  });

  if (selectedBooking) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedBooking(null)}
            className="inline-flex items-center gap-1.5 text-label-md text-primary hover:text-accent cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
            <span>Back to Confirmed Bookings</span>
          </button>
          <span className="text-label-sm text-secondary-text">Live Event Tracker</span>
        </div>

        {/* Booking Header Card */}
        <section className="bg-surface border border-border-beige rounded-md p-5 sm:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="text-label-sm text-secondary-text tabular-nums">{selectedBooking.id}</span>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap ${selectedBooking.badgeClass}`}>
                <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true" />
                {selectedBooking.status}
              </span>
            </div>
            <h2 className="font-headline text-headline-md text-heading">{selectedBooking.title}</h2>
            <p className="text-body-sm text-secondary-text">
              {selectedBooking.date} · {selectedBooking.venue} · {selectedBooking.package}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
            {selectedBooking.enquiryId && (
              <button
                type="button"
                disabled={downloadingId === selectedBooking.id}
                onClick={() => downloadEBill(selectedBooking)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-accent text-on-accent border border-accent text-label-md font-semibold hover:bg-gold-hover hover:text-pure-white transition-colors cursor-pointer disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">receipt_long</span>
                {downloadingId === selectedBooking.id ? 'Generating Invoice...' : 'Download Invoice'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('support')}
              className="px-4 py-2 rounded border border-border-beige text-label-md text-primary hover:bg-sidebar-bg cursor-pointer"
            >
              Contact Studio Team
            </button>
          </div>
        </section>

        {/* Event Tracker Body */}
        {!selectedBooking.advancePaid ? (
          <section className="bg-warning-tint/60 border border-border-beige rounded-md p-6 flex items-start gap-3">
            <span className="material-symbols-outlined text-title-lg text-on-warning-tint shrink-0 mt-0.5" aria-hidden="true">
              lock
            </span>
            <div>
              <h3 className="text-title-md text-heading">Event Tracker Locked</h3>
              <p className="text-body-sm text-secondary-text mt-1">
                The 9-stage Event Tracker activates automatically once your initial 50% advance payment is received and verified by your Relationship Manager.
              </p>
            </div>
          </section>
        ) : (
          <section className="bg-surface border border-border-beige rounded-md p-5 sm:p-gutter-lg flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-border-beige pb-3">
              <h3 className="font-headline text-headline-sm text-heading">Event Production &amp; Delivery Tracker</h3>
              <span className="text-label-sm text-secondary-text tabular-nums">
                {selectedBooking.allDone
                  ? `${(selectedBooking.stages || []).length} of ${(selectedBooking.stages || []).length} Completed`
                  : `Stage ${selectedBooking.currentStageIndex + 1} of ${(selectedBooking.stages || []).length}`}
              </span>
            </div>

            <ol className="flex flex-col">
              {(selectedBooking.stages || []).map((stage, idx) => {
                const isCompleted = stage.completed;
                const isCurrent = !selectedBooking.allDone && idx === selectedBooking.currentStageIndex;
                const detail = stage;
                const isLast = idx === (selectedBooking.stages || []).length - 1;

                return (
                  <li key={stage.key} className="relative flex gap-4 pb-6 last:pb-0">
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[13px] top-7 bottom-0 w-0.5 ${
                          isCompleted ? 'bg-success' : 'bg-border-beige'
                        }`}
                      />
                    )}
                    <div className="relative z-10 shrink-0 mt-0.5">
                      {isCompleted ? (
                        <span className="w-7 h-7 rounded-full bg-success-tint text-on-success-tint border border-success/40 flex items-center justify-center">
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">check</span>
                        </span>
                      ) : isCurrent ? (
                        <span className="w-7 h-7 rounded-full bg-accent text-on-accent border-2 border-primary flex items-center justify-center">
                          <span className="w-2 h-2 rounded-full bg-primary" />
                        </span>
                      ) : (
                        <span className="w-7 h-7 rounded-full bg-canvas-bg text-secondary-text border border-border-beige flex items-center justify-center text-label-sm tabular-nums">
                          {idx + 1}
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div>
                        <p
                          className={`text-body-md ${
                            isCurrent
                              ? 'font-semibold text-primary'
                              : isCompleted
                              ? 'font-medium text-heading'
                              : 'text-secondary-text'
                          }`}
                        >
                          {stage.label}
                          {isCurrent && (
                            <span className="ml-2 px-2 py-0.5 rounded-full bg-accent-tint text-on-accent-tint text-label-sm">
                              Current Stage
                            </span>
                          )}
                        </p>
                        <p className="text-body-sm text-secondary-text">{detail.note}</p>
                      </div>
                      <span className="text-label-sm text-secondary-text tabular-nums shrink-0">
                        {detail.time}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* Customer Rating & Comments */}
        <section className="bg-surface border border-border-beige rounded-md p-5 sm:p-gutter-lg flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-beige pb-3">
            <div>
              <h3 className="font-headline text-headline-sm text-heading">Rate &amp; Review Your Event</h3>
              <p className="text-body-sm text-secondary-text">
                Share your experience with Memories 9 Studio.
              </p>
            </div>
            {selectedBooking.customerRating > 0 && (
              <span className="px-3 py-1 rounded-full bg-success-tint text-on-success-tint text-label-sm font-semibold">
                Rated {selectedBooking.customerRating}/5 ★
              </span>
            )}
          </div>

          <form onSubmit={submitReview} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-label-sm text-secondary-text font-medium">Your Rating</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingInput(star)}
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                      star <= ratingInput
                        ? 'bg-accent/15 border-accent text-accent'
                        : 'bg-canvas-bg border-border-beige text-secondary-text hover:border-accent/50'
                    }`}
                    aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {star <= ratingInput ? 'star' : 'star_outline'}
                    </span>
                  </button>
                ))}
                {ratingInput > 0 && (
                  <span className="ml-2 text-label-md font-semibold text-heading tabular-nums">
                    {ratingInput} / 5
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="booking-review-comment" className="text-label-sm text-secondary-text font-medium">
                Comments
              </label>
              <textarea
                id="booking-review-comment"
                rows={3}
                value={reviewInput}
                onChange={(e) => setReviewInput(e.target.value)}
                placeholder="Tell us what you loved about the photography, team, and delivery..."
                className="w-full rounded-xl border border-border-beige bg-canvas-bg px-3.5 py-2.5 text-body-sm text-heading placeholder:text-secondary-text/70 focus:outline-none focus:border-accent"
              />
            </div>

            {reviewError && (
              <p className="text-label-sm text-on-error-tint bg-error-tint border border-error/30 rounded-xl px-3 py-2">
                {reviewError}
              </p>
            )}
            {reviewMessage && (
              <p className="text-label-sm text-on-success-tint bg-success-tint border border-success/30 rounded-xl px-3 py-2">
                {reviewMessage}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold hover:bg-gold-hover hover:text-pure-white transition-colors cursor-pointer disabled:opacity-60"
              >
                {reviewSubmitting ? 'Saving...' : selectedBooking.customerRating > 0 ? 'Update Review' : 'Submit Review'}
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      {downloadError && (
        <div className="bg-error-tint text-on-error-tint border border-error/30 rounded-2xl p-4 text-[13px]">
          {downloadError}
        </div>
      )}
      <div className="flex flex-col gap-gutter-md">
        {bookings.length === 0 ? (
          <div className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-8 text-center text-[14px] text-secondary-text">
            No confirmed event bookings yet. Your confirmed bookings and 8-stage progress tracker will appear here.
          </div>
        ) : bookings.map((bk) => {
          const isCompleted = bk.allDone || bk.status === 'Completed';
          return (
          <article
            key={bk.id}
            onClick={() => setSelectedBooking(bk)}
            className={`rounded-3xl p-5 sm:p-gutter-lg flex flex-col gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-colors cursor-pointer border ${
              isCompleted
                ? 'bg-[#EEF8F2] border-[#B7E4C7] hover:border-[#218653]'
                : 'bg-[#FCFBF9] border-[rgba(28,25,23,0.09)] hover:border-accent/40'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-label-sm text-secondary-text tabular-nums">{bk.id}</span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap ${bk.badgeClass}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true" />
                    {bk.status}
                  </span>
                </div>
                <h2 className="font-headline text-headline-sm text-heading">{bk.title}</h2>
                <p className="text-body-sm text-secondary-text">
                  {bk.date} · {bk.venue}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-3 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setSelectedBooking(bk)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer shrink-0"
                >
                  {bk.advancePaid ? 'Track Event' : 'View Status'}
                </button>
                {bk.status === 'Delivered' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('memories')}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 transition-colors duration-state-change cursor-pointer shrink-0"
                  >
                    Open Gallery
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-border-beige text-body-sm">
              <div>
                <span className="text-label-sm text-secondary-text block">Package</span>
                <span className="text-heading font-medium">{bk.package}</span>
              </div>
              <div>
                <span className="text-label-sm text-secondary-text block">Lead Photographer</span>
                <span className="text-heading font-medium">{bk.leadPhotographer}</span>
              </div>
              <div>
                <span className="text-label-sm text-secondary-text block">Tracker Status</span>
                <span className="text-heading font-medium">
                  {bk.advancePaid
                    ? bk.allDone
                      ? `${bk.stages.length} of ${bk.stages.length} (Delivered)`
                      : `Stage ${bk.currentStageIndex + 1} of ${bk.stages.length} (${bk.stages[bk.currentStageIndex]?.label || ''})`
                    : 'Activates after 50% advance'}
                </span>
              </div>
            </div>
          </article>
          );
        })}
      </div>
    </div>
  );
}
