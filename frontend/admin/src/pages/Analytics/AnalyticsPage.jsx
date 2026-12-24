import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, Download, FileText } from 'lucide-react';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import { inr } from '../../utils/format.js';
import { supabase } from '../../lib/supabaseClient.js';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient.js';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

const TABS = [
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'report', label: 'Report', icon: FileText },
];

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('analytics');
  const [analytics, setAnalytics] = useState({
    totalEnquiries: 0,
    totalBookings: 0,
    totalOrders: 0,
    paidOrders: 0,
    pendingOrders: 0,
    verifiedRevenue: 0,
    totalTasks: 0,
    completedTasks: 0,
    completionRate: 0,
    categoryBreakdown: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/admin/analytics')
      .then((res) => {
        if (res?.analytics) setAnalytics(res.analytics);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    const cols = ['Category', 'Enquiries', 'Bookings', 'Revenue'];
    downloadCsv('analytics-breakdown', toCsv(cols, analytics.categoryBreakdown || []));
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Analytics &amp; Reports</h1>
          <p className="mt-1 text-muted">Live platform metrics computed from Supabase business records.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-xl border border-cardBorder bg-beige p-1" role="tablist">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeTab === key ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </div>
          <button type="button" className="btn" onClick={exportCsv}>
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card p-10 text-center text-muted">Loading analytics...</div>
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card p-5">
              <p className="text-xs text-muted">Total Event Enquiries</p>
              <p className="mt-1 text-2xl font-semibold">{analytics.totalEnquiries}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs text-muted">Confirmed Bookings</p>
              <p className="mt-1 text-2xl font-semibold">{analytics.totalBookings}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs text-muted">Product Orders ({analytics.pendingOrders} Pending)</p>
              <p className="mt-1 text-2xl font-semibold">{analytics.totalOrders}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs text-muted">Verified Paid Revenue</p>
              <p className="mt-1 text-2xl font-semibold">{inr(analytics.verifiedRevenue)}</p>
            </div>
          </div>

          {activeTab === 'analytics' ? (
            <div className="card p-5">
              <h3 className="mb-4 text-base font-semibold">Event Enquiries by Category</h3>
              {analytics.categoryBreakdown.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted">No enquiry records yet.</p>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.categoryBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="enquiries" fill="#B89456" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          ) : (
            <div className="card p-5">
              <h3 className="mb-3 text-base font-semibold">Operational Summary Report</h3>
              <div className="grid gap-3 sm:grid-cols-3 text-sm">
                <div className="rounded-xl bg-beige p-4">
                  <p className="text-xs text-muted">RM Tasks Completed</p>
                  <p className="mt-1 text-lg font-semibold">{analytics.completedTasks} / {analytics.totalTasks}</p>
                </div>
                <div className="rounded-xl bg-beige p-4">
                  <p className="text-xs text-muted">Task Completion Rate</p>
                  <p className="mt-1 text-lg font-semibold">{analytics.completionRate}%</p>
                </div>
                <div className="rounded-xl bg-beige p-4">
                  <p className="text-xs text-muted">Paid Orders</p>
                  <p className="mt-1 text-lg font-semibold">{analytics.paidOrders}</p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
