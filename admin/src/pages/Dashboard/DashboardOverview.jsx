import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, CheckCircle2, ClipboardList, IndianRupee, Users } from 'lucide-react';
import { getDashboardData, RANGE_OPTIONS } from '../../data/dashboardData.js';
import { container, fadeUp } from '../../utils/motion.js';
import { inr } from '../../utils/format.js';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import RevenueChart from '../../components/charts/RevenueChart.jsx';
import DonutChart from '../../components/charts/DonutChart.jsx';
import ActivityTimeline from '../../components/dashboard/ActivityTimeline.jsx';
import RecentTransactions from '../../components/dashboard/RecentTransactions.jsx';
import BusinessPerformance from '../../components/dashboard/BusinessPerformance.jsx';

const ICONS = { users: Users, bookings: CalendarCheck, newOrders: ClipboardList, completed: CheckCircle2, revenue: IndianRupee };

export default function DashboardOverview() {
  const [range, setRange] = useState('Last 30 Days');
  const [from, setFrom] = useState('2026-11-01');
  const [to, setTo] = useState('2026-11-14');
  const days = Math.max(1, Math.round((new Date(to) - new Date(from)) / 864e5) + 1) || 14;
  const data = useMemo(() => getDashboardData(range, days), [range, days]);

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
