import React from 'react';
import { USER_AVATAR } from '../DashboardLayout';
import CustomerAvatar from '../components/CustomerAvatar';
import { useSharedCustomerProfile } from '../../shared/customerProfileStore';
import { useSyncedDashboardData, getRecentActivity } from '../syncedStore';

export default function OverviewPage({ onNavigate }) {
  const { profile } = useSharedCustomerProfile();
  const firstName = (profile?.fullName || 'Ananya').trim().split(/\s+/)[0];
  const { enquiries: syncedEnquiries, orders: syncedOrders, wishlist, cartCount } =
    useSyncedDashboardData();
  const totalEnquiries = 2 + syncedEnquiries.length;
  const totalOrders = 3 + syncedOrders.length;
  const activeOrders = 2 + syncedOrders.filter((o) => o.status !== 'Delivered').length;
  return (
    <>
      {/* Welcome Banner */}
      <section
        style={{ '--dash-i': 0 }}
        className="dash-stagger bg-surface border border-black/[0.04] rounded-3xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center gap-4 sm:gap-5 min-w-0">
          <CustomerAvatar
            src={USER_AVATAR}
            name={profile.fullName}
            sizeClass="w-14 h-14 sm:w-16 sm:h-16"
            textSizeClass="text-[20px]"
            className="border-2 border-accent/30 shadow-xs"
          />
          <div className="flex flex-col gap-1 min-w-0">
            <h2 className="font-headline text-[22px] sm:text-[24px] leading-tight font-semibold text-heading tracking-[-0.2px]">
              Good morning, {firstName}
            </h2>
            <p className="text-[14px] leading-relaxed font-normal text-secondary-text text-pretty max-w-2xl">
              Your Udaipur wedding photography is in editing, and your Heirloom Linen Album is being prepared by our studio team.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
          <a
            href="/m9/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 transition-colors duration-state-change cursor-pointer w-full sm:w-auto"
          >
            Book Any Event
          </a>
          <a
            href="/products/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer w-full sm:w-auto"
          >
            Order Products
          </a>
        </div>
      </section>

      {/* Account Overview Metrics (4 columns) */}
      <section aria-label="Account overview statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
        <article
          style={{ '--dash-i': 1 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-secondary-text">Event Enquiries</span>
            <span className="w-10 h-10 rounded-full bg-accent-tint/45 border border-black/[0.04] flex items-center justify-center text-primary shrink-0 transition-transform duration-200 group-hover:scale-105">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">mail</span>
            </span>
          </div>
          <div className="space-y-1">
            <p className="font-headline text-[30px] sm:text-[34px] leading-tight font-semibold text-heading tabular-nums">{totalEnquiries}</p>
            <p className="text-[13px] font-normal text-secondary-text">
              {syncedEnquiries.length > 0 ? `${syncedEnquiries.length} synced from Events` : '1 quotation shared'}
            </p>
          </div>
        </article>

        <article
          style={{ '--dash-i': 2 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-secondary-text">Confirmed Bookings</span>
            <span className="w-10 h-10 rounded-full bg-accent-tint/45 border border-black/[0.04] flex items-center justify-center text-primary shrink-0 transition-transform duration-200 group-hover:scale-105">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">event_available</span>
            </span>
          </div>
          <div className="space-y-1">
            <p className="font-headline text-[30px] sm:text-[34px] leading-tight font-semibold text-heading tabular-nums">2</p>
            <p className="text-[13px] font-normal text-secondary-text">1 in editing, 1 delivered</p>
          </div>
        </article>

        <article
          style={{ '--dash-i': 3 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-secondary-text">Photo-Product Orders</span>
            <span className="w-10 h-10 rounded-full bg-accent-tint/45 border border-black/[0.04] flex items-center justify-center text-primary shrink-0 transition-transform duration-200 group-hover:scale-105">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">inventory_2</span>
            </span>
          </div>
          <div className="space-y-1">
            <p className="font-headline text-[30px] sm:text-[34px] leading-tight font-semibold text-heading tabular-nums">{totalOrders}</p>
            <p className="text-[13px] font-normal text-secondary-text">
              {activeOrders} active, 1 delivered{cartCount > 0 ? ` · ${cartCount} in cart` : ''}
            </p>
          </div>
        </article>

        <article
          style={{ '--dash-i': 4 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl p-5 flex flex-col justify-between gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-secondary-text">Available Loyalty</span>
            <span className="w-10 h-10 rounded-full bg-accent-tint border border-accent/25 flex items-center justify-center text-on-accent-tint shrink-0 transition-transform duration-200 group-hover:scale-105">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">stars</span>
            </span>
          </div>
          <div className="space-y-1">
            <p className="font-headline text-[30px] sm:text-[34px] leading-tight font-semibold text-heading tabular-nums">245</p>
            <p className="text-[13px] font-normal text-secondary-text">
              Points · {wishlist.length} wishlist saved
            </p>
          </div>
        </article>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left 8 Columns */}
        <div className="lg:col-span-8 flex flex-col gap-5 sm:gap-6">
          {/* Confirmed Bookings */}
          <section className="bg-surface border border-black/[0.04] rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-6 flex flex-col gap-4 shadow-xs">
            <div className="flex items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[19px] sm:text-[20px] leading-7 font-semibold text-heading">Confirmed Event Bookings</h2>
                <p className="text-[13px] leading-5 font-normal text-secondary-text mt-0.5">
                  Only bookings confirmed by your Relationship Manager appear here.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('bookings')}
                className="text-[13px] font-medium text-gold-deep hover:text-primary hover:underline transition-colors shrink-0 whitespace-nowrap cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <article className="dash-card-interactive border border-border-beige rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface hover:border-accent/45">
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12px] font-medium text-secondary-text tabular-nums tracking-wide">BK-2026-0189</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-tint text-on-accent-tint border border-accent/25 text-[11px] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                      Editing in Progress
                    </span>
                  </div>
                  <h3 className="text-[16px] leading-6 font-semibold text-heading">Wedding &amp; Sangeet Coverage</h3>
                  <p className="text-[13px] leading-5 font-normal text-secondary-text">14 Nov 2026 · Taj Lake Palace, Udaipur</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('bookings')}
                  className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[40px] w-full sm:w-auto px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 shrink-0 transition-colors duration-state-change cursor-pointer self-start sm:self-center"
                >
                  View Booking
                </button>
              </article>

              <article className="dash-card-interactive border border-border-beige rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface hover:border-accent/45">
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12px] font-medium text-secondary-text tabular-nums tracking-wide">BK-2025-0914</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-tint text-on-success-tint border border-success/25 text-[11px] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                      Delivered
                    </span>
                  </div>
                  <h3 className="text-[16px] leading-6 font-semibold text-heading">First Birthday Celebration</h3>
                  <p className="text-[13px] leading-5 font-normal text-secondary-text">18 Oct 2025 · Olive Bar &amp; Kitchen, Mehrauli</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('bookings')}
                  className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[40px] w-full sm:w-auto px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 shrink-0 transition-colors duration-state-change cursor-pointer self-start sm:self-center"
                >
                  View Booking
                </button>
              </article>
            </div>
          </section>

          {/* Active Product Orders */}
          <section className="bg-surface border border-black/[0.04] rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-6 flex flex-col gap-4 shadow-xs">
            <div className="flex items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[19px] sm:text-[20px] leading-7 font-semibold text-heading">Active Photo-Product Orders</h2>
                <p className="text-[13px] leading-5 font-normal text-secondary-text mt-0.5">
                  Handcrafted albums, archival prints, and keepsake boxes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="text-[13px] font-medium text-gold-deep hover:text-primary hover:underline transition-colors shrink-0 whitespace-nowrap cursor-pointer"
              >
                View All Orders
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <article className="dash-card-interactive border border-border-beige rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface hover:border-accent/45">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src="./images/products/product-3.jpg"
                    alt="Heirloom Linen Photo Album"
                    className="w-14 h-14 rounded-lg object-cover border border-border-beige shrink-0"
                  />
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] font-medium text-secondary-text tabular-nums tracking-wide">ORD-2026-0841</span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning-tint text-on-warning-tint border border-warning/25 text-[11px] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
                        Design &amp; Editing
                      </span>
                    </div>
                    <h3 className="text-[16px] leading-6 font-semibold text-heading">Heirloom Linen Photo Album</h3>
                    <p className="text-[13px] leading-5 font-normal text-secondary-text">Ordered 28 Nov 2026 · 40 Pages · Oatmeal Linen</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[40px] w-full sm:w-auto px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 shrink-0 transition-colors duration-state-change cursor-pointer self-start sm:self-center"
                >
                  View Order
                </button>
              </article>

              <article className="dash-card-interactive border border-border-beige rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface hover:border-accent/45">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src="./images/products/product-4.jpg"
                    alt="Framed Fine-Art Print"
                    className="w-14 h-14 rounded-lg object-cover border border-border-beige shrink-0"
                  />
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] font-medium text-secondary-text tabular-nums tracking-wide">ORD-2026-0795</span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-tint text-on-accent-tint border border-accent/25 text-[11px] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                        Dispatched
                      </span>
                    </div>
                    <h3 className="text-[16px] leading-6 font-semibold text-heading">Framed Fine-Art Print (18×24 in)</h3>
                    <p className="text-[13px] leading-5 font-normal text-secondary-text">Ordered 19 Nov 2026 · Warm Oak Frame</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[40px] w-full sm:w-auto px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 shrink-0 transition-colors duration-state-change cursor-pointer self-start sm:self-center"
                >
                  View Order
                </button>
              </article>
            </div>
          </section>

          {/* Memories Preview */}
          <section className="bg-surface border border-black/[0.04] rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-6 flex flex-col gap-4 shadow-xs">
            <div className="flex items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-[19px] sm:text-[20px] leading-7 font-semibold text-heading">Completed Memories</h2>
                <p className="text-[13px] leading-5 font-normal text-secondary-text mt-0.5">Your private digital galleries and deliverables.</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('memories')}
                className="text-[13px] font-medium text-gold-deep hover:text-primary hover:underline transition-colors shrink-0 whitespace-nowrap cursor-pointer"
              >
                Open All Galleries
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  title: 'Udaipur Pre-Wedding',
                  count: '148 Photos',
                  img: './images/events/event-2.webp',
                },
                {
                  title: "Vihaan's First Year",
                  count: '86 Photos',
                  img: './images/events/event-3.webp',
                },
                {
                  title: 'Jaipur Golden Hour',
                  count: '42 Photos',
                  img: './images/events/event-1.webp',
                },
              ].map((gallery, idx) => (
                <button
                  key={gallery.title}
                  type="button"
                  onClick={() => onNavigate('memories')}
                  style={{ '--dash-i': idx + 2 }}
                  className="group dash-stagger dash-card-interactive border border-border-beige rounded-lg overflow-hidden hover:border-accent text-left cursor-pointer"
                >
                  <div className="overflow-hidden">
                    <img
                      src={gallery.img}
                      alt={gallery.title}
                      className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="text-[14px] leading-5 font-semibold text-heading truncate">{gallery.title}</p>
                    <p className="text-[12px] leading-4 font-normal text-secondary-text mt-0.5">{gallery.count}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4 Columns */}
        <div className="lg:col-span-4 flex flex-col gap-5 sm:gap-6">
          {/* Loyalty Summary */}
          <section
            style={{ '--dash-i': 4 }}
            className="dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-6 flex flex-col gap-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-[19px] leading-7 font-semibold text-heading">Loyalty &amp; Rewards</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent-tint text-on-accent-tint border border-accent/25 text-[11px] font-medium shrink-0">
                Gold Member
              </span>
            </div>
            <div className="p-4 rounded-lg bg-accent-tint/20 border border-border-beige flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-medium text-secondary-text">Available Balance</p>
                <p className="font-headline text-[28px] leading-tight font-semibold text-heading tabular-nums mt-0.5">245 pts</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('loyalty')}
                className="inline-flex items-center justify-center min-h-[38px] px-4 py-2 rounded-lg bg-accent text-on-accent text-[13px] font-medium hover:bg-gold-hover hover:text-pure-white transition-colors cursor-pointer shrink-0"
              >
                Redeem
              </button>
            </div>
            <p className="text-[13px] leading-relaxed font-normal text-secondary-text">
              32 points expiring on 31 Mar 2027. Redeem on your next album or print order.
            </p>
          </section>

          {/* Recent Activity */}
          <section
            style={{ '--dash-i': 5 }}
            className="dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-6 flex flex-col gap-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-[19px] leading-7 font-semibold text-heading">Recent Activity</h2>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                className="text-[13px] font-medium text-gold-deep hover:text-primary hover:underline transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                See all
              </button>
            </div>
            <ul className="flex flex-col gap-3">
              {getRecentActivity(syncedOrders, syncedEnquiries, 4).map((item, idx, arr) => (
                <li
                  key={item.id}
                  className={idx < arr.length - 1 ? 'pb-3 border-b border-border-beige' : ''}
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(item.actionTab)}
                    className="w-full flex flex-col sm:flex-row sm:items-start justify-between gap-1.5 sm:gap-3 text-left hover:bg-accent-tint/15 p-2 -m-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="material-symbols-outlined text-title-md text-accent mt-0.5 shrink-0" aria-hidden="true">
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] leading-5 font-medium text-heading">{item.title}</p>
                        <p className="text-[12px] leading-4 font-normal text-secondary-text mt-0.5">{item.meta}</p>
                      </div>
                    </div>
                    <span className="text-[12px] font-medium text-secondary-text shrink-0 pl-8 sm:pl-0 sm:mt-0.5">{item.time}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
