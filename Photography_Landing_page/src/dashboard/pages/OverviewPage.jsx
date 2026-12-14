import React from 'react';
import { USER_AVATAR } from '../DashboardLayout';
import { useSyncedDashboardData } from '../syncedStore';

export default function OverviewPage({ onNavigate }) {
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
        className="dash-stagger bg-surface border border-border-beige rounded-md p-5 sm:p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-gutter-lg"
      >
        <div className="flex items-center gap-4 sm:gap-gutter-md">
          <img
            src={USER_AVATAR}
            alt="Ananya Sharma"
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border border-border-beige shrink-0"
          />
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-heading">Good morning, Ananya</h2>
            <p className="text-body-sm sm:text-body-md text-secondary-text text-pretty">
              Your Udaipur wedding photography is in editing, and your Heirloom Linen Album is being prepared by our studio team.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <a
            href="/m9/"
            className="px-4 py-2.5 rounded bg-surface text-primary border border-border-beige text-label-md hover:bg-sidebar-bg active:scale-[0.98] transition-all duration-state-change cursor-pointer"
          >
            Book Any Event
          </a>
          <a
            href="/products/"
            className="px-4 py-2.5 rounded bg-accent text-on-accent border border-accent text-label-md hover:bg-warning-tint active:scale-[0.98] transition-all duration-state-change cursor-pointer"
          >
            Order Products
          </a>
        </div>
      </section>

      {/* Account Overview Metrics (4 columns) */}
      <section aria-label="Account overview statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-gutter-lg items-stretch">
        <article
          style={{ '--dash-i': 1 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-border-beige rounded-md p-4 sm:p-gutter-lg flex flex-col justify-between gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-secondary-text">Event Enquiries</span>
            <span className="w-9 h-9 rounded bg-sidebar-bg border border-border-beige flex items-center justify-center text-primary shrink-0 transition-transform duration-200 group-hover:scale-110">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">mail</span>
            </span>
          </div>
          <div>
            <p className="font-headline text-display-lg-mobile sm:text-display-lg text-heading tabular-nums">{totalEnquiries}</p>
            <p className="text-body-sm text-secondary-text">
              {syncedEnquiries.length > 0 ? `${syncedEnquiries.length} synced from Events` : '1 quotation shared'}
            </p>
          </div>
        </article>

        <article
          style={{ '--dash-i': 2 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-border-beige rounded-md p-4 sm:p-gutter-lg flex flex-col justify-between gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-secondary-text">Confirmed Bookings</span>
            <span className="w-9 h-9 rounded bg-sidebar-bg border border-border-beige flex items-center justify-center text-primary shrink-0 transition-transform duration-200 group-hover:scale-110">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">event_available</span>
            </span>
          </div>
          <div>
            <p className="font-headline text-display-lg-mobile sm:text-display-lg text-heading tabular-nums">2</p>
            <p className="text-body-sm text-secondary-text">1 in editing, 1 delivered</p>
          </div>
        </article>

        <article
          style={{ '--dash-i': 3 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-border-beige rounded-md p-4 sm:p-gutter-lg flex flex-col justify-between gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-secondary-text">Photo-Product Orders</span>
            <span className="w-9 h-9 rounded bg-sidebar-bg border border-border-beige flex items-center justify-center text-primary shrink-0 transition-transform duration-200 group-hover:scale-110">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">inventory_2</span>
            </span>
          </div>
          <div>
            <p className="font-headline text-display-lg-mobile sm:text-display-lg text-heading tabular-nums">{totalOrders}</p>
            <p className="text-body-sm text-secondary-text">
              {activeOrders} active, 1 delivered{cartCount > 0 ? ` · ${cartCount} in cart` : ''}
            </p>
          </div>
        </article>

        <article
          style={{ '--dash-i': 4 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-border-beige rounded-md p-4 sm:p-gutter-lg flex flex-col justify-between gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md text-secondary-text">Available Loyalty</span>
            <span className="w-9 h-9 rounded bg-accent-tint border border-border-beige flex items-center justify-center text-on-accent-tint shrink-0 transition-transform duration-200 group-hover:scale-110">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">stars</span>
            </span>
          </div>
          <div>
            <p className="font-headline text-display-lg-mobile sm:text-display-lg text-heading tabular-nums">245</p>
            <p className="text-body-sm text-secondary-text">
              Points · {wishlist.length} wishlist saved
            </p>
          </div>
        </article>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left 8 Columns */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Confirmed Bookings */}
          <section className="bg-surface border border-border-beige rounded-md p-5 sm:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-sm text-heading">Confirmed Event Bookings</h2>
                <p className="text-body-sm text-secondary-text">
                  Only bookings confirmed by your Relationship Manager appear here.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('bookings')}
                className="text-label-md text-primary hover:text-accent transition-colors shrink-0 cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <article className="dash-card-interactive border border-border-beige rounded p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-label-sm text-secondary-text tabular-nums">BK-2026-0189</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-accent-tint text-on-accent-tint text-label-sm">
                      Editing in Progress
                    </span>
                  </div>
                  <h3 className="text-title-md text-heading">Wedding &amp; Sangeet Coverage</h3>
                  <p className="text-body-sm text-secondary-text">14 Nov 2026 · Taj Lake Palace, Udaipur</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('bookings')}
                  className="px-4 py-2.5 rounded bg-surface text-primary border border-border-beige text-label-md hover:bg-sidebar-bg shrink-0 transition-colors duration-state-change cursor-pointer self-start sm:self-center"
                >
                  View Booking
                </button>
              </article>

              <article className="dash-card-interactive border border-border-beige rounded p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-label-sm text-secondary-text tabular-nums">BK-2025-0914</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-success-tint text-on-success-tint text-label-sm">
                      Delivered
                    </span>
                  </div>
                  <h3 className="text-title-md text-heading">First Birthday Celebration</h3>
                  <p className="text-body-sm text-secondary-text">18 Oct 2025 · Olive Bar &amp; Kitchen, Mehrauli</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('bookings')}
                  className="px-4 py-2.5 rounded bg-surface text-primary border border-border-beige text-label-md hover:bg-sidebar-bg shrink-0 transition-colors duration-state-change cursor-pointer self-start sm:self-center"
                >
                  View Booking
                </button>
              </article>
            </div>
          </section>

          {/* Active Product Orders */}
          <section className="bg-surface border border-border-beige rounded-md p-5 sm:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-sm text-heading">Active Photo-Product Orders</h2>
                <p className="text-body-sm text-secondary-text">
                  Handcrafted albums, archival prints, and keepsake boxes.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="text-label-md text-primary hover:text-accent transition-colors shrink-0 cursor-pointer"
              >
                View All Orders
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <article className="dash-card-interactive border border-border-beige rounded p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  <img
                    src="https://lh3.googleusercontent.com/aida/ALJJyrBiEy4tHez75ISXtlwXz7EwwSR_kpuaE0KmcCFgOXW3Qf61oJjk1mmO1ZC7fjSeVBIgQamZ3B5Nex1yHlxeHpFDhSfPKFoaT13h6gkp9mXY-bLdX71AqLwe56hOPo5WwW19PWbAMRHxwYUym5nRG0fsiQD9Uuu_t8OLAgLV0m625TxkweGqYH7cz4iCs0oo30EKxEk72kSGVfRIhsPUeypROpuOrjeTdIY1CltKG3f5h1W1_lUFWPZiIThaZX0"
                    alt="Heirloom Linen Photo Album"
                    className="w-14 h-14 rounded object-cover border border-border-beige shrink-0"
                  />
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-label-sm text-secondary-text tabular-nums">ORD-2026-0841</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-warning-tint text-on-warning-tint text-label-sm">
                        Design &amp; Editing
                      </span>
                    </div>
                    <h3 className="text-title-md text-heading">Heirloom Linen Photo Album</h3>
                    <p className="text-body-sm text-secondary-text">Ordered 28 Nov 2026 · 40 Pages · Oatmeal Linen</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="px-4 py-2.5 rounded bg-accent text-on-accent border border-accent text-label-md hover:bg-warning-tint shrink-0 transition-colors duration-state-change cursor-pointer self-start sm:self-center"
                >
                  View Order
                </button>
              </article>

              <article className="dash-card-interactive border border-border-beige rounded p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  <img
                    src="https://lh3.googleusercontent.com/aida/ALJJyrBozO6sfbbzIycp-626mJjP5lpxBhpxzS_5NaaZJ4uPX4ovgdawJiv3UHsnvFoNsxQWzuoZI74Y_BF5BsxLc1PLv1RIVYdozyqc8vG-PpTjErX9KKNLM0crlGA45ntX4mrxmgWlkp0tl-yldFXyRxm_wp0W3fuEtU91YM9RlK1e_SnOzS8eImvre_10qL8wOcF1PvltU0vjks9MyungqNPAuxi-Fu6_kZClN_sqzwks864SVO8gfLNz0CSwdGE"
                    alt="Framed Fine-Art Print"
                    className="w-14 h-14 rounded object-cover border border-border-beige shrink-0"
                  />
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-label-sm text-secondary-text tabular-nums">ORD-2026-0795</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-accent-tint text-on-accent-tint text-label-sm">
                        Dispatched
                      </span>
                    </div>
                    <h3 className="text-title-md text-heading">Framed Fine-Art Print (18×24 in)</h3>
                    <p className="text-body-sm text-secondary-text">Ordered 19 Nov 2026 · Warm Oak Frame</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  className="px-4 py-2.5 rounded bg-surface text-primary border border-border-beige text-label-md hover:bg-sidebar-bg shrink-0 transition-colors duration-state-change cursor-pointer self-start sm:self-center"
                >
                  View Order
                </button>
              </article>
            </div>
          </section>

          {/* Memories Preview */}
          <section className="bg-surface border border-border-beige rounded-md p-5 sm:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-headline text-headline-sm text-heading">Completed Memories</h2>
                <p className="text-body-sm text-secondary-text">Your private digital galleries and deliverables.</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('memories')}
                className="text-label-md text-primary hover:text-accent transition-colors shrink-0 cursor-pointer"
              >
                Open All Galleries
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {[
                {
                  title: 'Udaipur Pre-Wedding',
                  count: '148 Photos',
                  img: 'https://lh3.googleusercontent.com/aida/ALJJyrBNt2z6gLCkE_Ve3rUVsvCRG61HV1-U975nwMJjfeINur_wdRKa0nD8S99-MBvJA-G5U9ObiEuppJpK-DME4xsE93W4mWbXURTeCPgA_8iftTtkp1-wMvB3QUrOwbGFH1t9vSbkQdpje0sr7e3osVcABx_ZCmE2jQJIO0l7NogOAAQavjha9vFfWlTHm1fUYcp0hEFZetIvXW3888ShghR8nolUQUU7X0TIO9Y1RyNGPy2ymncaBZUFL9FxLqa3gQ',
                },
                {
                  title: "Vihaan's First Year",
                  count: '86 Photos',
                  img: 'https://lh3.googleusercontent.com/aida/ALJJyrDUW-Smka6ujrx6OTL2H6m7GXzOkVswPTgFOoYasN8xjLm07gdEPnVezj7eFe83iKGjMneiTIQ6odv6oXm4mW5u_zree2UgQ1XFs07Z9vhahkNez4e0YjT0EkCw6WD-Uvhb3Hdocq0Hl6rhCRd9dLukk_cLd90Kwg7giDHuxX5XTc-nCs4nWf1_YYMKwrWL2T6rrWc_6YSmoo_a2ePKmJewETAgEIixXfbUcAREhYb5l4PPSffJz6jTLqSCVQ',
                },
                {
                  title: 'Jaipur Golden Hour',
                  count: '42 Photos',
                  img: 'https://lh3.googleusercontent.com/aida/ALJJyrDq2F2Yo7ki1iWR47UTkAWH7oNoJQAX20JUr7L9EPzMqHWMNl1eyL8e33PIwbepx6-k0vh99fXg1uREdZxSNIiK5bbX7DHz3DutOA02EAAQuXG_3b0VvD725gP1Mm3T4iaXsn_RCmBndd3XI2qYohodpb1R2n-nw-c-DhoC4ZgIpZG_58ddLE1DD0_Gm8UBLSX2drMrdviTzbpQwXT21gCt9GF5qvIp31Do66Q2Oye27KXEE3VdAWSqTkeGXEymV70iaQ',
                },
              ].map((gallery, idx) => (
                <button
                  key={gallery.title}
                  type="button"
                  onClick={() => onNavigate('memories')}
                  style={{ '--dash-i': idx + 2 }}
                  className="group dash-stagger dash-card-interactive border border-border-beige rounded overflow-hidden hover:border-accent text-left cursor-pointer"
                >
                  <div className="overflow-hidden">
                    <img
                      src={gallery.img}
                      alt={gallery.title}
                      className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <p className="text-title-sm text-heading truncate">{gallery.title}</p>
                    <p className="text-body-sm text-secondary-text">{gallery.count}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4 Columns */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
          {/* Loyalty Summary */}
          <section
            style={{ '--dash-i': 4 }}
            className="dash-stagger dash-card-interactive bg-surface border border-border-beige rounded-md p-5 sm:p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-heading">Loyalty &amp; Rewards</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-accent-tint text-on-accent-tint text-label-sm">
                Gold Member
              </span>
            </div>
            <div className="p-4 rounded bg-sidebar-bg border border-border-beige flex items-center justify-between">
              <div>
                <p className="text-label-sm text-secondary-text">Available Balance</p>
                <p className="font-headline text-headline-lg text-heading tabular-nums">245 pts</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('loyalty')}
                className="px-3 py-2 rounded bg-accent text-on-accent text-label-md hover:bg-warning-tint transition-colors cursor-pointer"
              >
                Redeem
              </button>
            </div>
            <p className="text-body-sm text-secondary-text">
              32 points expiring on 31 Mar 2027. Redeem on your next album or print order.
            </p>
          </section>

          {/* Recent Activity */}
          <section
            style={{ '--dash-i': 5 }}
            className="dash-stagger dash-card-interactive bg-surface border border-border-beige rounded-md p-5 sm:p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-heading">Recent Activity</h2>
              <button
                type="button"
                onClick={() => onNavigate('notifications')}
                className="text-label-md text-primary hover:text-accent transition-colors cursor-pointer"
              >
                See all
              </button>
            </div>
            <ul className="flex flex-col gap-3">
              <li className="flex items-start gap-3 pb-3 border-b border-border-beige">
                <span className="material-symbols-outlined text-title-md text-accent mt-0.5" aria-hidden="true">
                  auto_awesome
                </span>
                <div>
                  <p className="text-body-sm text-heading">Udaipur Wedding photos moved to Colour Grading</p>
                  <p className="text-label-sm text-secondary-text">2 hours ago</p>
                </div>
              </li>
              <li className="flex items-start gap-3 pb-3 border-b border-border-beige">
                <span className="material-symbols-outlined text-title-md text-primary mt-0.5" aria-hidden="true">
                  local_shipping
                </span>
                <div>
                  <p className="text-body-sm text-heading">Framed Fine-Art Print dispatched via BlueDart</p>
                  <p className="text-label-sm text-secondary-text">Yesterday</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-title-md text-success mt-0.5" aria-hidden="true">
                  stars
                </span>
                <div>
                  <p className="text-body-sm text-heading">Earned +60 Loyalty Points from ORD-2026-0841</p>
                  <p className="text-label-sm text-secondary-text">28 Nov 2026</p>
                </div>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
