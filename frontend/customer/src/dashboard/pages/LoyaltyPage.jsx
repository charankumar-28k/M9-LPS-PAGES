import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

export default function LoyaltyPage({ onNavigate }) {
  const [copied, setCopied] = useState(false);
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    let active = true;
    apiFetch('/api/customer/loyalty')
      .then((res) => {
        if (!active) return;
        setBalance(Number(res?.balance || 0));
        setHistory(
          (res?.ledger || []).map((row) => ({
            id: row.reference_id || row.id,
            title: row.description || row.entry_type || 'Loyalty Transaction',
            date: row.created_at ? new Date(row.created_at).toLocaleDateString('en-IN') : '',
            pts: `${Number(row.points_delta || 0) >= 0 ? '+' : ''}${Number(row.points_delta || 0)} pts`,
            status: Number(row.points_delta || 0) >= 0 ? 'Credited' : 'Redeemed',
            targetTab: 'orders',
          }))
        );
      })
      .catch(() => {
        if (!active) return;
        setBalance(0);
        setHistory([]);
      });
    return () => { active = false; };
  }, []);

  const handleCopy = () => {
    navigator.clipboard?.writeText('ANANYA-M9-2001').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Three-Card KPI Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr_1.35fr] gap-5 items-stretch">
        {/* Card 1: Available Points */}
        <article className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.08)] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <span className="text-[12px] font-medium uppercase tracking-wider text-secondary-text">
              Available Points
            </span>
            <span className="w-9 h-9 rounded-full bg-accent-tint/50 border border-[rgba(28,25,23,0.06)] flex items-center justify-center text-gold-deep shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">stars</span>
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <p className="font-headline text-[34px] leading-tight font-semibold text-heading tabular-nums">
                {balance}
              </p>
              <span className="text-[14px] font-semibold text-gold-deep tabular-nums">
                = ₹{balance.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-[13px] text-secondary-text mt-1">
              1 Point = ₹10 on photo products
            </p>
          </div>
          <div className="pt-2 border-t border-[rgba(28,25,23,0.06)] flex items-center justify-between">
            <a
              href="/products/"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-gold-deep hover:text-primary transition-colors whitespace-nowrap"
            >
              <span>Redeem</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </article>

        {/* Card 2: Membership Tier */}
        <article className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.08)] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <span className="text-[12px] font-medium uppercase tracking-wider text-secondary-text">
              Membership Tier
            </span>
            <span className="w-9 h-9 rounded-full bg-accent-tint/50 border border-[rgba(28,25,23,0.06)] flex items-center justify-center text-gold-deep shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">workspace_premium</span>
            </span>
          </div>
          <div>
            <p className="font-headline text-[24px] xl:text-[26px] leading-tight font-semibold text-heading whitespace-nowrap">
              Gold Atelier
            </p>
            <p className="text-[13px] text-secondary-text mt-1">
              Priority editing &amp; complimentary framing
            </p>
          </div>
          <div className="pt-2 border-t border-[rgba(28,25,23,0.06)] flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-secondary-text">
              <span>Platinum Atelier</span>
              <span className="tabular-nums">{balance} / 500 pts</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#EFECE6] overflow-hidden">
              <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, Math.round((balance / 500) * 100))}%` }} />
            </div>
          </div>
        </article>

        {/* Card 3: Referral Card */}
        <article className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.08)] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <span className="text-[12px] font-medium uppercase tracking-wider text-secondary-text">
              Give ₹500, Get ₹1,000 (100 Pts)
            </span>
            <span className="w-9 h-9 rounded-full bg-accent-tint/50 border border-[rgba(28,25,23,0.06)] flex items-center justify-center text-gold-deep shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">card_giftcard</span>
            </span>
          </div>
          <div>
            <p className="font-mono text-[18px] sm:text-[20px] leading-tight font-semibold text-heading tracking-wide whitespace-nowrap">
              ANANYA-M9-2001
            </p>
            <p className="text-[13px] text-secondary-text mt-1">
              Share with friends for their first album or event booking.
            </p>
          </div>
          <div className="pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="self-start inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-state-change cursor-pointer shrink-0"
            >
              {copied ? '✓ Copied' : 'Copy Referral Code'}
            </button>
          </div>
        </article>
      </div>

      {/* Points History */}
      <section className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.08)] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-headline text-[20px] leading-7 font-semibold text-heading tracking-[-0.1px]">
            Points History
          </h2>
          <span className="text-[12px] font-medium text-secondary-text">
            {history.length} transactions
          </span>
        </div>
        <div className="divide-y divide-[rgba(28,25,23,0.06)]">
          {history.length === 0 ? (
            <p className="py-4 text-[13px] text-secondary-text">No loyalty transactions yet.</p>
          ) : history.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate?.(item.targetTab)}
              className="w-full py-3.5 px-2 -mx-2 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-[#F5EFE6]/60 transition-colors cursor-pointer group"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[14px] leading-5 text-heading font-medium group-hover:text-primary transition-colors">
                    {item.title}
                  </p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-success-tint text-on-success-tint text-[11px] font-medium">
                    {item.status}
                  </span>
                </div>
                <p className="text-[12px] leading-4 text-secondary-text mt-0.5 tabular-nums">
                  {item.id} · {item.date}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-success-tint text-on-success-tint text-[12px] font-semibold tabular-nums">
                  {item.pts}
                </span>
                <span className="material-symbols-outlined text-title-sm text-secondary-text group-hover:translate-x-0.5 transition-transform" aria-hidden="true">
                  chevron_right
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Tier & Redemption Summary Strip */}
      <section className="bg-[#F5EFE6]/80 border border-[rgba(28,25,23,0.08)] rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <span className="w-10 h-10 rounded-full bg-[#FCFBF9] border border-[rgba(28,25,23,0.08)] flex items-center justify-center text-gold-deep shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">auto_awesome</span>
          </span>
          <div>
            <h3 className="text-[15px] font-semibold text-heading">
              How Your Atelier Points Apply
            </h3>
            <p className="text-[13px] leading-5 text-secondary-text mt-0.5">
              Redeem points directly at checkout for heirloom albums and framed prints in the{' '}
              <a href="/products/" className="font-medium text-gold-deep hover:underline">
                Products App
              </a>{' '}
              or apply them toward event add-ons in the{' '}
              <a href="/m9/" className="font-medium text-gold-deep hover:underline">
                Events App
              </a>.
            </p>
          </div>
        </div>
        <a
          href="/products/"
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change shrink-0 self-start md:self-center"
        >
          Shop Photo Products
        </a>
      </section>
    </div>
  );
}
