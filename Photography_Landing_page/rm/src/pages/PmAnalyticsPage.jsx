import { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  IndianRupee,
  Package,
  Search,
  Truck,
  X,
} from 'lucide-react';
import {
  DonutChart,
  HorizontalBarChart,
  VerticalBarChart,
} from '../components/reports/AnalyticsCharts';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_PRODUCT_MANAGERS } from '../data/pmData';

const TABS = [
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'reports', label: 'Reports', icon: FileText },
];

const RANGE_OPTIONS = ['Last 7 Days', 'Last 30 Days', 'This Quarter', 'This Year'];

const STAGE_COLORS = {
  'Order / Personalisation': '#3B82F6',
  'Production & QC': '#F59E0B',
  'Shipped / In Transit': '#C5A46D',
  Delivered: '#2E9D70',
};

function parseAmount(str) {
  const digits = String(str || '').replace(/[^\d.]/g, '');
  return Number(digits) || 0;
}

function formatInr(amount) {
  return `₹${Math.round(amount || 0).toLocaleString('en-IN')}`;
}

export default function PmAnalyticsPage() {
  const { pmOrders, pmServices, pmProducts, searchQuery } = useApp();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('analytics');
  const [range, setRange] = useState('Last 30 Days');
  const [q, setQ] = useState('');
  const [periodFilter, setPeriodFilter] = useState('All');
  const [viewReport, setViewReport] = useState(null);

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

  const stats = useMemo(() => {
    const totalRevenue = pmOrders.reduce((s, o) => s + parseAmount(o.amount), 0);
    const deliveredOrders = pmOrders.filter((o) => (o.currentStageIndex ?? 0) >= 9).length;
    const qcPassedOrders = pmOrders.filter((o) => (o.currentStageIndex ?? 0) >= 5).length;
    const totalCatalog = pmServices.length + pmProducts.length;
    const availableCatalog =
      pmServices.filter((s) => s.Status === 'Available').length +
      pmProducts.filter((p) => p.Status === 'Available').length;

    const buckets = {
      'Order / Personalisation': 0,
      'Production & QC': 0,
      'Shipped / In Transit': 0,
      Delivered: 0,
    };
    for (const o of pmOrders) {
      const idx = o.currentStageIndex ?? 1;
      if (idx >= 9) buckets.Delivered += 1;
      else if (idx >= 7) buckets['Shipped / In Transit'] += 1;
      else if (idx >= 4) buckets['Production & QC'] += 1;
      else buckets['Order / Personalisation'] += 1;
    }

    const stageDonut = Object.entries(buckets).map(([label, value]) => ({
      label,
      value,
      color: STAGE_COLORS[label],
    }));

    const catalogDonut = [
      {
        label: 'Services Available',
        value: pmServices.filter((s) => s.Status === 'Available').length,
        color: '#C5A46D',
      },
      {
        label: 'Products Available',
        value: pmProducts.filter((p) => p.Status === 'Available').length,
        color: '#2E9D70',
      },
      {
        label: 'Unavailable Items',
        value:
          pmServices.filter((s) => s.Status !== 'Available').length +
          pmProducts.filter((p) => p.Status !== 'Available').length,
        color: '#EF4444',
      },
    ];

    const categoryMap = new Map();
    for (const ord of pmOrders) {
      const cat = ord.category || 'Photo Keepsakes';
      const entry = categoryMap.get(cat) || { label: cat, value: 0, secondaryValue: 0, revenue: 0 };
      entry.value += 1;
      if ((ord.currentStageIndex ?? 0) >= 9) entry.secondaryValue += 1;
      entry.revenue += parseAmount(ord.amount);
      categoryMap.set(cat, entry);
    }
    for (const prod of pmProducts) {
      const cat = prod.Category || 'Products';
      if (!categoryMap.has(cat)) {
        categoryMap.set(cat, { label: cat, value: 1, secondaryValue: 0, revenue: parseAmount(prod.Price) });
      }
    }

    const categoryBars = Array.from(categoryMap.values());
    const revenueBars = categoryBars.map((c) => ({
      label: c.label,
      value: c.revenue,
      color: '#C5A46D',
      subLabel: `${c.value} order${c.value === 1 ? '' : 's'}`,
    }));

    return {
      totalRevenue,
      deliveredOrders,
      qcPassedOrders,
      totalCatalog,
      availableCatalog,
      stageDonut,
      catalogDonut,
      categoryBars,
      revenueBars,
    };
  }, [pmOrders, pmServices, pmProducts]);

  const reportCards = useMemo(() => {
    const completionPct =
      pmOrders.length > 0 ? Math.round((stats.qcPassedOrders / pmOrders.length) * 100) : 100;
    return [
      {
        id: 'pm-rep-weekly',
        title: 'Weekly Product Fulfillment Report',
        period: 'Weekly',
        generated: '14 Dec 2026',
        ordersCount: activePm?.deliveredThisWeek || pmOrders.length,
        revenue: formatInr(stats.totalRevenue),
        completionRate: `${completionPct}%`,
        summary: 'Tracks active product keepsake orders, personalisation velocity, and studio QC approvals this week.',
        status: 'Completed',
      },
      {
        id: 'pm-rep-monthly',
        title: 'Monthly Keepsake Revenue & Dispatch Report',
        period: 'Monthly',
        generated: '01 Dec 2026',
        ordersCount: activePm?.deliveredThisMonth || pmOrders.length,
        revenue: activePm?.totalRevenue || formatInr(stats.totalRevenue),
        completionRate: '94%',
        summary: 'Monthly summary of delivered albums, framed prints, courier handoffs, and PM revenue.',
        status: 'Completed',
      },
      {
        id: 'pm-rep-catalog',
        title: 'Services & Products Catalog Report',
        period: 'Monthly',
        generated: '14 Dec 2026',
        ordersCount: stats.totalCatalog,
        revenue: `${stats.availableCatalog}/${stats.totalCatalog} Active`,
        completionRate: '100%',
        summary: 'Inventory status across studio photography services and physical photo products synced with Admin.',
        status: 'Completed',
      },
      {
        id: 'pm-rep-qc',
        title: 'Studio Production & Quality Check Report',
        period: 'Weekly',
        generated: '14 Dec 2026',
        ordersCount: stats.qcPassedOrders,
        revenue: formatInr(stats.totalRevenue),
        completionRate: `${completionPct}%`,
        summary: 'Print proof approvals, colour calibration pass rate, and archival packaging readiness.',
        status: 'Completed',
      },
      {
        id: 'pm-rep-quarterly',
        title: 'Quarterly Keepsake Growth Report',
        period: 'Quarterly',
        generated: '01 Dec 2026',
        ordersCount: (activePm?.deliveredThisMonth || 30) * 3,
        revenue: '₹11,41,500',
        completionRate: '93%',
        summary: 'Quarter-over-quarter fulfillment volume across Albums, Frames, Calendars, and Return Gifts.',
        status: 'Completed',
      },
    ];
  }, [activePm, pmOrders.length, stats]);

  const filteredReports = useMemo(() => {
    const query = (q || searchQuery).trim().toLowerCase();
    return reportCards.filter((r) => {
      const matchesQ =
        !query ||
        r.title.toLowerCase().includes(query) ||
        r.period.toLowerCase().includes(query) ||
        r.summary.toLowerCase().includes(query);
      const matchesPeriod = periodFilter === 'All' || r.period === periodFilter;
      return matchesQ && matchesPeriod;
    });
  }, [reportCards, q, searchQuery, periodFilter]);

  const downloadReportCsv = (report) => {
    const headers = ['Report', 'Period', 'Generated', 'Orders / Items', 'Revenue / Metric', 'Completion Rate', 'Status'];
    const row = [
      report.title,
      report.period,
      report.generated,
      report.ordersCount,
      report.revenue,
      report.completionRate,
      report.status,
    ];
    const csv = [headers, row]
      .map((line) => line.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Analytics &amp; Reports
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
            Track product fulfillment velocity, studio catalog performance, and downloadable PM reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeTab === 'analytics' && (
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="rounded-full border-light-outline bg-light-surface-container text-body-sm py-1.5 px-4 focus:border-champagne-gold focus:ring-champagne-gold"
            >
              {RANGE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}

          <div
            className="inline-flex rounded-full border border-light-outline bg-light-surface-container-high p-1"
            role="tablist"
            aria-label="Analytics and Reports"
          >
            {TABS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(key)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-label text-label-md transition-colors ${
                    active
                      ? 'bg-champagne-gold text-light-on-primary font-semibold shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {activeTab === 'analytics' ? (
        <>
          {/* Summary KPI Row */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
            <div className="rounded-lg border border-[#C6DAF9] bg-[#E8F0FE] p-gutter-lg flex items-center justify-between gap-3">
              <div>
                <p className="font-label text-label-md text-[#1E4B94] font-semibold">Keepsake Orders</p>
                <p className="font-headline text-headline-lg text-[#1E4B94] mt-1 tabular-nums">
                  {pmOrders.length}
                </p>
                <p className="font-body text-body-sm text-[#3B6FC4]">{range}</p>
              </div>
              <span className="w-11 h-11 rounded-full bg-white/80 text-[#3B6FC4] flex items-center justify-center">
                <Package className="w-5 h-5" />
              </span>
            </div>

            <div className="rounded-lg border border-[#B7E4C7] bg-[#DDF3E5] p-gutter-lg flex items-center justify-between gap-3">
              <div>
                <p className="font-label text-label-md text-[#176B42] font-semibold">Delivered Orders</p>
                <p className="font-headline text-headline-lg text-[#176B42] mt-1 tabular-nums">
                  {stats.deliveredOrders}
                </p>
                <p className="font-body text-body-sm text-[#218653]">
                  {stats.qcPassedOrders} QC Verified
                </p>
              </div>
              <span className="w-11 h-11 rounded-full bg-white/80 text-[#218653] flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </span>
            </div>

            <div className="rounded-lg border border-[#F0D999] bg-[#FFF3D8] p-gutter-lg flex items-center justify-between gap-3">
              <div>
                <p className="font-label text-label-md text-[#956716] font-semibold">Catalog Items</p>
                <p className="font-headline text-headline-lg text-[#956716] mt-1 tabular-nums">
                  {stats.totalCatalog}
                </p>
                <p className="font-body text-body-sm text-[#956716]">
                  {stats.availableCatalog} Available Now
                </p>
              </div>
              <span className="w-11 h-11 rounded-full bg-white/80 text-[#956716] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </span>
            </div>

            <div className="rounded-lg border border-light-outline bg-light-surface-container p-gutter-lg flex items-center justify-between gap-3 shadow-sm">
              <div>
                <p className="font-label text-label-md text-light-on-surface-variant font-semibold">
                  Order Pipeline Value
                </p>
                <p className="font-headline text-headline-lg text-light-on-surface mt-1 tabular-nums">
                  {formatInr(stats.totalRevenue)}
                </p>
                <p className="font-body text-body-sm text-champagne-gold-deep">
                  Monthly PM: {activePm?.totalRevenue || '₹4,85,000'}
                </p>
              </div>
              <span className="w-11 h-11 rounded-full bg-champagne-gold-tint text-champagne-gold-deep flex items-center justify-center">
                <IndianRupee className="w-5 h-5" />
              </span>
            </div>
          </section>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <section className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface mb-4">
                Orders &amp; Deliveries by Category
              </h3>
              <VerticalBarChart
                data={stats.categoryBars}
                primaryLabel="Total Orders"
                secondaryLabel="Delivered"
              />
            </section>

            <section className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface mb-4">
                Fulfillment Pipeline Breakdown
              </h3>
              <DonutChart
                data={stats.stageDonut}
                centerLabel="Orders"
                centerValue={String(pmOrders.length)}
              />
            </section>

            <section className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface mb-4">
                Revenue Share by Category
              </h3>
              <HorizontalBarChart
                data={stats.revenueBars}
                valueFormatter={formatInr}
              />
            </section>

            <section className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface mb-4">
                Services &amp; Products Availability
              </h3>
              <DonutChart
                data={stats.catalogDonut}
                centerLabel="Catalog"
                centerValue={String(stats.totalCatalog)}
              />
            </section>
          </div>
        </>
      ) : (
        <>
          {/* Report Toolbar */}
          <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-md flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search PM reports..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-light-surface-container-high border border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>

            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="rounded-full border-light-outline bg-light-surface-container-high text-body-sm py-2 px-4 focus:border-champagne-gold focus:ring-champagne-gold"
            >
              {['All', 'Weekly', 'Monthly', 'Quarterly'].map((p) => (
                <option key={p} value={p}>
                  {p === 'All' ? 'All periods' : p}
                </option>
              ))}
            </select>
          </div>

          {/* Report Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
            {filteredReports.map((rep) => (
              <article
                key={rep.id}
                className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm">
                      {rep.period}
                    </span>
                    <span className="inline-flex items-center gap-1 text-body-sm text-light-on-surface-variant">
                      <Calendar className="w-3.5 h-3.5" />
                      {rep.generated}
                    </span>
                  </div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    {rep.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                    {rep.summary}
                  </p>

                  <div className="grid grid-cols-3 gap-2 mt-4 p-3 rounded-md bg-light-surface-container-high border border-light-outline text-center">
                    <div>
                      <span className="text-label-sm text-light-on-surface-variant block">Items</span>
                      <span className="font-title text-title-sm text-light-on-surface tabular-nums">
                        {rep.ordersCount}
                      </span>
                    </div>
                    <div>
                      <span className="text-label-sm text-light-on-surface-variant block">Metric</span>
                      <span className="font-title text-title-sm text-champagne-gold-deep tabular-nums">
                        {rep.revenue}
                      </span>
                    </div>
                    <div>
                      <span className="text-label-sm text-light-on-surface-variant block">Rate</span>
                      <span className="font-title text-title-sm text-[#176B42] tabular-nums">
                        {rep.completionRate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-light-outline">
                  <button
                    type="button"
                    onClick={() => setViewReport(rep)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-champagne-gold-tint"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadReportCsv(rep)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-sm font-semibold hover:bg-champagne-gold-hover"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download CSV
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* Report Preview Modal */}
      {viewReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-4"
          onClick={() => setViewReport(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-light-surface-container rounded-lg border border-light-outline shadow-2xl p-gutter-lg space-y-4"
          >
            <div className="flex items-start justify-between gap-2 border-b border-light-outline pb-3">
              <div>
                <span className="font-label text-label-sm text-champagne-gold-deep">
                  {viewReport.period} · Generated {viewReport.generated}
                </span>
                <h3 className="font-headline text-headline-sm text-light-on-surface">
                  {viewReport.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewReport(null)}
                className="p-1 rounded-full hover:bg-champagne-gold-tint"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant">
              {viewReport.summary}
            </p>

            <div className="space-y-2 text-body-sm">
              {[
                ['Orders / Items Covered', viewReport.ordersCount],
                ['Revenue / Metric', viewReport.revenue],
                ['Completion Rate', viewReport.completionRate],
                ['Status', viewReport.status],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-light-outline py-2">
                  <span className="text-light-on-surface-variant">{k}</span>
                  <span className="font-semibold text-light-on-surface">{v}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setViewReport(null)}
                className="px-4 py-1.5 rounded-full border border-light-outline text-label-md"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => downloadReportCsv(viewReport)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-champagne-gold text-light-on-primary text-label-md font-semibold"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
