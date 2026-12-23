import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  IndianRupee,
  Package,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_PRODUCT_MANAGERS, PM_PRODUCT_STAGES } from '../data/pmData';
import { downloadOrderZipFile } from '../utils/zipBuilder';

function getPmRecord(user) {
  let list = DEFAULT_PRODUCT_MANAGERS;
  try {
    const raw = localStorage.getItem('m9_product_managers');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) list = parsed;
    }
  } catch {
    list = DEFAULT_PRODUCT_MANAGERS;
  }
  const email = (user?.email || '').toLowerCase();
  const name = (user?.name || '').toLowerCase();
  return (
    list.find(
      (p) =>
        (p.email && p.email.toLowerCase() === email) ||
        (p.name && p.name.toLowerCase() === name)
    ) || list[0]
  );
}

export default function PmDashboardPage() {
  const { pmOrders, searchQuery } = useApp();
  const { user } = useAuth();
  const pmRecord = useMemo(() => getPmRecord(user), [user]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return pmOrders;
    return pmOrders.filter(
      (o) =>
        (o.orderId || '').toLowerCase().includes(q) ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.title || '').toLowerCase().includes(q) ||
        (o.city || '').toLowerCase().includes(q)
    );
  }, [pmOrders, searchQuery]);

  const metrics = useMemo(() => {
    const inProduction = pmOrders.filter((o) => (o.currentStageIndex ?? 0) < 7).length;
    const dispatched = pmOrders.filter(
      (o) => (o.currentStageIndex ?? 0) >= 7 && (o.currentStageIndex ?? 0) < 9
    ).length;
    const delivered = pmOrders.filter((o) => (o.currentStageIndex ?? 0) >= 9).length;

    return [
      {
        title: 'Total Product Orders',
        subtitle: 'Active keepsake pipeline',
        value: String(pmOrders.length),
        badge: 'Orders Queue',
        icon: Package,
        cardClass: 'bg-[#E8F0FE] border-[#C6DAF9]',
        textClass: 'text-[#1E4B94]',
        to: '/pm-orders',
      },
      {
        title: 'In Production & QC',
        subtitle: 'Personalisation, printing & checks',
        value: String(inProduction),
        badge: 'Studio Floor',
        icon: ClipboardCheck,
        cardClass: 'bg-[#FFF3D8] border-[#F0D999]',
        textClass: 'text-[#956716]',
        to: '/pm-production',
      },
      {
        title: 'Dispatched / In Transit',
        subtitle: 'Shipped & out for delivery',
        value: String(dispatched),
        badge: `${delivered} Delivered`,
        icon: Truck,
        cardClass: 'bg-[#DDF3E5] border-[#B7E4C7]',
        textClass: 'text-[#176B42]',
        to: '/pm-deliveries',
      },
      {
        title: 'Delivered Revenue',
        subtitle: `${pmRecord?.deliveredThisMonth || 0} keepsakes this month`,
        value: pmRecord?.totalRevenue || '₹4,85,000',
        badge: `${pmRecord?.deliveredThisWeek || 0} This Week`,
        icon: IndianRupee,
        cardClass: 'bg-white border-[#E5E7EB]',
        textClass: 'text-[#252525]',
        to: '/pm-deliveries',
      },
    ];
  }, [pmOrders, pmRecord]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        {metrics.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.to}
              className={`rounded-lg border p-gutter-lg flex flex-col justify-between gap-gutter-sm shadow-sm transition-transform hover:-translate-y-0.5 ${card.cardClass}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className={`font-label text-label-md font-semibold ${card.textClass}`}>
                    {card.title}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                    {card.subtitle}
                  </p>
                </div>
                <span className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center shrink-0">
                  <Icon className={`w-5 h-5 ${card.textClass}`} />
                </span>
              </div>
              <div className="flex items-end justify-between gap-2 pt-2">
                <span className={`font-headline text-headline-lg tabular-nums ${card.textClass}`}>
                  {card.value}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/80 text-label-sm font-medium text-light-on-surface">
                  {card.badge}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Main Split: Active Keepsake Orders + Recent PM Deliveries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <section className="lg:col-span-7 bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-light-outline pb-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Active Product Orders
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Live photo albums, framed prints, and keepsake fulfillment status
              </p>
            </div>
            <Link
              to="/pm-orders"
              className="font-label text-label-md text-champagne-gold-deep hover:underline"
            >
              Manage All →
            </Link>
          </div>

          <div className="flex flex-col divide-y divide-light-outline">
            {filteredOrders.slice(0, 5).map((ord) => {
              const stageIdx = ord.currentStageIndex ?? 1;
              const pct = Math.round(((stageIdx + 1) / PM_PRODUCT_STAGES.length) * 100);
              return (
                <div key={ord.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-label text-label-sm text-champagne-gold-deep">
                        {ord.orderId}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {ord.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {ord.customerName} · {ord.city} · {ord.amount}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {((Array.isArray(ord.uploadedPhotos) && ord.uploadedPhotos.length > 0) || ord.orderZip) && (
                        <button
                          type="button"
                          onClick={() => downloadOrderZipFile(ord)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F3E5D0] text-[#3F2512] font-label text-label-sm font-semibold hover:bg-champagne-gold hover:text-white transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          ZIP ({(ord.uploadedPhotos || []).length})
                        </button>
                      )}
                      <span className="px-3 py-1 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm">
                        {ord.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-light-surface-container-high overflow-hidden">
                      <div
                        className="h-full rounded-full bg-champagne-gold transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      Stage {stageIdx + 1}/{PM_PRODUCT_STAGES.length}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-light-outline pb-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Delivered Keepsake Log
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Completed dispatches credited to {pmRecord?.name || user?.name}
              </p>
            </div>
            <Link
              to="/pm-deliveries"
              className="font-label text-label-md text-champagne-gold-deep hover:underline"
            >
              View Ledger →
            </Link>
          </div>

          <div className="flex flex-col gap-2.5">
            {(pmRecord?.deliveredProducts || []).slice(0, 5).map((item, idx) => (
              <div
                key={`${item.Username}-${idx}`}
                className="p-3 rounded-md bg-light-surface-container-high border border-light-outline flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-title text-title-sm text-light-on-surface truncate">
                    {item.Product}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                    {item.Username} · {item.Address}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-title text-title-sm text-light-on-surface block tabular-nums">
                    {item.Price}
                  </span>
                  <span className="inline-flex items-center gap-1 text-label-sm text-[#176B42]">
                    <CheckCircle2 className="w-3 h-3" />
                    Delivered
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
