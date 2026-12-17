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

export default function EnquiriesPage({ onNavigate }) {
  const [selectedId, setSelectedId] = useState(null);
  const { enquiries: syncedEnquiries } = useSyncedDashboardData();
  const allEnquiries = [...syncedEnquiries, ...BASE_ENQUIRIES];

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
                <div className="pt-4 border-t border-border-beige grid grid-cols-1 sm:grid-cols-3 gap-4 text-body-sm">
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
                  <div className="sm:col-span-3 flex justify-end">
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
