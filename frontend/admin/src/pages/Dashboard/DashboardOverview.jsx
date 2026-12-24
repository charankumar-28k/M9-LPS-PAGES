import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, CheckCircle2, ClipboardList, IndianRupee, Users } from 'lucide-react';
import { container, fadeUp } from '../../utils/motion.js';
import { inr } from '../../utils/format.js';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import RevenueChart from '../../components/charts/RevenueChart.jsx';
import DonutChart from '../../components/charts/DonutChart.jsx';
import ActivityTimeline from '../../components/dashboard/ActivityTimeline.jsx';
import RecentTransactions from '../../components/dashboard/RecentTransactions.jsx';
import BusinessPerformance from '../../components/dashboard/BusinessPerformance.jsx';
import { supabase } from '../../lib/supabaseClient.js';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient.js';
import { REALTIME_TABLES } from '../../../../../shared/realtime/realtimeConfig.js';
import { useRealtimeSubscription } from '../../../../../shared/realtime/useRealtimeSubscription.js';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

const RANGE_OPTIONS = ['Today', 'Last 7 Days', 'Last 30 Days', 'This Year', 'Custom Range'];
const ICONS = { users: Users, bookings: CalendarCheck, newOrders: ClipboardList, completed: CheckCircle2, revenue: IndianRupee };

function buildRevenueSeries(txns, range, days) {
  const bucketCount = 8;
  const now = new Date();
  const totalDays = range === 'Today' ? 1 : range === 'Last 7 Days' ? 7 : range === 'This Year' ? 365 : range === 'Custom Range' ? days : 30;
  const msPerDay = 86400000;
  const periodMs = totalDays * msPerDay;
  const currentStart = now.getTime() - periodMs;
  const prevStart = currentStart - periodMs;
  const bucketMs = periodMs / bucketCount;

  const labels =
    range === 'Today'
      ? ['6am', '9am', '12pm', '3pm', '6pm', '9pm', '12am', '3am']
      : range === 'Last 7 Days'
        ? ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'Today']
        : range === 'This Year'
          ? ['Jan', 'Mar', 'May', 'Jun', 'Aug', 'Sep', 'Nov', 'Dec']
          : ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7', 'Wk 8'];

  const buckets = labels.map((label) => ({ label, current: 0, previous: 0 }));
  for (const t of txns || []) {
    if (t.verification_status !== 'Verified' && t.status !== 'Captured' && t.status !== 'Completed') continue;
    const ts = new Date(t.payment_date || t.created_at || 0).getTime();
    if (!Number.isFinite(ts) || ts <= 0) continue;
    const amt = Number(t.amount || 0);
    if (ts >= currentStart && ts <= now.getTime()) {
      const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor((ts - currentStart) / bucketMs)));
      buckets[idx].current += amt;
    } else if (ts >= prevStart && ts < currentStart) {
      const idx = Math.min(bucketCount - 1, Math.max(0, Math.floor((ts - prevStart) / bucketMs)));
      buckets[idx].previous += amt;
    }
  }
  return buckets;
}

