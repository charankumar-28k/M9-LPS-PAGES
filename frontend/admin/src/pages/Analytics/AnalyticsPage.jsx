import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, Calendar, Download, Eye, FileText } from 'lucide-react';
import { getDashboardData, RANGE_OPTIONS } from '../../data/dashboardData.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import { inr } from '../../utils/format.js';
import RevenueChart from '../../components/charts/RevenueChart.jsx';
import DonutChart from '../../components/charts/DonutChart.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';

const TABS = [
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'report', label: 'Report', icon: FileText },
];

const CATEGORY_DATA = [
  { category: 'Wedding', bookings: 48, revenue: 420000 },
  { category: 'Reception', bookings: 34, revenue: 295000 },
  { category: 'Engagement', bookings: 29, revenue: 185000 },
  { category: 'Birthday', bookings: 41, revenue: 145000 },
  { category: 'Corporate', bookings: 22, revenue: 260000 },
];

const REPORT_CARDS = [
  {
    id: 'rep-weekly-1',
    title: 'Weekly Report',
    period: 'Weekly',
    generated: '11 Dec 2026',
    bookings: 42,
    revenue: '₹3,45,000',
    completionRate: '92%',
    summary: 'Covers all service bookings, RM assignments, and advance/balance collections for this week.',
    status: 'Completed',
  },
  {
    id: 'rep-monthly-1',
    title: 'Monthly Report',
    period: 'Monthly',
    generated: '01 Dec 2026',
    bookings: 174,
    revenue: '₹13,05,000',
    completionRate: '89%',
    summary: 'Full monthly summary of revenue, completed bookings, RM task velocity, and product deliveries.',
    status: 'Completed',
  },
  {
    id: 'rep-weekly-rev',
    title: 'Weekly Revenue & Payments Report',
    period: 'Weekly',
    generated: '10 Dec 2026',
    bookings: 38,
    revenue: '₹2,98,500',
    completionRate: '95%',
    summary: 'Breakdown of UPI, Card, and Bank Transfer collections along with pending balance dues.',
    status: 'Completed',
  },
  {
    id: 'rep-monthly-rm',
    title: 'Monthly RM Performance Report',
    period: 'Monthly',
    generated: '01 Dec 2026',
    bookings: 162,
    revenue: '₹11,80,000',
    completionRate: '91%',
    summary: 'Tracks checklist completion, customer handoffs, and on-time event delivery across all RMs.',
    status: 'Completed',
  },
  {
    id: 'rep-monthly-prod',
    title: 'Monthly Product Delivery Report',
    period: 'Monthly',
    generated: '01 Dec 2026',
    bookings: 127,
    revenue: '₹11,41,500',
    completionRate: '94%',
    summary: 'Summary of products delivered by Product Managers including albums, decor kits, and hampers.',
    status: 'Completed',
  },
  {
    id: 'rep-quarterly-1',
    title: 'Quarterly Growth Report',
    period: 'Quarterly',
    generated: '01 Dec 2026',
    bookings: 510,
    revenue: '₹38,40,000',
    completionRate: '90%',
    summary: 'Quarter-over-quarter comparison of user orders, service categories, and overall platform revenue.',
    status: 'Completed',
  },
];

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('analytics');
  const [range, setRange] = useState('Last 30 Days');
  const [q, setQ] = useState('');
  const [periodFilter, setPeriodFilter] = useState('All');
  const [viewReport, setViewReport] = useState(null);

  const dashboard = useMemo(() => getDashboardData(range === 'Custom Range' ? 'Last 30 Days' : range), [range]);

  const filteredReports = useMemo(() => {
    const query = q.trim().toLowerCase();
    return REPORT_CARDS.filter((r) => {
      const matchesQuery =
        !query ||
        r.title.toLowerCase().includes(query) ||
        r.period.toLowerCase().includes(query) ||
        r.summary.toLowerCase().includes(query);
      const matchesPeriod = periodFilter === 'All' || r.period === periodFilter;
      return matchesQuery && matchesPeriod;
    });
  }, [q, periodFilter]);

  const downloadReportCsv = (report) => {
    const cols = ['Report', 'Period', 'Generated', 'Bookings', 'Revenue', 'Completion Rate', 'Status'];
    const row = {
      Report: report.title,
      Period: report.period,
      Generated: report.generated,
      Bookings: report.bookings,
      Revenue: report.revenue,
      'Completion Rate': report.completionRate,
      Status: report.status,
    };
    downloadCsv(report.title.toLowerCase().replace(/\s+/g, '-'), toCsv(cols, [row]));
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Analytics &amp; Reports</h1>
          <p className="mt-1 text-muted">Visualize platform performance graphs and download weekly or monthly reports.</p>
        </div>

        <div className="inline-flex rounded-xl border border-cardBorder bg-beige p-1" role="tablist" aria-label="Analytics and Reports">
          {TABS.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                  active ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'analytics' ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">Showing analytics for <strong className="text-ink">{range}</strong></p>
            <FilterDropdown
              value={range}
              options={RANGE_OPTIONS.filter((o) => o !== 'Custom Range')}
              onChange={setRange}
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="card p-5 lg:col-span-2">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-ink">Revenue Analytics</h3>
                  <p className="text-xs text-muted">Current vs previous period</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-ink">{inr(dashboard.currentTotal)}</p>
                  <p className="text-xs font-medium text-success">+{dashboard.growth}% vs previous</p>
                </div>
              </div>
              <RevenueChart data={dashboard.revenue} animationKey={range} />
            </div>

            <div className="card p-5">
              <h3 className="mb-1 text-base font-semibold text-ink">Booking Status</h3>
              <p className="mb-5 text-xs text-muted">Distribution across all orders</p>
              <DonutChart data={dashboard.bookingStatus} />
            </div>
          </div>

          <div className="card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-ink">Bookings by Event Category</h3>
                <p className="text-xs text-muted">Total service bookings across categories</p>
              </div>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <BarChart data={CATEGORY_DATA} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#EAE5DC" strokeDasharray="3 4" vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#6B7280' }} axisLine={false} tickLine={false} width={40} />
                  <Tooltip
                    cursor={{ fill: '#FAF9F6' }}
                    formatter={(val, name) => [name === 'revenue' ? inr(val) : val, name === 'revenue' ? 'Revenue' : 'Bookings']}
                  />
                  <Bar dataKey="bookings" fill="#C5A46D" radius={[8, 8, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-5 flex flex-wrap gap-3">
            <SearchBar
              className="min-w-[220px] flex-1"
              value={q}
              onChange={setQ}
              placeholder="Search weekly or monthly reports…"
            />
            <FilterDropdown
              value={periodFilter === 'All' ? 'All periods' : periodFilter}
              options={['All', 'Weekly', 'Monthly', 'Quarterly']}
              onChange={setPeriodFilter}
            />
          </div>

          {filteredReports.length === 0 ? (
            <div className="card p-10 text-center text-muted">No reports match your search or filter.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredReports.map((report) => (
                <div key={report.id} className="card flex flex-col justify-between p-5">
                  <div>
                    <div className="mb-3 flex items-start justify-between gap-2">
                      <span className="rounded-full bg-activeNav px-2.5 py-0.5 text-xs font-medium text-ink">
                        {report.period}
                      </span>
                      <StatusBadge status={report.status} />
                    </div>

                    <h3 className="text-base font-semibold text-ink">{report.title}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                      <Calendar size={12} />
                      Generated: {report.generated}
                    </p>
                    <p className="mt-2.5 text-xs text-muted">{report.summary}</p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-beige p-3 text-center text-xs">
                      <div>
                        <p className="text-muted">Bookings</p>
                        <p className="mt-0.5 font-semibold text-ink">{report.bookings}</p>
                      </div>
                      <div>
                        <p className="text-muted">Revenue</p>
                        <p className="mt-0.5 font-semibold text-ink">{report.revenue}</p>
                      </div>
                      <div>
                        <p className="text-muted">Completion</p>
                        <p className="mt-0.5 font-semibold text-success">{report.completionRate}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-cardBorder/60 pt-3">
                    <button type="button" className="btn btn-sm flex-1 justify-center" onClick={() => setViewReport(report)}>
                      <Eye size={14} />
                      View
                    </button>
                    <button type="button" className="btn btn-primary btn-sm flex-1 justify-center" onClick={() => downloadReportCsv(report)}>
                      <Download size={14} />
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal
        open={Boolean(viewReport)}
        title={viewReport ? viewReport.title : 'Report Summary'}
        onClose={() => setViewReport(null)}
        footer={
          viewReport && (
            <>
              <button type="button" className="btn" onClick={() => downloadReportCsv(viewReport)}>
                <Download size={15} />
                Download CSV
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setViewReport(null)}>Close</button>
            </>
          )
        }
      >
        {viewReport && (
          <div className="space-y-3 text-sm">
            {[
              ['Report', viewReport.title],
              ['Period', viewReport.period],
              ['Generated On', viewReport.generated],
              ['Total Bookings', viewReport.bookings],
              ['Revenue', viewReport.revenue],
              ['Completion Rate', viewReport.completionRate],
              ['Status', viewReport.status],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between border-b border-cardBorder/60 py-2 last:border-0">
                <span className="text-muted">{label}</span>
                <span className="font-medium text-ink">{val}</span>
              </div>
            ))}
            <div className="rounded-xl bg-beige p-3 text-xs text-muted">
              <p className="mb-1 font-medium text-ink">Summary</p>
              <p>{viewReport.summary}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
