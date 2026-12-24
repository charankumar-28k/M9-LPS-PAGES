import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient';
import { useRealtimeSubscription } from '../../../../../shared/realtime/useRealtimeSubscription';
import { REALTIME_TABLES } from '../../../../../shared/realtime/realtimeConfig';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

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

export default function OrdersPage() {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [remoteOrders, setRemoteOrders] = useState([]);

  const loadOrders = useCallback(() => {
    apiFetch('/api/customer/product-orders')
      .then((res) => {
        const mapped = (res?.orders || []).map((o) => {
          const firstItem = (o.product_order_items || [])[0];
          const delivery = Array.isArray(o.deliveries) ? o.deliveries[0] : o.deliveries;
          return {
            id: o.order_number || o.id,
            title: firstItem?.product_name || 'Custom Product Order',
            date: o.placed_at ? new Date(o.placed_at).toLocaleDateString('en-IN') : '',
            specs: firstItem?.specs || o.delivery_method || '',
            status: o.fulfilment_status || 'Order placed',
            badgeClass:
              o.fulfilment_status === 'Delivered'
                ? 'bg-success-tint text-on-success-tint'
                : 'bg-warning-tint text-on-warning-tint',
            amount: `₹${Number(o.total_amount || 0).toLocaleString('en-IN')}`,
            estimatedDelivery: delivery?.estimated_delivery || o.estimated_delivery || 'Pending',
            courier: delivery?.courier || 'Pending Dispatch',
            trackingId: delivery?.tracking_id || 'Pending',
            currentStageIndex: Number(o.current_stage_index || 0),
            img: '/products/images/album-cover.jpg',
          };
        });
        setRemoteOrders(mapped);
      })
      .catch(() => setRemoteOrders([]));
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'customer-orders',
    scope: 'customer',
    subscriptions: [
      { table: REALTIME_TABLES.PRODUCT_ORDERS },
      { table: REALTIME_TABLES.PRODUCT_ORDER_PROGRESS },
    ],
    onInvalidate: loadOrders,
  });

  const allOrders = remoteOrders;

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
