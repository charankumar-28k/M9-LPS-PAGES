import React, { useState } from 'react';

const HISTORY = [
  { id: 'L-104', title: 'Heirloom Linen Photo Album (ORD-2026-0841)', date: '28 Nov 2026', points: '+60' },
  { id: 'L-103', title: 'Framed Fine-Art Print (ORD-2026-0795)', date: '19 Nov 2026', points: '+35' },
  { id: 'L-102', title: 'Wedding & Sangeet Booking (BK-2026-0189)', date: '05 Oct 2026', points: '+150' },
];

export default function LoyaltyPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        <article className="bg-surface border border-border-beige rounded-md p-6 flex flex-col gap-2">
          <span className="text-label-md text-secondary-text">Available Points</span>
          <p className="font-headline text-display-lg text-heading tabular-nums">245</p>
          <span className="text-body-sm text-secondary-text">1 Point = ₹10 on photo products</span>
        </article>

        <article className="bg-surface border border-border-beige rounded-md p-6 flex flex-col gap-2">
          <span className="text-label-md text-secondary-text">Membership Tier</span>
          <p className="font-headline text-headline-lg text-heading">Gold Atelier</p>
          <span className="text-body-sm text-secondary-text">Priority editing &amp; complimentary framing</span>
        </article>

        <article className="bg-sidebar-bg border border-border-beige rounded-md p-6 flex flex-col justify-between gap-3">
          <div>
            <span className="text-label-md text-secondary-text">Refer &amp; Earn 100 Points</span>
            <p className="font-headline text-headline-sm text-heading mt-1">ANANYA-M9-2001</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 rounded bg-accent text-on-accent text-label-md font-semibold self-start cursor-pointer"
          >
            {copied ? 'Code Copied!' : 'Copy Referral Code'}
          </button>
        </article>
      </div>

      <section className="bg-surface border border-border-beige rounded-md p-6 flex flex-col gap-4">
        <h2 className="font-headline text-headline-sm text-heading">Points History</h2>
        <div className="divide-y divide-border-beige">
          {HISTORY.map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-body-md text-heading">{item.title}</p>
                <p className="text-body-sm text-secondary-text">{item.date}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-success-tint text-on-success-tint text-label-md tabular-nums">
                {item.points} pts
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
