import React, { useState } from 'react';
import { useSyncedDashboardData } from '../syncedStore';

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

export default function EnquiriesPage({ onNavigate }) {
  const [selectedId, setSelectedId] = useState(null);
  const { enquiries: syncedEnquiries, quotations: syncedQuotations = [] } = useSyncedDashboardData();

  const mergedBaseAndSynced = [...syncedEnquiries, ...BASE_ENQUIRIES].map((enq) => {
    const matchedQuote =
      enq.quotation ||
      syncedQuotations.find((q) => q.enquiryId && q.enquiryId === enq.id) ||
      null;
    if (!matchedQuote) return enq;
    return {
      ...enq,
      status: matchedQuote.status === 'Approved' ? 'Quotation Approved' : 'Quotation Shared',
      badgeClass:
        matchedQuote.status === 'Approved'
          ? 'bg-success-tint text-on-success-tint'
          : 'bg-accent-tint text-on-accent-tint',
      quoteAmount: formatQuotationAmount(matchedQuote),
      rm: enq.rm && enq.rm !== 'Pending Assignment' ? enq.rm : matchedQuote.sentBy || 'Relationship Manager',
      quotation: matchedQuote,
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

      <div className="flex flex-col gap-gutter-md">
        {allEnquiries.map((enq) => {
          const expanded = selectedId === enq.id;
          return (
            <article
              key={enq.id}
              className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-5 sm:p-gutter-lg flex flex-col gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-accent/40 hover:shadow-[0_6px_24px_rgba(0,0,0,0.05)] transition-all duration-200"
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
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 shrink-0 transition-colors duration-state-change cursor-pointer self-start sm:self-center"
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
                            Quotation Received · {enq.quotation.id}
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
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onNavigate('support')}
                      className="text-label-md text-primary underline cursor-pointer"
                    >
                      Message Relationship Manager
                    </button>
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
