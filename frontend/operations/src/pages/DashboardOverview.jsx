import { useMemo } from 'react';
import KpiCard from '../components/dashboard/KpiCard';
import RecentEnquiriesTable from '../components/dashboard/RecentEnquiriesTable';
import UpcomingEventCard from '../components/dashboard/UpcomingEventCard';
import FollowUpCard from '../components/dashboard/FollowUpCard';
import { useApp } from '../context/AppContext';
import { TODAYS_FOLLOWUP, UPCOMING_EVENT } from '../data/dashboardData';
import {
  classifyFollowUp,
  formatDateDisplay,
  formatTime12h,
  getLocalDateStr,
  offsetDateStr,
} from '../utils/followUpUtils';

export default function DashboardOverview() {
  const { enquiries, bookings, followUps, quotations, searchQuery } = useApp();

  const kpiCards = useMemo(() => {
    const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;
    const totalEnquiriesCount = enquiries.length;
    const confirmedBookingsCount = bookings.filter((b) =>
      ['Confirmed', 'In Progress', 'Completed'].includes(b.status)
    ).length;
    const pendingFollowUps = followUps.filter((f) => f.status === 'Pending');
    const todayStr = getLocalDateStr();
    const todayPendingCount = pendingFollowUps.filter(
      (f) => f.scheduledDate === todayStr
    ).length;
    const totalQuotationsCount = quotations.length;
    const approvedQuotationsCount = quotations.filter(
      (q) => q.status === 'Approved'
    ).length;
    const conversionRate =
      totalEnquiriesCount > 0
        ? Math.round((confirmedBookingsCount / totalEnquiriesCount) * 100)
        : 0;

    return [
      // ROW 1: 1. New Enquiries, 2. Confirmed Bookings, 3. Pending Follow-ups
      {
        id: 'new-enquiries',
        title: 'New Enquiries',
        subtitle: 'Fresh customer leads',
        value: String(newEnquiriesCount),
        icon: 'sparkles',
        cardClass: 'bg-[#E8F0FE] border-[#C6DAF9] hover:border-[#3B6FC4]',
        titleClass: 'text-[#1E4B94]',
        subtitleClass: 'text-[#3B6FC4]',
        valueClass: 'text-[#1E4B94]',
        iconBgClass: 'bg-white/70 text-[#3B6FC4]',
        badgeText: `${newEnquiriesCount} Active`,
        badgeIcon: 'arrow-up-right',
        badgeClass: 'bg-white/70 text-[#3B6FC4]',
        route: '/enquiries?status=New',
      },
      {
        id: 'confirmed-bookings',
        title: 'Confirmed Bookings',
        subtitle: 'Successfully confirmed events',
        value: String(confirmedBookingsCount),
        icon: 'calendar-check',
        cardClass: 'bg-[#DDF3E5] border-[#B7E4C7] hover:border-[#218653]',
        titleClass: 'text-[#176B42]',
        subtitleClass: 'text-[#218653]',
        valueClass: 'text-[#176B42]',
        iconBgClass: 'bg-white/70 text-[#218653]',
        badgeText: '+12.1%',
        badgeIcon: 'arrow-up-right',
        badgeClass: 'bg-white/70 text-[#218653]',
        route: '/bookings',
      },
      {
        id: 'pending-followups',
        title: 'Pending Follow-ups',
        subtitle: 'Calls and customer communication requiring attention',
        value: String(pendingFollowUps.length),
        icon: 'phone-forwarded',
        cardClass: 'bg-[#FCE4E4] border-[#F5C2C2] hover:border-[#C45151]',
        titleClass: 'text-[#A83D3D]',
        subtitleClass: 'text-[#B54A4A]',
        valueClass: 'text-[#A83D3D]',
        iconBgClass: 'bg-white/70 text-[#C45151]',
        badgeText: `${todayPendingCount} Today`,
        badgeIcon: 'clock',
        badgeClass: 'bg-white/70 text-[#B54A4A]',
        route: '/follow-ups',
      },
      // ROW 2: 4. Total Enquiries, 5. Quotations Sent, 6. Conversion Rate
      {
        id: 'total-enquiries',
        title: 'Total Enquiries',
        subtitle: 'Overall enquiry pipeline',
        value: String(totalEnquiriesCount),
        icon: 'inbox',
        cardClass: 'bg-white border-[#E5E7EB] hover:border-[#CBD5E1]',
        titleClass: 'text-[#252525]',
        subtitleClass: 'text-[#6B7280]',
        valueClass: 'text-[#252525]',
        iconBgClass: 'bg-[#F8F9FA] text-[#64748B]',
        badgeText: 'Pipeline',
        badgeIcon: 'arrow-up-right',
        badgeClass: 'bg-[#F8F9FA] text-[#6B7280]',
        route: '/enquiries',
      },
      {
        id: 'quotations-sent',
        title: 'Quotations Sent',
        subtitle: 'Awaiting client approval',
        value: String(totalQuotationsCount),
        icon: 'file-text',
        cardClass: 'bg-white border-[#E5E7EB] hover:border-[#CBD5E1]',
        titleClass: 'text-[#252525]',
        subtitleClass: 'text-[#6B7280]',
        valueClass: 'text-[#252525]',
        iconBgClass: 'bg-[#F8F9FA] text-[#64748B]',
        badgeText: `${approvedQuotationsCount} Approved`,
        badgeIcon: 'arrow-up-right',
        badgeClass: 'bg-[#EDE9FE] text-[#7655B5]',
        route: '/my-enquiries?status=Quotation%20Sent',
      },
      {
        id: 'conversion-rate',
        title: 'Conversion Rate',
        subtitle: 'Enquiries converted into confirmed bookings',
        value: `${conversionRate}%`,
        icon: 'trending-up',
        cardClass: 'bg-white border-[#E5E7EB] hover:border-[#CBD5E1]',
        titleClass: 'text-[#252525]',
        subtitleClass: 'text-[#6B7280]',
        valueClass: 'text-[#252525]',
        iconBgClass: 'bg-[#F8F9FA] text-[#64748B]',
        badgeText: '+4.3%',
        badgeIcon: 'arrow-up-right',
        badgeClass: 'bg-[#DDF3E5] text-[#218653]',
        route: '/reports',
      },
    ];
  }, [enquiries, bookings, followUps, quotations]);

  const filteredEnquiries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = !query
      ? enquiries
      : enquiries.filter(
          (item) =>
            item.id.toLowerCase().includes(query) ||
            item.customer.toLowerCase().includes(query) ||
            item.city.toLowerCase().includes(query) ||
            item.category.toLowerCase().includes(query) ||
            item.status.toLowerCase().includes(query)
        );
    return list.slice(0, 4);
  }, [enquiries, searchQuery]);

  const pendingReminders = useMemo(() => {
    const now = new Date();
    const todayStr = getLocalDateStr(now);
    const tomorrowStr = offsetDateStr(1);

    const getUrgencyRank = (f) => {
      if (f.scheduledDate === todayStr) return 0;
      if (f.scheduledDate === tomorrowStr) return 1;
      if (classifyFollowUp(f, now) === 'overdue') return 2;
      return 3;
    };

    return followUps
      .filter((f) => f.status === 'Pending' && f.reminderNotification !== false)
      .slice()
      .sort((a, b) => {
        const rankCmp = getUrgencyRank(a) - getUrgencyRank(b);
        if (rankCmp !== 0) return rankCmp;
        const dateCmp = (a.scheduledDate || '').localeCompare(b.scheduledDate || '');
        if (dateCmp !== 0) return dateCmp;
        return (a.scheduledTime || '').localeCompare(b.scheduledTime || '');
      })
      .map((f) => {
        const bucket = classifyFollowUp(f, now);
        const deadlineLabel =
          f.scheduledDate === todayStr
            ? 'Due Today'
            : f.scheduledDate === tomorrowStr
            ? 'Due Tomorrow'
            : bucket === 'overdue'
            ? 'Overdue'
            : 'Upcoming';
        return {
          ...f,
          deadlineLabel,
          dueTime: f.scheduledDate
            ? `${formatDateDisplay(f.scheduledDate)} · ${formatTime12h(f.scheduledTime)}`
            : f.dueTime,
        };
      });
  }, [followUps]);

  const activeFollowUp = pendingReminders[0] || TODAYS_FOLLOWUP;

  return (
    <>
      {/* 6 KPI Summary Cards in Exact Order */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch"
      >
        {kpiCards.map((card) => (
          <KpiCard key={card.id} {...card} />
        ))}
      </section>

      {/* Main Overview Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <RecentEnquiriesTable enquiries={filteredEnquiries} />

        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <UpcomingEventCard event={UPCOMING_EVENT} />
          <FollowUpCard
            followUp={activeFollowUp}
            reminders={pendingReminders}
          />
        </div>
      </section>
    </>
  );
}
