import React, { useState } from 'react';

const EVENT_STAGES = [
  'Initial 50% payment received',
  'Shoot team assigned',
  'Inspection',
  'Shoot day / Event day',
  'Editing',
  'Designing',
  'Preparing deliverables',
  'Out for delivery',
  'Delivered',
];

// Clearly identified mock data for confirmed bookings
const MOCK_BOOKINGS = [
  {
    id: 'BK-2026-0189',
    title: 'Wedding & Sangeet Coverage',
    date: '14 Nov 2026',
    venue: 'Taj Lake Palace, Udaipur',
    status: 'Editing in Progress',
    badgeClass: 'bg-accent-tint text-on-accent-tint border border-accent/35',
    package: 'Signature Royal 3-Day Coverage',
    leadPhotographer: 'Vikramaditya Sen',
    advancePaid: true,
    currentStageIndex: 4, // Editing
    stageDetails: [
      { time: '05 Oct 2026, 11:20 AM', note: '50% initial advance (₹72,500) verified by studio.' },
      { time: '12 Oct 2026, 04:15 PM', note: 'Lead Photographer Vikramaditya Sen & 3-member crew assigned.' },
      { time: '10 Nov 2026, 02:00 PM', note: 'Venue lighting & equipment inspection completed at Taj Lake Palace.' },
      { time: '14 Nov 2026 – 16 Nov 2026', note: '3-day wedding & sangeet coverage completed.' },
      { time: '22 Nov 2026 (In Progress)', note: 'RAW culling & colour grading underway by post-production team.' },
      { time: 'Upcoming', note: 'Album layout & highlight reel designing.' },
      { time: 'Upcoming', note: 'Archival box & USB keepsake preparation.' },
      { time: 'Upcoming', note: 'Courier dispatch to your primary address.' },
      { time: 'Upcoming', note: 'Final delivery & sign-off.' },
    ],
  },
  {
    id: 'BK-2025-0914',
    title: 'First Birthday Celebration',
    date: '18 Oct 2025',
    venue: 'Olive Bar & Kitchen, Mehrauli',
    status: 'Delivered',
    badgeClass: 'bg-success-tint text-on-success-tint border border-success/35',
    package: 'Candid Celebration Half-Day',
    leadPhotographer: 'Meera Nair',
    advancePaid: true,
    currentStageIndex: 8, // Delivered
    stageDetails: [
      { time: '01 Oct 2025, 10:05 AM', note: '50% initial advance verified.' },
      { time: '05 Oct 2025, 03:30 PM', note: 'Lead Photographer Meera Nair assigned.' },
      { time: '16 Oct 2025, 01:00 PM', note: 'Venue & gear inspection completed.' },
      { time: '18 Oct 2025, 05:00 PM', note: 'Event coverage completed.' },
      { time: '24 Oct 2025, 06:00 PM', note: 'Photo editing & retouching completed.' },
      { time: '28 Oct 2025, 02:15 PM', note: 'Digital gallery & album layout designed.' },
      { time: '01 Nov 2025, 11:00 AM', note: 'Deliverables packed and ready.' },
      { time: '03 Nov 2025, 09:30 AM', note: 'Out for delivery via studio courier.' },
      { time: '03 Nov 2025, 04:45 PM', note: 'Delivered to B-42, Defence Colony, New Delhi.' },
    ],
  },
  {
    id: 'BK-2026-0240',
    title: 'Silver Jubilee Family Portrait',
    date: '20 Dec 2026',
    venue: 'Memories 9 Atelier, Khan Market',
    status: 'Awaiting 50% Advance',
    badgeClass: 'bg-warning-tint text-on-warning-tint border border-warning/35',
    package: 'Atelier Studio Portrait Session',
    leadPhotographer: 'Pending Assignment',
    advancePaid: false,
    currentStageIndex: -1,
    stageDetails: [],
  },
];

export default function BookingsPage({ onNavigate }) {
  const [selectedBooking, setSelectedBooking] = useState(null);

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
          <span className="text-label-sm text-secondary-text">Demo Event Tracker (Mock Data)</span>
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
          <button
            type="button"
            onClick={() => onNavigate('support')}
            className="px-4 py-2 rounded border border-border-beige text-label-md text-primary hover:bg-sidebar-bg self-start sm:self-center cursor-pointer"
          >
            Contact Studio Team
          </button>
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
                Stage {selectedBooking.currentStageIndex + 1} of {EVENT_STAGES.length}
              </span>
            </div>

            <ol className="flex flex-col">
              {EVENT_STAGES.map((stage, idx) => {
                const isCompleted = idx < selectedBooking.currentStageIndex || selectedBooking.currentStageIndex === EVENT_STAGES.length - 1;
                const isCurrent = idx === selectedBooking.currentStageIndex && selectedBooking.currentStageIndex !== EVENT_STAGES.length - 1;
                const detail = selectedBooking.stageDetails[idx] || { time: 'Upcoming', note: 'Scheduled' };
                const isLast = idx === EVENT_STAGES.length - 1;

                return (
                  <li key={stage} className="relative flex gap-4 pb-6 last:pb-0">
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
                          {stage}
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
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md">
        {MOCK_BOOKINGS.map((bk) => (
          <article
            key={bk.id}
            onClick={() => setSelectedBooking(bk)}
            className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-5 sm:p-gutter-lg flex flex-col gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-accent/40 transition-colors cursor-pointer"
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
                    ? `Stage ${bk.currentStageIndex + 1} of ${EVENT_STAGES.length} (${EVENT_STAGES[bk.currentStageIndex]})`
                    : 'Activates after 50% advance'}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
