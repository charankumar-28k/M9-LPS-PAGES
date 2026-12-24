import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient';
import { useRealtimeSubscription } from '../../../../../shared/realtime/useRealtimeSubscription';
import { REALTIME_TABLES } from '../../../../../shared/realtime/realtimeConfig';
import { downloadQuotationPdf } from '../../utils/pdfQuotation';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

const BASE_ENQUIRIES = [
  {
    id: 'ENQ-2026-0412',
    title: 'Silver Jubilee Anniversary Celebration',
    date: '12 Jan 2027',
    location: 'ITC Maurya, New Delhi',
    status: 'Quotation Shared',
    badgeClass: 'bg-accent-tint text-on-accent-tint',
    rm: 'Rohan Kapoor',
    notes: '2-day candid + traditional photography & highlight film quotation sent.',
    quoteAmount: '₹1,45,000',
  },
  {
    id: 'ENQ-2026-0388',
    title: 'Maternity & Newborn Studio Session',
    date: '04 Feb 2027',
    location: 'Memories 9 Atelier, Khan Market',
    status: 'Under Review',
    badgeClass: 'bg-warning-tint text-on-warning-tint',
    rm: 'Rohan Kapoor',
    notes: 'Checking studio slot availability for morning natural light.',
    quoteAmount: 'Pending',
  },
];

function formatQuotationAmount(q) {
  if (!q) return 'Pending';
  const raw =
    typeof q.finalPayable === 'number' && q.finalPayable > 0
      ? q.finalPayable
      : Number(String(q.amount || '0').replace(/[^0-9]/g, '')) || 0;
  return raw > 0 ? `₹${raw.toLocaleString('en-IN')}` : q.amount || 'Pending';
}

const DEFAULT_8_STAGES = [
  { stage_key: 'bookingConfirmed', stage_label: 'Booking Confirmed', stage_order: 1 },
  { stage_key: 'advancePaid', stage_label: 'Advance Paid', stage_order: 2 },
  { stage_key: 'locationChecked', stage_label: 'Location Checked', stage_order: 3 },
  { stage_key: 'teamArrived', stage_label: 'Team Arrived', stage_order: 4 },
  { stage_key: 'photoEditing', stage_label: 'Photo Editing', stage_order: 5 },
  { stage_key: 'albumWork', stage_label: 'Album Work', stage_order: 6 },
  { stage_key: 'readyToDeliver', stage_label: 'Ready to Deliver', stage_order: 7 },
  { stage_key: 'delivered', stage_label: 'Delivered', stage_order: 8 },
];

