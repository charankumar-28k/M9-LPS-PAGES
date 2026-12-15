import { CheckCircle2, Download, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_PRODUCT_MANAGERS } from '../data/pmData';

export default function PmDeliveriesPage() {
  const { pmOrders, updatePmOrderStage, searchQuery } = useApp();
  const { user } = useAuth();

  let pmList = DEFAULT_PRODUCT_MANAGERS;
  try {
    const raw = localStorage.getItem('m9_product_managers');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) pmList = parsed;
    }
  } catch {
    pmList = DEFAULT_PRODUCT_MANAGERS;
  }
  const activePm =
    pmList.find(
      (p) =>
        (p.email && p.email.toLowerCase() === (user?.email || '').toLowerCase()) ||
        (p.name && p.name.toLowerCase() === (user?.name || '').toLowerCase())
    ) || pmList[0];

  const dispatchOrders = pmOrders.filter((ord) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (ord.orderId || '').toLowerCase().includes(q) ||
      (ord.customerName || '').toLowerCase().includes(q) ||
      (ord.title || '').toLowerCase().includes(q);
    return matchesSearch && (ord.currentStageIndex ?? 0) >= 6;
  });

  const exportCsv = () => {
    const rows = [
      ['Order ID', 'Customer', 'Product', 'Amount', 'Courier', 'Tracking ID', 'Status'],
      ...dispatchOrders.map((o) => [
        o.orderId,
        o.customerName,
        o.title,
        o.amount,
        o.courier,
        o.trackingId,
        o.status,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pm-deliveries.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-md flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-full bg-[#DDF3E5] text-[#176B42] flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Dispatch &amp; Courier Tracking
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Track packed, shipped, and delivered handcrafted photo products.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
        >
          <Download className="w-4 h-4" />
          Export Dispatch CSV
        </button>
      </div>

      <section className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm">
        <h3 className="font-headline text-headline-sm text-light-on-surface mb-4">
          Active Shipments &amp; Completed Orders
        </h3>
        {dispatchOrders.length === 0 ? (
          <p className="text-body-sm text-light-on-surface-variant">
            No orders are in Packed / Shipped / Delivered stage yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-body-sm">
              <thead>
                <tr className="border-b border-light-outline text-label-sm text-light-on-surface-variant uppercase">
                  <th className="py-2.5 pr-4">Order ID</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 pr-4">Courier &amp; Tracking</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline">
                {dispatchOrders.map((ord) => {
                  const delivered = (ord.currentStageIndex ?? 0) >= 9;
                  return (
                    <tr key={ord.id}>
                      <td className="py-3 pr-4 font-semibold text-champagne-gold-deep">
                        {ord.orderId}
                      </td>
                      <td className="py-3 pr-4 text-light-on-surface">{ord.customerName}</td>
                      <td className="py-3 pr-4 text-light-on-surface">{ord.title}</td>
                      <td className="py-3 pr-4 text-light-on-surface-variant">
                        {ord.courier} · {ord.trackingId || 'Pending'}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-label-sm font-medium ${
                            delivered
                              ? 'bg-[#DDF3E5] text-[#176B42]'
                              : 'bg-champagne-gold-tint text-champagne-gold-deep'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {!delivered ? (
                          <button
                            type="button"
                            onClick={() => updatePmOrderStage(ord.id, 9)}
                            className="px-3 py-1 rounded-full bg-champagne-gold text-light-on-primary text-label-sm font-semibold hover:bg-champagne-gold-hover"
                          >
                            Mark Delivered
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#176B42] text-label-sm">
                            <CheckCircle2 className="w-4 h-4" />
                            Done
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm">
        <h3 className="font-headline text-headline-sm text-light-on-surface mb-4">
          Historical Delivered Keepsakes — {activePm?.name || user?.name}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(activePm?.deliveredProducts || []).map((item, idx) => (
            <div
              key={`${item.Username}-${idx}`}
              className="p-3.5 rounded-md bg-light-surface-container-high border border-light-outline"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-title-sm text-light-on-surface">
                  {item.Product}
                </span>
                <span className="font-semibold text-champagne-gold-deep tabular-nums">
                  {item.Price}
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface mt-1">
                {item.Username}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                {item.Address}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
