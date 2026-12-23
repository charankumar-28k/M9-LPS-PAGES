import React, { useState } from 'react';
import { useSyncedDashboardData } from '../syncedStore';

const PRODUCT_STAGES = [
  'Order placed',
  'Payment confirmed',
  'Processing',
  'Personalisation',
  'Production',
  'Quality check',
  'Packed',
  'Shipped',
  'Out for delivery',
  'Delivered',
];

// Clearly identified mock data for product orders
const MOCK_ORDERS = [
  {
    id: 'ORD-2026-0841',
    title: 'Heirloom Linen Photo Album',
    date: 'Ordered 28 Nov 2026',
    specs: '40 Pages · Oatmeal Linen · Gold Foil',
    status: 'Personalisation',
    badgeClass: 'bg-warning-tint text-on-warning-tint',
    amount: '₹14,500',
    estimatedDelivery: '14 Dec 2026',
    courier: 'BlueDart Express (Pending Dispatch)',
    trackingId: 'Pending',
    currentStageIndex: 3, // Personalisation
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrBiEy4tHez75ISXtlwXz7EwwSR_kpuaE0KmcCFgOXW3Qf61oJjk1mmO1ZC7fjSeVBIgQamZ3B5Nex1yHlxeHpFDhSfPKFoaT13h6gkp9mXY-bLdX71AqLwe56hOPo5WwW19PWbAMRHxwYUym5nRG0fsiQD9Uuu_t8OLAgLV0m625TxkweGqYH7cz4iCs0oo30EKxEk72kSGVfRIhsPUeypROpuOrjeTdIY1CltKG3f5h1W1_lUFWPZiIThaZX0',
  },
  {
    id: 'ORD-2026-0795',
    title: 'Framed Fine-Art Print (18×24 in)',
    date: 'Ordered 19 Nov 2026',
    specs: 'Warm Oak Frame · Museum Cotton Rag',
    status: 'Shipped',
    badgeClass: 'bg-accent-tint text-on-accent-tint',
    amount: '₹6,800',
    estimatedDelivery: '09 Dec 2026',
    courier: 'BlueDart Air Express',
    trackingId: 'BD-884920144IN',
    currentStageIndex: 7, // Shipped
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrBozO6sfbbzIycp-626mJjP5lpxBhpxzS_5NaaZJ4uPX4ovgdawJiv3UHsnvFoNsxQWzuoZI74Y_BF5BsxLc1PLv1RIVYdozyqc8vG-PpTjErX9KKNLM0crlGA45ntX4mrxmgWlkp0tl-yldFXyRxm_wp0W3fuEtU91YM9RlK1e_SnOzS8eImvre_10qL8wOcF1PvltU0vjks9MyungqNPAuxi-Fu6_kZClN_sqzwks864SVO8gfLNz0CSwdGE',
  },
  {
    id: 'ORD-2026-0610',
    title: 'Custom Desk Photo Calendar 2026',
    date: 'Ordered 02 Oct 2026',
    specs: '12 Months · Matte Archival Paper',
    status: 'Delivered',
    badgeClass: 'bg-success-tint text-on-success-tint',
    amount: '₹1,950',
    estimatedDelivery: 'Delivered on 11 Oct 2026',
    courier: 'Delhivery Surface',
    trackingId: 'DLV-44901283',
    currentStageIndex: 9, // Delivered
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrCpZiEB7IvXxxOS2FpBMhOnJPrpS8vvcaHldSa6pqyyCcsiXwWKWY7uNRwOFKfQ7jH96GJEVjrFtUjoW7VEvX11K99ekck_1RxdMOMMjiwQ2NLikCK-nHmfPHx-1scSH5JLwS_c3T14MlTH9s2kjhmmIylP01Kd0q01ae0FE5Ww3AxyYNqJljlUpPfZcbmSOw3-XZhUsxG8aAjwtqeIeAtRjvSDvHjbPV2GFW4tDnfKZSZm_vHsIDIZ7dQPLNSxvEM',
  },
];

