import React, { useCallback, useEffect, useState } from 'react';
import { USER_AVATAR } from '../DashboardLayout';
import CustomerAvatar from '../components/CustomerAvatar';
import { useSharedCustomerProfile } from '../../shared/customerProfileStore';
import { supabase } from '../../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient';
import { REALTIME_TABLES } from '../../../../../shared/realtime/realtimeConfig';
import { useRealtimeSubscription } from '../../../../../shared/realtime/useRealtimeSubscription';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

function buildRecentActivity(orders = [], enquiries = [], limit = 4) {
  const items = [];
  for (const o of orders) {
    items.push({
      id: `order-${o.id}`,
      actionTab: 'orders',
      icon: 'inventory_2',
      title: o.order_number || 'Product Order',
      meta: `${o.fulfilment_status || 'Order placed'} · ₹${Number(o.total_amount || 0).toLocaleString('en-IN')}`,
      time: o.placed_at ? new Date(o.placed_at).toLocaleDateString('en-IN') : '',
      sortAt: o.placed_at || o.created_at || '',
    });
  }
  for (const e of enquiries) {
    items.push({
      id: `enq-${e.id}`,
      actionTab: 'enquiries',
      icon: 'event_note',
      title: e.event_name || e.enquiry_number || 'Event Enquiry',
      meta: e.status || 'New',
      time: e.created_at ? new Date(e.created_at).toLocaleDateString('en-IN') : '',
      sortAt: e.created_at || '',
    });
  }
  return items.sort((a, b) => new Date(b.sortAt || 0) - new Date(a.sortAt || 0)).slice(0, limit);
}