export default function DashboardOverview() {
  const [range, setRange] = useState('Last 30 Days');
  const [from, setFrom] = useState('2026-11-01');
  const [to, setTo] = useState('2026-11-14');
  const [liveMetrics, setLiveMetrics] = useState(null);

  const loadMetrics = useCallback(() => {
    Promise.all([
      apiFetch('/api/admin/event-metrics').catch(() => null),
      apiFetch('/api/admin/product-metrics').catch(() => null),
      apiFetch('/api/admin/staff').catch(() => null),
      apiFetch('/api/admin/payment-transactions').catch(() => null),
      apiFetch('/api/admin/activity-logs').catch(() => null),
      apiFetch('/api/admin/analytics').catch(() => null),
    ]).then(([evRes, prRes, stRes, txnRes, actRes, anaRes]) => {
      setLiveMetrics({
        eventMetrics: evRes?.metrics || {},
        productMetrics: prRes?.metrics || {},
        staff: stRes?.staff || [],
        transactions: txnRes?.transactions || [],
        logs: actRes?.logs || [],
        analytics: anaRes?.analytics || {},
      });
    });
  }, []);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'admin-overview-metrics',
    scope: 'admin',
    subscriptions: [
      { table: REALTIME_TABLES.EVENT_ENQUIRIES },
      { table: REALTIME_TABLES.EVENT_BOOKINGS },
      { table: REALTIME_TABLES.PRODUCT_ORDERS },
    ],
    onInvalidate: loadMetrics,
  });

  const days = Math.max(1, Math.round((new Date(to) - new Date(from)) / 864e5) + 1) || 14;
  const data = useMemo(() => {
    const ev = liveMetrics?.eventMetrics || {};
    const pr = liveMetrics?.productMetrics || {};
    const staffList = liveMetrics?.staff || [];
    const txnList = liveMetrics?.transactions || [];
    const logList = liveMetrics?.logs || [];
    const catList = liveMetrics?.analytics?.categoryBreakdown || [];

    const paidRevenue = Number(pr.paidRevenue || 0) + Number(ev.eventRevenue || 0);
    const totalBookingsCount =
      ev.totalBookings ?? (Number(ev.activeBookings || 0) + Number(ev.completedBookings || 0));
    const completedCount = Number(pr.deliveredOrders || 0) + Number(ev.completedBookings || 0);

    const kpis = [
      { key: 'users', title: 'Staff Accounts', value: staffList.length, growth: 0, accent: 'default' },
      { key: 'bookings', title: 'Event Bookings', value: Number(totalBookingsCount || 0), growth: 0, accent: 'default' },
      { key: 'newOrders', title: 'Product Orders', value: Number(pr.totalOrders || 0), growth: 0, accent: 'default' },
      { key: 'completed', title: 'Completed / Delivered', value: completedCount, growth: 0, accent: 'default' },
      { key: 'revenue', title: 'Paid Revenue', value: paidRevenue, currency: true, growth: 0, accent: 'gold' },
    ];

    const revenue = buildRevenueSeries(txnList, range, days);
    const previousTotal = revenue.reduce((s, d) => s + d.previous, 0);
    const growth = previousTotal > 0 ? (((paidRevenue - previousTotal) / previousTotal) * 100).toFixed(1) : '0.0';

    const bookingStatus = [
      { name: 'Completed', value: Number(ev.completedBookings || 0), color: '#2E9D70' },
      { name: 'In Progress', value: Number(ev.activeBookings || 0), color: '#F59E0B' },
      { name: 'New Enquiries', value: Number(ev.newEnquiries || 0), color: '#3B82F6' },
      { name: 'Cancelled', value: Number(ev.cancelledCount || 0), color: '#EF4444' },
    ];

    const activeStaff = staffList.filter((s) => s.is_active !== false).length;
    const inactiveStaff = staffList.filter((s) => s.is_active === false).length;
    const rmCount = staffList.filter((s) => (s.roles || []).includes('rm') || s.role === 'rm').length;
    const userDistribution = [
      { name: 'Active Staff', value: activeStaff, color: '#C5A46D' },
      { name: 'Inactive Staff', value: inactiveStaff, color: '#7655B5' },
      { name: 'Relationship Managers', value: rmCount, color: '#3B82F6' },
    ];

    const transactions = txnList.slice(0, 5).map((t) => ({
      id: t.transaction_ref || String(t.id || '').slice(0, 12),
      customer: t.customerName || 'Customer',
      business: t.eventType || t.bookingNumber || 'Memories 9',
      amount: inr(Number(t.amount || 0)),
      method: t.method || 'UPI',
      date: String(t.payment_date || t.created_at || '').slice(0, 10) || '—',
      status:
        t.verification_status === 'Verified' || t.status === 'Captured' || t.status === 'Completed'
          ? 'Success'
          : t.status === 'Failed'
            ? 'Failed'
            : 'Pending',
    }));

    const activities = logList.slice(0, 5).map((l, idx) => ({
      title: l.action || 'System Activity',
      detail: `${l.actorName || 'System'}${l.table_name ? ` · ${l.table_name}` : ''}`,
      time: l.created_at ? String(l.created_at).slice(0, 16).replace('T', ' ') : `Log #${idx + 1}`,
      color: '#C5A46D',
      status: l.actor_role || 'Active',
    }));

    const maxCatEnq = Math.max(1, ...catList.map((c) => Number(c.enquiries || 0)));
    const topBusinesses = catList.slice(0, 5).map((c) => ({
      name: c.category || 'Event Service',
      bookings: Number(c.enquiries || 0),
      revenue: Number(c.revenue || 0),
      performance: Math.round((Number(c.enquiries || 0) / maxCatEnq) * 100),
    }));

    return {
      kpis,
      revenue,
      currentTotal: paidRevenue,
      previousTotal,
      growth,
      bookingStatus,
      userDistribution,
      transactions,
      activities,
      topBusinesses,
    };
  }, [range, days, liveMetrics]);

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <motion.div variants={fadeUp} className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Admin Overview</h1>
          <p className="mt-1 text-muted">Monitor and manage your entire Memories 9 platform.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {range === 'Custom Range' && (
            <>
              <input type="date" className="input !w-auto" value={from} onChange={(e) => setFrom(e.target.value)} />
              <input type="date" className="input !w-auto" value={to} onChange={(e) => setTo(e.target.value)} />
            </>
          )}
          <FilterDropdown value={range} options={RANGE_OPTIONS} onChange={setRange} />
        </div>
      </motion.div>

      <div className="mb-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {data.kpis.map((k) => (
          <StatCard key={k.key} title={k.title} value={k.value} growth={k.growth} currency={k.currency} accent={k.accent} icon={ICONS[k.key]} />
        ))}
      </div>

      <motion.section variants={fadeUp} className="card mb-5 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold">Revenue Analytics</h3>
            <p className="text-xs text-muted">{range} · compared with the previous period</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-semibold">{inr(data.currentTotal)}</p>
            <p className="text-xs font-medium text-success">▲ {data.growth}% <span className="font-normal text-muted">vs {inr(data.previousTotal)}</span></p>
          </div>
        </div>
        <div className="mt-3"><RevenueChart data={data.revenue} animationKey={`${range}-${days}`} /></div>
        <div className="mt-2 flex gap-5 text-xs text-muted">
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-gold" />Current</span>
          <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-purple" />Previous</span>
        </div>
      </motion.section>

      <div className="mb-5 grid gap-5 lg:grid-cols-2">
        <motion.section variants={fadeUp} className="card p-5"><h3 className="mb-4 text-base font-semibold">Booking Status</h3><DonutChart data={data.bookingStatus} /></motion.section>
        <motion.section variants={fadeUp} className="card p-5"><h3 className="mb-4 text-base font-semibold">User Distribution</h3><DonutChart data={data.userDistribution} /></motion.section>
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-3">
        <motion.section variants={fadeUp} className="card p-5 xl:col-span-2"><h3 className="mb-3 text-base font-semibold">Recent Transactions</h3><RecentTransactions rows={data.transactions} /></motion.section>
        <motion.section variants={fadeUp} className="card p-5"><h3 className="mb-4 text-base font-semibold">Recent Activities</h3><ActivityTimeline items={data.activities} /></motion.section>
      </div>

      <motion.section variants={fadeUp} className="card p-5">
        <h3 className="mb-4 text-base font-semibold">Top Performing Businesses</h3>
        <BusinessPerformance items={data.topBusinesses} />
      </motion.section>
    </motion.div>
  );
}