export default function OrdersPage() {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const { orders: syncedOrders } = useSyncedDashboardData();
  const allOrders = [...syncedOrders, ...MOCK_ORDERS].map((ord) => ({
    ...ord,
    img: ord.img?.startsWith('./images/') ? ord.img.replace('./images/', '/products/images/') : ord.img,
  }));

  if (selectedOrder) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedOrder(null)}
            className="inline-flex items-center gap-1.5 text-label-md text-primary hover:text-accent cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
            <span>Back to My Orders</span>
          </button>
          <span className="text-label-sm text-secondary-text">Demo Product Tracker (Mock Data)</span>
        </div>

        {/* E-Commerce Order Summary Header */}
        <section className="bg-surface border border-border-beige rounded-md p-5 sm:p-6 flex flex-col md:flex-row gap-5 justify-between">
          <div className="flex items-center gap-4">
            <img
              src={selectedOrder.img}
              alt={selectedOrder.title}
              className="w-20 h-20 rounded object-cover border border-border-beige shrink-0"
            />
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-label-sm text-secondary-text tabular-nums">{selectedOrder.id}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-label-sm ${selectedOrder.badgeClass}`}>
                  {selectedOrder.status}
                </span>
              </div>
              <h2 className="font-headline text-headline-sm text-heading">{selectedOrder.title}</h2>
              <p className="text-body-sm text-secondary-text">{selectedOrder.specs}</p>
              <p className="text-body-sm text-heading font-medium tabular-nums">{selectedOrder.amount}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-2 border-t md:border-t-0 md:border-l border-border-beige pt-4 md:pt-0 md:pl-6 text-body-sm shrink-0">
            <div>
              <span className="text-label-sm text-secondary-text block">Estimated Delivery</span>
              <span className="text-heading font-medium">{selectedOrder.estimatedDelivery}</span>
            </div>
            <div>
              <span className="text-label-sm text-secondary-text block">Courier Partner</span>
              <span className="text-heading font-medium">{selectedOrder.courier}</span>
            </div>
            <div>
              <span className="text-label-sm text-secondary-text block">Tracking ID</span>
              <span className="text-heading font-medium tabular-nums">{selectedOrder.trackingId}</span>
            </div>
          </div>
        </section>

        {/* Vertical 10-Stage Shipment & Production Tracker (matching Bookings timeline style) */}
        <section className="bg-surface border border-border-beige rounded-md p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-border-beige pb-3">
            <h3 className="font-headline text-headline-sm text-heading">Shipment &amp; Production Tracker</h3>
            <span className="text-label-sm text-secondary-text tabular-nums">
              Stage {selectedOrder.currentStageIndex + 1} of {PRODUCT_STAGES.length}
            </span>
          </div>

          <ol className="flex flex-col">
            {PRODUCT_STAGES.map((stage, idx) => {
              const isCompleted =
                idx < selectedOrder.currentStageIndex ||
                selectedOrder.currentStageIndex === PRODUCT_STAGES.length - 1;
              const isCurrent =
                idx === selectedOrder.currentStageIndex &&
                selectedOrder.currentStageIndex !== PRODUCT_STAGES.length - 1;
              const isLast = idx === PRODUCT_STAGES.length - 1;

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
                        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                          check
                        </span>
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
                    </div>
                    <span className="text-label-sm text-secondary-text shrink-0">
                      {isCompleted ? 'Completed' : isCurrent ? 'In Progress' : 'Upcoming'}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-end">
        <a
          href="/products/"
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">shopping_bag</span>
          <span>Shop Photo Products</span>
        </a>
      </div>
      <div className="flex flex-col gap-gutter-md">
        {allOrders.map((ord) => (
          <article
            key={ord.id}
            onClick={() => setSelectedOrder(ord)}
            className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-accent/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              {ord.img ? (
                <img
                  src={ord.img}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }
                  }}
                  className="w-16 h-16 rounded-2xl object-cover border border-[rgba(28,25,23,0.08)] shrink-0"
                />
              ) : null}
              <span
                style={{ display: ord.img ? 'none' : 'flex' }}
                className="w-16 h-16 rounded-2xl bg-[#F5EFE6] border border-[rgba(28,25,23,0.08)] items-center justify-center text-gold-deep shrink-0"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-title-lg">inventory_2</span>
              </span>
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-label-sm text-secondary-text tabular-nums">{ord.id}</span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap border border-current/25 ${ord.badgeClass}`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true" />
                    {ord.status}
                  </span>
                </div>
                <h2 className="font-headline text-headline-sm text-heading">{ord.title}</h2>
                <p className="text-body-sm text-secondary-text">
                  {ord.date} · {ord.specs}
                </p>
              </div>
            </div>

            <div
              className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-border-beige"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-headline text-title-lg text-heading tabular-nums">{ord.amount}</span>
              <button
                type="button"
                onClick={() => setSelectedOrder(ord)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer shrink-0"
              >
                Track Order
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