export default function OverviewPage({ onNavigate }) {
  const { profile } = useSharedCustomerProfile();
  const firstName = (profile?.fullName || 'Customer').trim().split(/\s+/)[0];
  const [enquiries, setEnquiries] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [galleries, setGalleries] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);

  const loadOverview = useCallback(() => {
    Promise.all([
      apiFetch('/api/customer/event-enquiries').catch(() => ({ enquiries: [] })),
      apiFetch('/api/customer/event-bookings').catch(() => ({ bookings: [] })),
      apiFetch('/api/customer/product-orders').catch(() => ({ orders: [] })),
      apiFetch('/api/customer/galleries').catch(() => ({ galleries: [] })),
      apiFetch('/api/customer/cart').catch(() => ({ items: [] })),
      apiFetch('/api/customer/loyalty').catch(() => ({ balance: 0 })),
    ]).then(([enqRes, bkgRes, ordRes, galRes, cartRes, loyRes]) => {
      setEnquiries(enqRes?.enquiries || []);
      setBookings(bkgRes?.bookings || []);
      setOrders(ordRes?.orders || []);
      setGalleries(galRes?.galleries || []);
      setCartCount((cartRes?.items || []).reduce((sum, i) => sum + Number(i.quantity || 1), 0));
      setLoyaltyPoints(Number(loyRes?.balance || 0));
    });
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'customer-overview',
    scope: 'customer',
    subscriptions: [
      { table: REALTIME_TABLES.EVENT_ENQUIRIES },
      { table: REALTIME_TABLES.EVENT_BOOKINGS },
      { table: REALTIME_TABLES.PRODUCT_ORDERS },
      { table: REALTIME_TABLES.NOTIFICATIONS },
    ],
    onInvalidate: loadOverview,
  });

  const totalEnquiries = enquiries.length;
  const totalBookings = bookings.length;
  const totalOrders = orders.length;
  const deliveredOrders = orders.filter((o) => o.fulfilment_status === 'Delivered').length;
  const activeOrders = totalOrders - deliveredOrders;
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
              {totalEnquiries > 0 || totalBookings > 0 || totalOrders > 0
                ? `You have ${totalEnquiries} event enquir${totalEnquiries === 1 ? 'y' : 'ies'}, ${totalBookings} confirmed booking${totalBookings === 1 ? '' : 's'}, and ${totalOrders} product order${totalOrders === 1 ? '' : 's'}.`
                : 'Welcome to Memories 9. Submit an event enquiry or explore handcrafted photo products to get started.'}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 shrink-0 w-full md:w-auto">
          <a
            href="/m9/"
            className="inline-flex items-center justify-center min-h-[42px] px-3 sm:px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 transition-colors duration-state-change cursor-pointer"
          >
            Book Any Event
          </a>
          <a
            href="/products/"
            className="inline-flex items-center justify-center min-h-[42px] px-3 sm:px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer"
          >
            Order Products
          </a>
        </div>
      </section>

      {/* Account Overview Metrics (2x2 grid on mobile, 4 columns on desktop) */}
      <section aria-label="Account overview statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch">
        <article
          style={{ '--dash-i': 1 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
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
              {totalEnquiries > 0 ? `${totalEnquiries} enquiry record${totalEnquiries === 1 ? '' : 's'}` : 'No enquiries yet'}
            </p>
          </div>
        </article>

        <article
          style={{ '--dash-i': 2 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-secondary-text">Confirmed Bookings</span>
            <span className="w-10 h-10 rounded-full bg-accent-tint/45 border border-black/[0.04] flex items-center justify-center text-primary shrink-0 transition-transform duration-200 group-hover:scale-105">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">event_available</span>
            </span>
          </div>
          <div className="space-y-1">
            <p className="font-headline text-[30px] sm:text-[34px] leading-tight font-semibold text-heading tabular-nums">{totalBookings}</p>
            <p className="text-[13px] font-normal text-secondary-text">
              {totalBookings > 0 ? `${totalBookings} active/completed` : 'No confirmed bookings yet'}
            </p>
          </div>
        </article>

        <article
          style={{ '--dash-i': 3 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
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
              {activeOrders} active, {deliveredOrders} delivered{cartCount > 0 ? ` · ${cartCount} in cart` : ''}
            </p>
          </div>
        </article>

        <article
          style={{ '--dash-i': 4 }}
          className="group dash-stagger dash-card-interactive bg-surface border border-black/[0.04] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3 sm:gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-medium text-secondary-text">Available Loyalty</span>
            <span className="w-10 h-10 rounded-full bg-accent-tint border border-accent/25 flex items-center justify-center text-on-accent-tint shrink-0 transition-transform duration-200 group-hover:scale-105">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">stars</span>
            </span>
          </div>
          <div className="space-y-1">
            <p className="font-headline text-[30px] sm:text-[34px] leading-tight font-semibold text-heading tabular-nums">{loyaltyPoints}</p>
            <p className="text-[13px] font-normal text-secondary-text">
              Points available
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
              {bookings.length === 0 ? (
                <div className="border border-border-beige rounded-lg p-5 text-[13px] text-secondary-text">
                  No confirmed event bookings yet.
                </div>
              ) : bookings.slice(0, 2).map((bk) => (
                <article key={bk.id} className="dash-card-interactive border border-border-beige rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface hover:border-accent/45">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12px] font-medium text-secondary-text tabular-nums tracking-wide">{bk.booking_number || bk.id}</span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-tint text-on-accent-tint border border-accent/25 text-[11px] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
                        {bk.booking_status || 'Booking Confirmed'}
                      </span>
                    </div>
                    <h3 className="text-[16px] leading-6 font-semibold text-heading">{bk.event_name || 'Event Booking'}</h3>
                    <p className="text-[13px] leading-5 font-normal text-secondary-text">{bk.event_date || 'Date TBD'} · {bk.venue_name || bk.venue_city || 'Venue TBD'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('bookings')}
                    className="inline-flex items-center justify-center min-h-[38px] px-4 sm:px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 shrink-0 transition-colors duration-state-change cursor-pointer self-end sm:self-center"
                  >
                    View Booking
                  </button>
                </article>
              ))}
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
              {orders.length === 0 ? (
                <div className="border border-border-beige rounded-lg p-5 text-[13px] text-secondary-text">
                  No product orders yet.
                </div>
              ) : orders.slice(0, 2).map((o) => {
                const firstItem = (o.product_order_items || [])[0];
                return (
                  <article key={o.id} className="dash-card-interactive border border-border-beige rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface hover:border-accent/45">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[12px] font-medium text-secondary-text tabular-nums tracking-wide">{o.order_number || o.id}</span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning-tint text-on-warning-tint border border-warning/25 text-[11px] font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true" />
                            {o.fulfilment_status || 'Order placed'}
                          </span>
                        </div>
                        <h3 className="text-[16px] leading-6 font-semibold text-heading">{firstItem?.product_name || 'Custom Product Order'}</h3>
                        <p className="text-[13px] leading-5 font-normal text-secondary-text">
                          {o.placed_at ? `Ordered ${new Date(o.placed_at).toLocaleDateString('en-IN')}` : ''} · ₹{Number(o.total_amount || 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('orders')}
                      className="inline-flex items-center justify-center min-h-[38px] px-4 sm:px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 shrink-0 transition-colors duration-state-change cursor-pointer self-end sm:self-center"
                    >
                      View Order
                    </button>
                  </article>
                );
              })}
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
            {galleries.length === 0 ? (
              <div className="border border-border-beige rounded-lg p-5 text-[13px] text-secondary-text">
                No released galleries yet. Your event photography galleries will appear here once published.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {galleries.slice(0, 3).map((gallery, idx) => (
                  <button
                    key={gallery.id}
                    type="button"
                    onClick={() => onNavigate('memories')}
                    style={{ '--dash-i': idx + 2 }}
                    className="group dash-stagger dash-card-interactive border border-border-beige rounded-lg overflow-hidden hover:border-accent text-left cursor-pointer"
                  >
                    <div className="p-3.5">
                      <p className="text-[14px] leading-5 font-semibold text-heading truncate">{gallery.title}</p>
                      <p className="text-[12px] leading-4 font-normal text-secondary-text mt-0.5">{gallery.photo_count || 0} Photos</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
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
                <p className="font-headline text-[28px] leading-tight font-semibold text-heading tabular-nums mt-0.5">{loyaltyPoints} pts</p>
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
              {buildRecentActivity(orders, enquiries, 4).length === 0 ? (
                <li className="text-[13px] text-secondary-text py-2">No recent activity yet.</li>
              ) : buildRecentActivity(orders, enquiries, 4).map((item, idx, arr) => (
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