export default function EnquiriesPage({ onNavigate, onTrackBooking }) {
  const [selectedId, setSelectedId] = useState(null);
  const [remoteEnquiries, setRemoteEnquiries] = useState([]);
  const [remoteQuotations, setRemoteQuotations] = useState([]);
  const [remoteBookings, setRemoteBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [downloadingKey, setDownloadingKey] = useState('');

  const downloadAuthenticatedPdf = useCallback(async (url, fallbackFilename, key) => {
    setDownloadingKey(key);
    try {
      const token = supabase ? (await supabase.auth.getSession())?.data?.session?.access_token : null;
      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody?.error || `Failed to download PDF (${res.status})`);
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fallbackFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      return true;
    } catch (err) {
      setLoadError(err?.message || 'Unable to download PDF.');
      return false;
    } finally {
      setDownloadingKey('');
    }
  }, []);

  const loadCustomerEvents = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setLoadError('');
    try {
      const [enqRes, qtnRes, bkRes] = await Promise.all([
        apiFetch('/api/customer/event-enquiries'),
        apiFetch('/api/customer/quotations'),
        apiFetch('/api/customer/event-bookings').catch(async () => {
          if (!supabase) return { bookings: [] };
          const { data } = await supabase.from('event_bookings').select('*, booking_progress(*)').order('created_at', { ascending: false });
          return { bookings: data || [] };
        }),
      ]);
      setRemoteEnquiries(enqRes?.enquiries || []);
      setRemoteQuotations(qtnRes?.quotations || []);
      setRemoteBookings(bkRes?.bookings || []);
    } catch (err) {
      if (supabase && (err?.status === 503 || /backend service is unavailable|failed to fetch/i.test(err?.message || ''))) {
        const [{ data: enqs }, { data: qtns }, { data: bks }] = await Promise.all([
          supabase.from('event_enquiries').select('*').order('created_at', { ascending: false }),
          supabase.from('quotations').select('*, quotation_items(*)').neq('status', 'Draft').order('created_at', { ascending: false }),
          supabase.from('event_bookings').select('*, booking_progress(*)').order('created_at', { ascending: false }),
        ]);
        setRemoteEnquiries(enqs || []);
        setRemoteQuotations(qtns || []);
        setRemoteBookings(bks || []);
      } else if (!silent) {
        setLoadError(err?.message || 'Unable to load your enquiries.');
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomerEvents(false);
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        loadCustomerEvents(true);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [loadCustomerEvents]);

  const handleRealtimeInvalidate = useCallback(() => {
    loadCustomerEvents(true);
  }, [loadCustomerEvents]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'customer-enquiries',
    scope: 'customer',
    subscriptions: [
      { table: REALTIME_TABLES.EVENT_ENQUIRIES },
      { table: REALTIME_TABLES.QUOTATIONS },
      { table: REALTIME_TABLES.EVENT_BOOKINGS },
      { table: REALTIME_TABLES.BOOKING_PROGRESS },
    ],
    onInvalidate: handleRealtimeInvalidate,
  });

  const syncedEnquiries = remoteEnquiries.map((e) => ({
    id: e.enquiry_number || e.id,
    dbId: e.id,
    customerName: e.customer_name || 'Customer',
    title: e.event_type || 'Event Photography',
    date: e.event_date || 'Date TBD',
    location: [e.venue_name, e.city].filter(Boolean).join(', ') || 'Location TBD',
    status: e.status || 'New',
    badgeClass:
      e.status === 'Confirmed'
        ? 'bg-success-tint text-on-success-tint'
        : 'bg-accent-tint text-on-accent-tint',
    rm: e.status === 'New' ? 'Pending Assignment' : 'Assigned RM',
    notes: e.special_requirements || 'Submitted event enquiry.',
    quoteAmount: e.budget_amount ? `₹${Number(e.budget_amount).toLocaleString('en-IN')}` : e.budget_tier || 'Pending',
  }));

  const syncedQuotations = remoteQuotations.map((q) => {
    const matchedEnq = remoteEnquiries.find((e) => e.id === q.enquiry_id);
    return {
      id: q.id,
      quotationNumber: q.quotation_number || q.id,
      enquiryDbId: q.enquiry_id,
      enquiryId: matchedEnq?.enquiry_number || q.enquiry_id,
      customer: matchedEnq?.customer_name || 'Customer',
      packageName: q.title,
      packageDescription: q.notes || '',
      servicesIncluded: (q.quotation_items || []).map((it) => it.item_name).filter(Boolean),
      termsAndConditions: q.terms || '',
      status: q.status,
      amount: Number(q.subtotal_amount || q.total_amount || 0),
      discount: Number(q.discount_amount || 0),
      finalPayable: Number(q.total_amount || 0),
      sentToDashboard: q.status !== 'Draft',
      sentDate: q.sent_at ? new Date(q.sent_at).toLocaleDateString('en-IN') : '',
    };
  });

  const mergedBaseAndSynced = syncedEnquiries.map((enq) => {
    const matchedBooking = remoteBookings.find((b) => b.enquiry_id === enq.dbId) || null;
    const progressRows = Array.isArray(matchedBooking?.booking_progress) && matchedBooking.booking_progress.length > 0
      ? [...matchedBooking.booking_progress].sort((a, b) => a.stage_order - b.stage_order)
      : DEFAULT_8_STAGES.map((s) => ({ ...s, completed: false }));

    const matchedQuote =
      enq.quotation ||
      syncedQuotations.find(
        (q) =>
          (q.enquiryDbId && q.enquiryDbId === enq.dbId) ||
          (q.enquiryId && q.enquiryId === enq.id)
      ) ||
      null;
    if (!matchedQuote) return { ...enq, booking: matchedBooking, progressStages: progressRows };
    return {
      ...enq,
      status: matchedBooking ? matchedBooking.status || 'Confirmed' : matchedQuote.status === 'Approved' ? 'Quotation Approved' : 'Quotation Shared',
      badgeClass:
        matchedBooking || matchedQuote.status === 'Approved'
          ? 'bg-success-tint text-on-success-tint'
          : 'bg-accent-tint text-on-accent-tint',
      quoteAmount: formatQuotationAmount(matchedQuote),
      rm: enq.rm && enq.rm !== 'Pending Assignment' ? enq.rm : matchedQuote.sentBy || 'Relationship Manager',
      quotation: matchedQuote,
      booking: matchedBooking,
      progressStages: progressRows,
    };
  });

  const existingIds = new Set(mergedBaseAndSynced.map((e) => e.id));
  const attachedQuoteIds = new Set(
    mergedBaseAndSynced.map((e) => e.quotation?.id).filter(Boolean)
  );
  const standaloneQuoteEnquiries = syncedQuotations
    .filter(
      (q) =>
        q &&
        q.sentToDashboard &&
        !attachedQuoteIds.has(q.id) &&
        (!q.enquiryId || !existingIds.has(q.enquiryId))
    )
    .map((q) => ({
      id: q.enquiryId || q.id,
      title: q.packageName || 'Photography Quotation',
      date: q.sentDate || 'Recently Sent',
      location: 'Memories 9 Studio',
      status: q.status === 'Approved' ? 'Quotation Approved' : 'Quotation Shared',
      badgeClass:
        q.status === 'Approved'
          ? 'bg-success-tint text-on-success-tint'
          : 'bg-accent-tint text-on-accent-tint',
      rm: q.sentBy || q.createdBy || 'Relationship Manager',
      notes: q.packageDescription || 'Quotation shared by your Relationship Manager.',
      quoteAmount: formatQuotationAmount(q),
      quotation: q,
    }));

  const allEnquiries = [...standaloneQuoteEnquiries, ...mergedBaseAndSynced];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-end">
        <a
          href="/m9/"
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">photo_camera</span>
          <span>New Event Enquiry</span>
        </a>
      </div>

      {loadError && (
        <div className="bg-error-tint text-on-error-tint border border-error/30 rounded-2xl p-4 text-[13px]">
          {loadError}
        </div>
      )}

      <div className="flex flex-col gap-gutter-md">
        {loading ? (
          <div className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-8 text-center text-[14px] text-secondary-text">
            Loading your enquiries...
          </div>
        ) : allEnquiries.length === 0 ? (
          <div className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-8 text-center text-[14px] text-secondary-text">
            No event enquiries yet. Click "New Event Enquiry" to submit your requirements.
          </div>
        ) : allEnquiries.map((enq) => {
          const expanded = selectedId === enq.id;
          const isCompleted =
            enq.status === 'Completed' ||
            enq.booking?.status === 'Completed' ||
            (Array.isArray(enq.progressStages) && enq.progressStages.length > 0 && enq.progressStages.every((s) => s.completed));
          return (
            <article
              key={enq.id}
              className={`rounded-3xl p-5 sm:p-gutter-lg flex flex-col gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_6px_24px_rgba(0,0,0,0.05)] transition-all duration-200 border ${
                isCompleted
                  ? 'bg-[#EEF8F2] border-[#B7E4C7] hover:border-[#218653]'
                  : 'bg-[#FCFBF9] border-[rgba(28,25,23,0.09)] hover:border-accent/40'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-label-sm text-secondary-text tabular-nums">{enq.id}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-label-sm ${enq.badgeClass}`}>
                      {enq.status}
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-sm text-heading">{enq.title}</h2>
                  <p className="text-body-sm text-secondary-text">
                    {enq.date} · {enq.location}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(expanded ? null : enq.id)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 shrink-0 transition-colors duration-state-change cursor-pointer self-end sm:self-center"
                >
                  {expanded ? 'Hide Details' : 'View Details'}
                </button>
              </div>

              {expanded && (
                <div className="pt-4 border-t border-border-beige flex flex-col gap-4 text-body-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <p className="text-label-sm text-secondary-text">Relationship Manager</p>
                      <p className="text-heading font-medium">{enq.rm}</p>
                    </div>
                    <div>
                      <p className="text-label-sm text-secondary-text">Estimated Quotation</p>
                      <p className="text-heading font-medium tabular-nums">{enq.quoteAmount}</p>
                    </div>
                    <div>
                      <p className="text-label-sm text-secondary-text">Notes</p>
                      <p className="text-heading">{enq.notes}</p>
                    </div>
                  </div>

                  {enq.quotation && (
                    <div className="rounded-2xl border border-accent/30 bg-accent-tint/20 p-4 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-label-sm font-semibold text-accent uppercase tracking-wider">
                            Quotation Received · {enq.quotation.quotationNumber || enq.quotation.id}
                          </span>
                          <h3 className="font-headline text-title-md text-heading mt-0.5">
                            {enq.quotation.packageName}
                          </h3>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-surface border border-border-beige text-label-sm font-semibold text-heading tabular-nums">
                          Final Payable: {formatQuotationAmount(enq.quotation)}
                        </span>
                      </div>

                      {enq.quotation.packageDescription && (
                        <p className="text-body-sm text-secondary-text">
                          {enq.quotation.packageDescription}
                        </p>
                      )}

                      {Array.isArray(enq.quotation.servicesIncluded) &&
                        enq.quotation.servicesIncluded.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {enq.quotation.servicesIncluded.map((srv) => (
                              <span
                                key={srv}
                                className="px-2.5 py-0.5 rounded-full bg-surface border border-border-beige text-label-sm text-heading"
                              >
                                {srv}
                              </span>
                            ))}
                          </div>
                        )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-beige/70 text-label-sm text-secondary-text">
                        <span>
                          Advance to lock date: <strong className="text-heading">{enq.quotation.advancePercent || 30}%</strong>
                          {enq.quotation.sentDate ? ` · Sent ${enq.quotation.sentDate}` : ''}
                        </span>
                        {enq.quotation.phone && (
                          <span>
                            Also sent via WhatsApp to <strong className="text-heading">{enq.quotation.phone}</strong>
                          </span>
                        )}
                      </div>

                      {enq.quotation.termsAndConditions && (
                        <p className="text-label-sm text-secondary-text">
                          Terms: {enq.quotation.termsAndConditions}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <button
                          type="button"
                          disabled={downloadingKey === `qtn-${enq.quotation.id}`}
                          onClick={async () => {
                            const ok = await downloadAuthenticatedPdf(
                              `/api/customer/quotations/${enq.quotation.id}/pdf`,
                              `${enq.quotation.quotationNumber || enq.quotation.id}.pdf`,
                              `qtn-${enq.quotation.id}`
                            );
                            if (!ok) {
                              downloadQuotationPdf(enq.quotation, {
                                category: enq.title,
                                eventDate: enq.date,
                                venue: enq.location,
                              });
                            }
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-xl bg-surface border border-border-beige text-heading text-label-md font-medium hover:border-accent transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
                          {downloadingKey === `qtn-${enq.quotation.id}` ? 'Downloading...' : 'Download Quotation'}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col items-center gap-3 pt-2">
                    {enq.booking && (
                      <button
                        type="button"
                        onClick={() =>
                          onTrackBooking
                            ? onTrackBooking({
                                bookingId: enq.booking.id,
                                bookingNumber: enq.booking.booking_number,
                                enquiryId: enq.dbId,
                              })
                            : onNavigate('bookings')
                        }
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-6 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">event_available</span>
                        Track Booking
                      </button>
                    )}
                    <div className="w-full flex justify-end">
                      <button
                        type="button"
                        onClick={() => onNavigate('support')}
                        className="text-label-md text-primary underline cursor-pointer"
                      >
                        Message Relationship Manager
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
