import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Calendar,
  CalendarCheck,
  Clock,
  CreditCard,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Inbox,
  MapPin,
  PhoneForwarded,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import {
  DonutChart,
  HorizontalBarChart,
  LineTrendChart,
  VerticalBarChart,
} from '../components/reports/AnalyticsCharts';
import { formatInr, getCustomerEnquiries } from '../utils/customerUtils';
import { getLocalDateStr } from '../utils/followUpUtils';
import {
  classifyFollowUp,
  computeVerifiedBookingFinancials,
  downloadAnalyticsPdf,
  exportAnalyticsCsv,
  exportAnalyticsExcel,
  getDateRangeBounds,
  getMonthLabel,
  isIsoInRange,
  normalizeToIsoDate,
} from '../utils/analyticsUtils';

const EVENT_CATEGORIES_ORDER = [
  'Wedding Photography',
  'Pre-Wedding Shoot',
  'Engagement Ceremony',
  'Maternity Photography',
  'Baby Photography',
  'Birthday Photography',
  'Other Events',
];

const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Follow-up Required',
  'Quotation Sent',
  'Negotiation',
  'Confirmed',
  'On Hold',
  'Lost',
];

const STATUS_COLORS = {
  New: '#3B82F6',
  Contacted: '#6366F1',
  'Follow-up Required': '#F59E0B',
  'Quotation Sent': '#8B5CF6',
  Negotiation: '#EC4899',
  Confirmed: '#2E9D70',
  'On Hold': '#9CA3AF',
  Lost: '#EF4444',
};

const SOURCE_ORDER = [
  'Website',
  'Instagram',
  'Facebook',
  'WhatsApp',
  'Referral',
  'Direct Visit',
  'Other Sources',
];

function mapCategoryBucket(cat) {
  const s = (cat || '').toLowerCase();
  if (s.includes('wedding') && !s.includes('pre')) return 'Wedding Photography';
  if (s.includes('pre-wedding') || s.includes('pre wedding')) return 'Pre-Wedding Shoot';
  if (s.includes('engagement')) return 'Engagement Ceremony';
  if (s.includes('maternity')) return 'Maternity Photography';
  if (s.includes('baby')) return 'Baby Photography';
  if (s.includes('birthday')) return 'Birthday Photography';
  return 'Other Events';
}

function mapSourceBucket(src) {
  const s = (src || '').toLowerCase();
  if (s.includes('web')) return 'Website';
  if (s.includes('insta')) return 'Instagram';
  if (s.includes('face')) return 'Facebook';
  if (s.includes('whats')) return 'WhatsApp';
  if (s.includes('refer')) return 'Referral';
  if (s.includes('direct') || s.includes('walk')) return 'Direct Visit';
  return 'Other Sources';
}

export default function ReportsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const {
    enquiries,
    customers,
    quotations,
    bookings,
    followUps,
    profile,
    searchQuery,
    getVerificationForEnquiry,
    getBookingProgress,
    showToast,
  } = useApp();

  // Filter State
  const [dateRange, setDateRange] = useState('all'); // all | today | week | month | 3months | year | custom
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [rmFilter, setRmFilter] = useState('All');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState('');
  const [tableSort, setTableSort] = useState('newest');
  const [selectedEnquiryStatusSlice, setSelectedEnquiryStatusSlice] = useState('');
  const [activeTab, setActiveTab] = useState('reports'); // 'reports' | 'analytics'

  const dateBounds = useMemo(
    () => getDateRangeBounds(dateRange, customStart, customEnd),
    [dateRange, customStart, customEnd]
  );

  const effectiveSearch = (localSearch || searchQuery || '').trim().toLowerCase();

  // Unique RMs for Admin filter
  const rmList = useMemo(() => {
    const set = new Set();
    enquiries.forEach((e) => {
      if (e.assignedTo) set.add(e.assignedTo);
    });
    followUps.forEach((f) => {
      if (f.rmName) set.add(f.rmName);
    });
    return ['All', ...Array.from(set)];
  }, [enquiries, followUps]);

  // Role-scoped base data
  const scopedEnquiries = useMemo(() => {
    const base = isAdmin
      ? enquiries
      : enquiries.filter(
          (e) =>
            !e.assignedTo ||
            (e.assignedToId && user?.id && e.assignedToId === user.id) ||
            String(e.assignedTo).toLowerCase() === String(user?.name || '').toLowerCase() ||
            String(e.assignedTo).toLowerCase() === String(profile.name || '').toLowerCase()
        );

    return base.filter((e) => {
      const iso = normalizeToIsoDate(e.receivedDate);
      if (dateRange !== 'all' && !isIsoInRange(iso, dateBounds)) return false;
      if (categoryFilter !== 'All' && mapCategoryBucket(e.category) !== categoryFilter) {
        return false;
      }
      if (isAdmin && rmFilter !== 'All' && e.assignedTo !== rmFilter) return false;
      if (selectedEnquiryStatusSlice && e.status !== selectedEnquiryStatusSlice) {
        return false;
      }
      if (effectiveSearch) {
        const match =
          e.id.toLowerCase().includes(effectiveSearch) ||
          (e.customer || '').toLowerCase().includes(effectiveSearch) ||
          (e.category || '').toLowerCase().includes(effectiveSearch) ||
          (e.city || '').toLowerCase().includes(effectiveSearch);
        if (!match) return false;
      }
      return true;
    });
  }, [
    enquiries,
    isAdmin,
    user?.name,
    profile.name,
    dateRange,
    dateBounds,
    categoryFilter,
    rmFilter,
    selectedEnquiryStatusSlice,
    effectiveSearch,
  ]);

  // Enriched Bookings with verified financials
  const scopedBookings = useMemo(() => {
    const enquiryIds = new Set(scopedEnquiries.map((e) => e.id));
    return bookings
      .map((b) => {
        const enq = enquiries.find((e) => e.id === b.enquiryId) || null;
        const ver = getVerificationForEnquiry(b.enquiryId);
        const prog = getBookingProgress(b.id);
        const fin = computeVerifiedBookingFinancials(b, ver, prog);
        const isCompleted =
          b.status === 'Completed' || Boolean(prog?.stages?.delivered?.completed);
        const displayStatus =
          b.status === 'Cancelled'
            ? 'Cancelled'
            : isCompleted
            ? 'Completed'
            : 'Confirmed';
        const bookingDateIso = normalizeToIsoDate(b.confirmedAt || b.date);
        const eventDateIso = normalizeToIsoDate(b.date);
        return {
          ...b,
          _enq: enq,
          _category: mapCategoryBucket(enq?.category || b.title),
          _fin: fin,
          _displayStatus: displayStatus,
          _bookingDateIso: bookingDateIso,
          _eventDateIso: eventDateIso,
        };
      })
      .filter((b) => {
        if (!isAdmin && b._enq && b._enq.assignedTo && b._enq.assignedTo !== user?.name && b._enq.assignedTo !== profile.name) {
          return false;
        }
        if (dateRange !== 'all' && !isIsoInRange(b._bookingDateIso, dateBounds)) {
          return false;
        }
        if (categoryFilter !== 'All' && b._category !== categoryFilter) return false;
        if (isAdmin && rmFilter !== 'All' && b._enq?.assignedTo !== rmFilter) return false;
        if (bookingStatusFilter !== 'All' && b._displayStatus !== bookingStatusFilter) {
          return false;
        }
        if (paymentStatusFilter !== 'All' && b._fin.paymentStatus !== paymentStatusFilter) {
          return false;
        }
        if (effectiveSearch) {
          const match =
            b.id.toLowerCase().includes(effectiveSearch) ||
            (b.customer || '').toLowerCase().includes(effectiveSearch) ||
            (b.venue || '').toLowerCase().includes(effectiveSearch) ||
            (b.title || '').toLowerCase().includes(effectiveSearch);
          if (!match) return false;
        }
        // Keep aligned if an enquiry-level status slice is active
        if (selectedEnquiryStatusSlice && b.enquiryId && !enquiryIds.has(b.enquiryId)) {
          return false;
        }
        return true;
      });
  }, [
    bookings,
    enquiries,
    getVerificationForEnquiry,
    getBookingProgress,
    isAdmin,
    user?.name,
    profile.name,
    dateRange,
    dateBounds,
    categoryFilter,
    rmFilter,
    bookingStatusFilter,
    paymentStatusFilter,
    effectiveSearch,
    selectedEnquiryStatusSlice,
    scopedEnquiries,
  ]);

  const scopedQuotations = useMemo(() => {
    const enqMap = new Map(enquiries.map((e) => [e.id, e]));
    return quotations.filter((q) => {
      const enq = enqMap.get(q.enquiryId);
      if (!isAdmin && enq?.assignedTo && enq.assignedTo !== user?.name && enq.assignedTo !== profile.name) {
        return false;
      }
      const iso = normalizeToIsoDate(q.sentDate || q.createdDate);
      if (dateRange !== 'all' && iso && !isIsoInRange(iso, dateBounds)) return false;
      if (categoryFilter !== 'All' && enq && mapCategoryBucket(enq.category) !== categoryFilter) {
        return false;
      }
      if (isAdmin && rmFilter !== 'All' && enq?.assignedTo !== rmFilter) return false;
      if (effectiveSearch) {
        const match =
          q.id.toLowerCase().includes(effectiveSearch) ||
          (q.customer || '').toLowerCase().includes(effectiveSearch) ||
          (q.packageName || '').toLowerCase().includes(effectiveSearch);
        if (!match) return false;
      }
      return true;
    });
  }, [
    quotations,
    enquiries,
    isAdmin,
    user?.name,
    profile.name,
    dateRange,
    dateBounds,
    categoryFilter,
    rmFilter,
    effectiveSearch,
  ]);

  const scopedFollowUps = useMemo(() => {
    return followUps
      .filter((f) => {
        if (!isAdmin && f.rmName && f.rmName !== user?.name && f.rmName !== profile.name) {
          return false;
        }
        if (dateRange !== 'all' && !isIsoInRange(f.scheduledDate, dateBounds)) {
          return false;
        }
        if (isAdmin && rmFilter !== 'All' && f.rmName !== rmFilter) return false;
        if (effectiveSearch) {
          const match =
            (f.customer || '').toLowerCase().includes(effectiveSearch) ||
            (f.enquiryId || '').toLowerCase().includes(effectiveSearch);
          if (!match) return false;
        }
        return true;
      })
      .map((f) => ({ ...f, _bucket: classifyFollowUp(f) }));
  }, [
    followUps,
    isAdmin,
    user?.name,
    profile.name,
    dateRange,
    dateBounds,
    rmFilter,
    effectiveSearch,
  ]);

  const scopedCustomers = useMemo(() => {
    return customers.filter((c) => {
      if (!isAdmin && c.assignedTo && c.assignedTo !== user?.name && c.assignedTo !== profile.name) {
        return false;
      }
      if (isAdmin && rmFilter !== 'All' && c.assignedTo && c.assignedTo !== rmFilter) {
        return false;
      }
      if (effectiveSearch) {
        const match =
          (c.name || '').toLowerCase().includes(effectiveSearch) ||
          (c.city || '').toLowerCase().includes(effectiveSearch) ||
          (c.id || '').toLowerCase().includes(effectiveSearch);
        if (!match) return false;
      }
      return true;
    });
  }, [customers, isAdmin, user?.name, profile.name, rmFilter, effectiveSearch]);

  // 3. Business Overview — 6 KPI Cards in Exact Order
  const revenueTotals = useMemo(() => {
    const active = scopedBookings.filter((b) => b._displayStatus !== 'Cancelled');
    const totalPackageValue = active.reduce((s, b) => s + b._fin.totalPackage, 0);
    const totalRevenue = active.reduce((s, b) => s + b._fin.totalReceived, 0);
    const advanceReceived = active.reduce((s, b) => s + b._fin.advanceReceived, 0);
    const additionalReceived = active.reduce((s, b) => s + b._fin.additionalReceived, 0);
    const outstandingBalance = active.reduce((s, b) => s + b._fin.remainingBalance, 0);
    const pendingPaymentsCount = active.filter((b) => b._fin.remainingBalance > 0).length;
    const avgBookingValue =
      active.length > 0 ? Math.round(totalPackageValue / active.length) : 0;

    return {
      totalPackageValue,
      totalRevenue,
      advanceReceived,
      additionalReceived,
      outstandingBalance,
      pendingPaymentsCount,
      avgBookingValue,
    };
  }, [scopedBookings]);

  const kpiCards = useMemo(() => {
    const totalEnq = scopedEnquiries.length;
    const newEnq = scopedEnquiries.filter((e) => e.status === 'New').length;
    const confBkg = scopedBookings.filter((b) => b._displayStatus !== 'Cancelled').length;
    const pendingFup = scopedFollowUps.filter((f) => f.status === 'Pending').length;
    const sentQtn = scopedQuotations.length;

    return [
      {
        id: 'total-enquiries',
        title: 'Total Enquiries',
        value: String(totalEnq),
        subtitle: 'Filtered enquiry pipeline',
        trend: '+14.2% vs prev',
        trendUp: true,
        icon: Inbox,
        cardClass: 'bg-white border-[#E8E0D2] hover:border-[#C5A46D]',
        iconClass: 'bg-[#FAF6EE] text-[#C5A46D]',
        route: '/my-enquiries',
      },
      {
        id: 'new-enquiries',
        title: 'New Enquiries',
        value: String(newEnq),
        subtitle: 'Awaiting first response',
        trend: `${totalEnq > 0 ? Math.round((newEnq / totalEnq) * 100) : 0}% of total`,
        trendUp: true,
        icon: Sparkles,
        cardClass: 'bg-[#EAF2FF] border-[#C6DAF9] hover:border-[#3B6FC4]',
        iconClass: 'bg-white text-[#1D5FBF]',
        route: '/my-enquiries?status=New',
      },
      {
        id: 'confirmed-bookings',
        title: 'Confirmed Bookings',
        value: String(confBkg),
        subtitle: 'Events locked with advance',
        trend: `${totalEnq > 0 ? Math.round((confBkg / totalEnq) * 100) : 0}% conv.`,
        trendUp: true,
        icon: CalendarCheck,
        cardClass: 'bg-[#E6F5EC] border-[#B7E4C7] hover:border-[#2E9D70]',
        iconClass: 'bg-white text-[#176B42]',
        route: '/bookings',
      },
      {
        id: 'pending-followups',
        title: 'Pending Follow-ups',
        value: String(pendingFup),
        subtitle: 'Scheduled customer touchpoints',
        trend: `${scopedFollowUps.filter((f) => f._bucket === 'overdue').length} overdue`,
        trendUp: scopedFollowUps.filter((f) => f._bucket === 'overdue').length === 0,
        icon: PhoneForwarded,
        cardClass: 'bg-[#FFF4D9] border-[#F0D999] hover:border-[#C5A46D]',
        iconClass: 'bg-white text-[#956716]',
        route: '/follow-ups',
      },
      {
        id: 'quotations-sent',
        title: 'Quotations Sent',
        value: String(sentQtn),
        subtitle: 'Proposals shared with clients',
        trend: `${scopedQuotations.filter((q) => q.status === 'Approved').length} approved`,
        trendUp: true,
        icon: FileText,
        cardClass: 'bg-[#FAF6EE] border-[#E8E0D2] hover:border-[#C5A46D]',
        iconClass: 'bg-white text-[#755A2A]',
        route: '/my-enquiries?status=Quotation%20Sent',
      },
      {
        id: 'total-revenue',
        title: 'Total Revenue',
        value: formatInr(revenueTotals.totalRevenue),
        subtitle: 'Verified payments received',
        trend: `${formatInr(revenueTotals.outstandingBalance)} due`,
        trendUp: true,
        icon: CreditCard,
        cardClass: 'bg-white border-[#C5A46D] hover:shadow-md',
        iconClass: 'bg-[#FAF6EE] text-[#C5A46D]',
        route: '/bookings',
      },
    ];
  }, [scopedEnquiries, scopedBookings, scopedFollowUps, scopedQuotations, revenueTotals]);

  // 4. Enquiry Analytics
  const enquiryByCategory = useMemo(() => {
    const counts = Object.fromEntries(EVENT_CATEGORIES_ORDER.map((c) => [c, 0]));
    scopedEnquiries.forEach((e) => {
      const bucket = mapCategoryBucket(e.category);
      counts[bucket] = (counts[bucket] || 0) + 1;
    });
    return EVENT_CATEGORIES_ORDER.map((label) => ({
      label,
      value: counts[label] || 0,
      color: '#C5A46D',
    }));
  }, [scopedEnquiries]);

  const enquiryByStatus = useMemo(() => {
    return ENQUIRY_STATUSES.map((st) => ({
      label: st,
      value: scopedEnquiries.filter((e) => e.status === st).length,
      color: STATUS_COLORS[st] || '#9CA3AF',
    }));
  }, [scopedEnquiries]);

  const monthlyEnquiryTrend = useMemo(() => {
    const map = new Map();
    scopedEnquiries.forEach((e) => {
      const iso = normalizeToIsoDate(e.receivedDate);
      const label = getMonthLabel(iso);
      map.set(label, (map.get(label) || 0) + 1);
    });
    return Array.from(map.entries()).map(([label, value]) => ({ label, value }));
  }, [scopedEnquiries]);

  const enquiryBySource = useMemo(() => {
    const counts = Object.fromEntries(SOURCE_ORDER.map((s) => [s, 0]));
    scopedEnquiries.forEach((e) => {
      const bucket = mapSourceBucket(e.source);
      counts[bucket] = (counts[bucket] || 0) + 1;
    });
    return SOURCE_ORDER.map((label) => ({ label, value: counts[label] || 0 }));
  }, [scopedEnquiries]);

  // 5. Revenue Analytics
  const monthlyRevenueTrend = useMemo(() => {
    const map = new Map();
    scopedBookings
      .filter((b) => b._displayStatus !== 'Cancelled')
      .forEach((b) => {
        const label = getMonthLabel(b._bookingDateIso || b._eventDateIso);
        map.set(label, (map.get(label) || 0) + b._fin.totalReceived);
      });
    return Array.from(map.entries()).map(([label, value]) => ({ label, value }));
  }, [scopedBookings]);

  const revenueByCategory = useMemo(() => {
    const map = new Map();
    scopedBookings
      .filter((b) => b._displayStatus !== 'Cancelled')
      .forEach((b) => {
        map.set(b._category, (map.get(b._category) || 0) + b._fin.totalReceived);
      });
    return Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [scopedBookings]);

  const paymentStatusDonut = useMemo(() => {
    const defs = [
      { label: 'Fully Paid', color: '#2E9D70' },
      { label: 'Advance Paid', color: '#3B82F6' },
      { label: 'Partially Paid', color: '#C5A46D' },
      { label: 'Payment Pending', color: '#EF4444' },
    ];
    return defs.map((d) => ({
      ...d,
      value: scopedBookings.filter((b) => b._fin.paymentStatus === d.label).length,
    }));
  }, [scopedBookings]);

  const pendingPaymentsList = useMemo(() => {
    return scopedBookings
      .filter((b) => b._displayStatus !== 'Cancelled' && b._fin.remainingBalance > 0)
      .sort((a, b) => b._fin.remainingBalance - a._fin.remainingBalance);
  }, [scopedBookings]);

  // 6. Booking Analytics & Conversion Funnel
  const bookingMetrics = useMemo(() => {
    const today = getLocalDateStr();
    const confirmed = scopedBookings.filter((b) => b._displayStatus === 'Confirmed');
    const completed = scopedBookings.filter((b) => b._displayStatus === 'Completed');
    const cancelled = scopedBookings.filter((b) => b._displayStatus === 'Cancelled');
    const upcoming = confirmed.filter((b) => !b._eventDateIso || b._eventDateIso >= today);
    return {
      total: scopedBookings.length,
      confirmed: confirmed.length,
      upcoming: upcoming.length,
      completed: completed.length,
      cancelled: cancelled.length,
      upcomingList: upcoming,
    };
  }, [scopedBookings]);

  const bookingStatusDonut = useMemo(
    () => [
      { label: 'Confirmed', value: bookingMetrics.confirmed, color: '#3B82F6' },
      { label: 'Completed', value: bookingMetrics.completed, color: '#2E9D70' },
      { label: 'Cancelled', value: bookingMetrics.cancelled, color: '#EF4444' },
    ],
    [bookingMetrics]
  );

  const monthlyBookingTrend = useMemo(() => {
    const map = new Map();
    scopedBookings.forEach((b) => {
      const label = getMonthLabel(b._eventDateIso || b._bookingDateIso);
      const cur = map.get(label) || { confirmed: 0, completed: 0 };
      if (b._displayStatus === 'Completed') cur.completed += 1;
      else if (b._displayStatus === 'Confirmed') cur.confirmed += 1;
      map.set(label, cur);
    });
    return Array.from(map.entries()).map(([label, v]) => ({
      label,
      value: v.confirmed,
      secondaryValue: v.completed,
    }));
  }, [scopedBookings]);

  const conversionFunnel = useMemo(() => {
    const total = scopedEnquiries.length;
    const contacted = scopedEnquiries.filter((e) => e.status !== 'New').length;
    const quoted = scopedEnquiries.filter((e) =>
      ['Quotation Sent', 'Negotiation', 'Confirmed'].includes(e.status)
    ).length;
    const negotiation = scopedEnquiries.filter((e) =>
      ['Negotiation', 'Confirmed'].includes(e.status)
    ).length;
    const confirmed = scopedBookings.filter((b) => b._displayStatus !== 'Cancelled').length;

    const pct = (n) => (total > 0 ? Math.round((n / total) * 100) : 0);
    return [
      { stage: 'Enquiries', count: total, pct: 100 },
      { stage: 'Contacted', count: contacted, pct: pct(contacted) },
      { stage: 'Quotations Sent', count: quoted, pct: pct(quoted) },
      { stage: 'Negotiation', count: negotiation, pct: pct(negotiation) },
      { stage: 'Confirmed Bookings', count: confirmed, pct: pct(confirmed) },
    ];
  }, [scopedEnquiries, scopedBookings]);

  // 7. Customer Analytics
  const customerAnalytics = useMemo(() => {
    const enriched = scopedCustomers.map((c) => {
      const custEnqs = getCustomerEnquiries(c, enquiries);
      const custBkgs = scopedBookings.filter(
        (b) =>
          b.customerId === c.id ||
          (b.customer || '').toLowerCase() === (c.name || '').toLowerCase()
      );
      const verifiedPaid = custBkgs.reduce((s, b) => s + b._fin.totalReceived, 0);
      const outstanding = custBkgs.reduce((s, b) => s + b._fin.remainingBalance, 0);
      const isBooked = custBkgs.length > 0;
      const isReturning = custBkgs.length > 1 || custEnqs.length > 1;
      const isNew = !isBooked && custEnqs.some((e) => e.status === 'New');
      const isInactive = !isBooked && custEnqs.every((e) => e.status === 'Lost' || e.status === 'On Hold');
      return {
        ...c,
        enquiriesCount: custEnqs.length,
        bookingsCount: custBkgs.length,
        verifiedPaid,
        outstanding,
        isBooked,
        isReturning,
        isNew,
        isInactive,
      };
    });

    const newCount = enriched.filter((c) => c.isNew).length;
    const returningCount = enriched.filter((c) => c.isReturning).length;
    const bookedCount = enriched.filter((c) => c.isBooked).length;
    const inactiveCount = enriched.filter((c) => c.isInactive).length;

    const cityMap = new Map();
    enriched.forEach((c) => {
      const city = c.city || 'Other';
      cityMap.set(city, (cityMap.get(city) || 0) + 1);
    });
    const byCity = Array.from(cityMap.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);

    const growthMap = new Map();
    enriched.forEach((c) => {
      const label = getMonthLabel(normalizeToIsoDate(c.createdAt) || '2026-12-01');
      growthMap.set(label, (growthMap.get(label) || 0) + 1);
    });
    const growth = Array.from(growthMap.entries()).map(([label, value]) => ({ label, value }));

    const topCustomers = [...enriched].sort((a, b) => b.verifiedPaid - a.verifiedPaid);

    return {
      total: enriched.length,
      newCount,
      returningCount,
      bookedCount,
      inactiveCount,
      byCity,
      growth,
      topCustomers,
    };
  }, [scopedCustomers, enquiries, scopedBookings]);

  // 8. Follow-up Analytics
  const followUpStats = useMemo(() => {
    const total = scopedFollowUps.length;
    const today = scopedFollowUps.filter((f) => f._bucket === 'today').length;
    const completed = scopedFollowUps.filter((f) => f._bucket === 'completed').length;
    const overdue = scopedFollowUps.filter((f) => f._bucket === 'overdue').length;
    const pending = scopedFollowUps.filter((f) => f.status === 'Pending').length;
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

    const trendMap = new Map();
    scopedFollowUps.forEach((f) => {
      const label = getMonthLabel(f.scheduledDate);
      const cur = trendMap.get(label) || { completed: 0, pending: 0 };
      if (f.status === 'Completed') cur.completed += 1;
      else cur.pending += 1;
      trendMap.set(label, cur);
    });
    const monthlyTrend = Array.from(trendMap.entries()).map(([label, v]) => ({
      label,
      value: v.completed,
      secondaryValue: v.pending,
    }));

    return { total, today, completed, pending, overdue, completionPct, monthlyTrend };
  }, [scopedFollowUps]);

  // 9. Relationship Manager Performance
  const teamPerformance = useMemo(() => {
    const names = new Set();
    scopedEnquiries.forEach((e) => names.add(e.assignedTo || profile.name));
    scopedFollowUps.forEach((f) => names.add(f.rmName || profile.name));
    if (names.size === 0) names.add(user?.name || profile.name);

    return Array.from(names).map((rmName) => {
      const rmEnqs = scopedEnquiries.filter((e) => (e.assignedTo || profile.name) === rmName);
      const contacted = rmEnqs.filter((e) => e.status !== 'New').length;
      const quoted = rmEnqs.filter((e) =>
        ['Quotation Sent', 'Negotiation', 'Confirmed'].includes(e.status)
      ).length;
      const rmBkgs = scopedBookings.filter(
        (b) => (b._enq?.assignedTo || profile.name) === rmName && b._displayStatus !== 'Cancelled'
      );
      const fupsDone = scopedFollowUps.filter(
        (f) => (f.rmName || profile.name) === rmName && f.status === 'Completed'
      ).length;
      const revenue = rmBkgs.reduce((s, b) => s + b._fin.totalReceived, 0);
      const conv = rmEnqs.length > 0 ? Math.round((rmBkgs.length / rmEnqs.length) * 100) : 0;
      return {
        rmName,
        assigned: rmEnqs.length,
        contacted,
        quoted,
        confirmed: rmBkgs.length,
        fupsDone,
        revenue,
        conv,
      };
    });
  }, [scopedEnquiries, scopedBookings, scopedFollowUps, profile.name, user?.name]);

  // 10. Top Performing Categories
  const topCategories = useMemo(() => {
    return EVENT_CATEGORIES_ORDER.map((cat) => {
      const catEnqs = scopedEnquiries.filter((e) => mapCategoryBucket(e.category) === cat);
      const catBkgs = scopedBookings.filter(
        (b) => b._category === cat && b._displayStatus !== 'Cancelled'
      );
      const rev = catBkgs.reduce((s, b) => s + b._fin.totalReceived, 0);
      const conv = catEnqs.length > 0 ? Math.round((catBkgs.length / catEnqs.length) * 100) : 0;
      return {
        name: cat,
        enquiries: catEnqs.length,
        bookings: catBkgs.length,
        revenue: rev,
        conversion: conv,
      };
    }).sort((a, b) => b.revenue - a.revenue || b.enquiries - a.enquiries);
  }, [scopedEnquiries, scopedBookings]);

  // Sorted Detailed Tables
  const sortedEnquiries = useMemo(() => {
    const arr = [...scopedEnquiries];
    arr.sort((a, b) =>
      tableSort === 'oldest'
        ? (a.receivedDate || '').localeCompare(b.receivedDate || '')
        : (b.receivedDate || '').localeCompare(a.receivedDate || '')
    );
    return arr;
  }, [scopedEnquiries, tableSort]);

  const sortedBookings = useMemo(() => {
    const arr = [...scopedBookings];
    arr.sort((a, b) =>
      tableSort === 'oldest'
        ? (a._eventDateIso || '').localeCompare(b._eventDateIso || '')
        : (b._eventDateIso || '').localeCompare(a._eventDateIso || '')
    );
    return arr;
  }, [scopedBookings, tableSort]);

  const hasActiveFilters =
    dateRange !== 'all' ||
    categoryFilter !== 'All' ||
    rmFilter !== 'All' ||
    bookingStatusFilter !== 'All' ||
    paymentStatusFilter !== 'All' ||
    Boolean(localSearch) ||
    Boolean(selectedEnquiryStatusSlice);

  const clearFilters = () => {
    setDateRange('all');
    setCustomStart('');
    setCustomEnd('');
    setCategoryFilter('All');
    setRmFilter('All');
    setBookingStatusFilter('All');
    setPaymentStatusFilter('All');
    setLocalSearch('');
    setSelectedEnquiryStatusSlice('');
  };

  return (
    <div className="flex flex-col gap-6 font-sans text-[#292929]">
      {/* 2. Analytics Dashboard Header & Export Controls */}
      <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-semibold text-[#292929] tracking-tight">
              Reports &amp; Analytics
            </h1>
            <p className="text-[13px] text-[#777777] mt-0.5">
              Monitor business performance, revenue, customer growth and booking activities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Internal Page Switcher: Reports | Analytics (Not in Sidebar) */}
            <div
              role="tablist"
              aria-label="Reports and Analytics sections"
              className="inline-flex rounded-full bg-[#FAF8F4] border border-[#E8E0D2] p-1 mr-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'reports'}
                onClick={() => setActiveTab('reports')}
                className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-colors ${
                  activeTab === 'reports'
                    ? 'bg-[#C5A46D] text-white shadow-sm'
                    : 'text-[#777777] hover:text-[#292929]'
                }`}
              >
                Reports
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'analytics'}
                onClick={() => setActiveTab('analytics')}
                className={`px-4 py-1.5 rounded-full text-[12px] font-semibold transition-colors ${
                  activeTab === 'analytics'
                    ? 'bg-[#C5A46D] text-white shadow-sm'
                    : 'text-[#777777] hover:text-[#292929]'
                }`}
              >
                Analytics
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                downloadAnalyticsPdf({
                  dateLabel: dateBounds.label,
                  kpis: kpiCards,
                  categories: topCategories,
                  bookings: sortedBookings,
                  pendingPayments: pendingPaymentsList,
                });
                showToast('Opened printable Memories 9 PDF report');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#292929] text-white text-[12px] font-semibold hover:opacity-90"
            >
              <Printer className="w-3.5 h-3.5" />
              Download PDF
            </button>

            <button
              type="button"
              onClick={() => {
                exportAnalyticsExcel({
                  dateLabel: dateBounds.label,
                  kpis: kpiCards,
                  enquiries: sortedEnquiries,
                  bookings: sortedBookings,
                  pendingPayments: pendingPaymentsList,
                });
                showToast('Exported Excel report (.xls)');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF6EE] border border-[#C5A46D] text-[#292929] text-[12px] font-semibold hover:bg-[#F3E5D0]"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#C5A46D]" />
              Export Excel
            </button>

            <button
              type="button"
              onClick={() => {
                exportAnalyticsCsv({
                  dateLabel: dateBounds.label,
                  kpis: kpiCards,
                  enquiries: sortedEnquiries,
                  bookings: sortedBookings,
                  pendingPayments: pendingPaymentsList,
                });
                showToast('Exported CSV report (.csv)');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E8E0D2] text-[#292929] text-[12px] font-semibold hover:border-[#C5A46D]"
            >
              <Download className="w-3.5 h-3.5 text-[#777777]" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Date Range Pills + Multi-Dimension Filters */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E8E0D2]">
          {[
            { id: 'all', label: 'All Time' },
            { id: 'today', label: 'Today' },
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
            { id: '3months', label: 'Last 3 Months' },
            { id: 'year', label: 'This Year' },
            { id: 'custom', label: 'Custom Date Range' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDateRange(opt.id)}
              className={`px-3 py-1 rounded-full text-[12px] font-semibold border transition-colors ${
                dateRange === opt.id
                  ? 'bg-[#C5A46D] border-[#C5A46D] text-white'
                  : 'bg-white border-[#E8E0D2] text-[#777777] hover:border-[#C5A46D] hover:text-[#292929]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {dateRange === 'custom' && (
          <div className="flex flex-wrap items-center gap-3 bg-[#FAF8F4] border border-[#E8E0D2] rounded-lg p-3 text-[12px]">
            <label className="flex items-center gap-2">
              <span className="text-[#777777]">From:</span>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="rounded-md border-[#E8E0D2] text-[12px]"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="text-[#777777]">To:</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="rounded-md border-[#E8E0D2] text-[12px]"
              />
            </label>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search customer, ID, category, city..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border-[#E8E0D2] text-[13px] text-[#292929] focus:border-[#C5A46D] focus:ring-[#C5A46D]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by event category"
            className="rounded-lg border-[#E8E0D2] text-[13px] text-[#292929] focus:border-[#C5A46D]"
          >
            <option value="All">All Categories</option>
            {EVENT_CATEGORIES_ORDER.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {isAdmin && (
            <select
              value={rmFilter}
              onChange={(e) => setRmFilter(e.target.value)}
              aria-label="Filter by Relationship Manager"
              className="rounded-lg border-[#E8E0D2] text-[13px] text-[#292929] focus:border-[#C5A46D]"
            >
              {rmList.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Managers' : r}
                </option>
              ))}
            </select>
          )}

          <select
            value={bookingStatusFilter}
            onChange={(e) => setBookingStatusFilter(e.target.value)}
            aria-label="Filter by booking status"
            className="rounded-lg border-[#E8E0D2] text-[13px] text-[#292929] focus:border-[#C5A46D]"
          >
            <option value="All">All Booking Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <div className="flex items-center gap-2">
            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              aria-label="Filter by payment status"
              className="w-full rounded-lg border-[#E8E0D2] text-[13px] text-[#292929] focus:border-[#C5A46D]"
            >
              <option value="All">All Payment Statuses</option>
              <option value="Fully Paid">Fully Paid</option>
              <option value="Advance Paid">Advance Paid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Payment Pending">Payment Pending</option>
            </select>

            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              title="Clear Filters"
              className="p-2 rounded-lg border border-[#E8E0D2] text-[#777777] hover:text-[#292929] hover:border-[#C5A46D] disabled:opacity-40 shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ANALYTICS TAB CONTENT */}
      {activeTab === 'analytics' && (
        <>
          {/* 3. Business Overview — 6 KPI Cards in Exact Order */}
          <section aria-label="Business Overview KPIs" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => navigate(card.route)}
              className={`text-left rounded-[14px] border p-4 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all flex flex-col justify-between gap-3 ${card.cardClass}`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <span className="text-[12px] font-semibold text-[#292929] leading-snug">
                  {card.title}
                </span>
                <span className={`w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 ${card.iconClass}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-[22px] font-semibold text-[#292929] tabular-nums tracking-tight">
                  {card.value}
                </p>
                <p className="text-[11px] text-[#777777] mt-0.5">{card.subtitle}</p>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-medium text-[#2E9D70]">
                {card.trendUp ? (
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5 text-[#C45151] shrink-0" />
                )}
                <span className={card.trendUp ? 'text-[#176B42]' : 'text-[#C45151]'}>
                  {card.trend}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* 4. Enquiry Performance */}
      <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E0D2] pb-3">
          <div>
            <h2 className="text-[17px] font-semibold text-[#292929]">Enquiry Performance</h2>
            <p className="text-[12px] text-[#777777]">
              Click any category or status slice to filter matching records.
            </p>
          </div>
          {selectedEnquiryStatusSlice && (
            <button
              type="button"
              onClick={() => setSelectedEnquiryStatusSlice('')}
              className="px-3 py-1 rounded-full bg-[#EAF2FF] text-[#1D5FBF] text-[12px] font-semibold"
            >
              Status: {selectedEnquiryStatusSlice} ×
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              A. Enquiries by Event Category
            </h3>
            <HorizontalBarChart
              data={enquiryByCategory}
              activeLabel={categoryFilter === 'All' ? '' : categoryFilter}
              onBarClick={(lbl) =>
                setCategoryFilter((prev) => (prev === lbl ? 'All' : lbl))
              }
            />
          </div>

          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              B. Enquiry Status Distribution
            </h3>
            <DonutChart
              data={enquiryByStatus}
              centerLabel="Enquiries"
              centerValue={String(scopedEnquiries.length)}
              activeLabel={selectedEnquiryStatusSlice}
              onSliceClick={(lbl) =>
                setSelectedEnquiryStatusSlice((prev) => (prev === lbl ? '' : lbl))
              }
            />
          </div>

          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              C. Monthly Enquiry Trends
            </h3>
            <LineTrendChart data={monthlyEnquiryTrend} color="#C5A46D" />
          </div>

          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              D. Enquiry Source Analysis
            </h3>
            <VerticalBarChart data={enquiryBySource} primaryColor="#C5A46D" />
          </div>
        </div>
      </section>

      {/* 5. Revenue Performance */}
      <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-5">
        <div className="border-b border-[#E8E0D2] pb-3">
          <h2 className="text-[17px] font-semibold text-[#292929]">Revenue Performance</h2>
          <p className="text-[12px] text-[#777777]">
            Calculated strictly from verified advance and additional payment records.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Total Booking Value', val: formatInr(revenueTotals.totalPackageValue), cls: 'bg-[#FAF8F4]' },
            { label: 'Verified Revenue', val: formatInr(revenueTotals.totalRevenue), cls: 'bg-[#E6F5EC] text-[#176B42]' },
            { label: 'Advance Received', val: formatInr(revenueTotals.advanceReceived), cls: 'bg-[#EAF2FF] text-[#1D5FBF]' },
            { label: 'Additional Payments', val: formatInr(revenueTotals.additionalReceived), cls: 'bg-[#E6F5EC] text-[#176B42]' },
            { label: 'Outstanding Balance', val: formatInr(revenueTotals.outstandingBalance), cls: 'bg-[#FCE8E8] text-[#C45151]' },
            { label: 'Avg. Booking Value', val: formatInr(revenueTotals.avgBookingValue), cls: 'bg-[#FFF4D9] text-[#956716]' },
          ].map((m) => (
            <div key={m.label} className={`rounded-xl border border-[#E8E0D2] p-3 ${m.cls}`}>
              <span className="text-[11px] text-[#777777] block">{m.label}</span>
              <strong className="text-[16px] font-semibold tabular-nums mt-1 block">
                {m.val}
              </strong>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              A. Monthly Revenue Trends
            </h3>
            <LineTrendChart
              data={monthlyRevenueTrend}
              color="#2E9D70"
              valueFormatter={(v) => formatInr(v)}
            />
          </div>

          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              B. Revenue by Event Category
            </h3>
            <HorizontalBarChart
              data={revenueByCategory}
              valueFormatter={(v) => formatInr(v)}
              onBarClick={(lbl) =>
                setCategoryFilter((prev) => (prev === lbl ? 'All' : lbl))
              }
            />
          </div>

          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              C. Payment Status Distribution
            </h3>
            <DonutChart
              data={paymentStatusDonut}
              centerLabel="Bookings"
              centerValue={String(scopedBookings.length)}
              activeLabel={paymentStatusFilter === 'All' ? '' : paymentStatusFilter}
              onSliceClick={(lbl) =>
                setPaymentStatusFilter((prev) => (prev === lbl ? 'All' : lbl))
              }
            />
          </div>

          <div className="rounded-xl border border-[#E8E0D2] p-4 flex flex-col gap-2">
            <h3 className="text-[14px] font-semibold text-[#292929]">
              D. Outstanding Payment Analysis
            </h3>
            {pendingPaymentsList.length === 0 ? (
              <p className="text-[13px] text-[#777777] py-6 text-center">
                No outstanding balances for the selected filters.
              </p>
            ) : (
              <div className="divide-y divide-[#E8E0D2] max-h-52 overflow-y-auto">
                {pendingPaymentsList.map((b) => (
                  <div key={b.id} className="py-2.5 flex items-center justify-between gap-2 text-[13px]">
                    <div className="min-w-0">
                      <strong className="text-[#292929] block truncate">{b.customer}</strong>
                      <span className="text-[11px] text-[#777777]">
                        {b.id} · {b._fin.paymentStatus}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <strong className="text-[#C45151] tabular-nums">
                        {formatInr(b._fin.remainingBalance)}
                      </strong>
                      <Link
                        to={`/bookings/${b.id}/track`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF6EE] border border-[#E8E0D2] text-[11px] font-semibold text-[#292929] hover:border-[#C5A46D]"
                      >
                        <Eye className="w-3 h-3 text-[#C5A46D]" /> View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Booking Performance & Conversion Funnel */}
      <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-5">
        <div className="border-b border-[#E8E0D2] pb-3">
          <h2 className="text-[17px] font-semibold text-[#292929]">Booking Performance</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Total Bookings', val: bookingMetrics.total, cls: 'bg-[#FAF8F4]' },
            { label: 'Confirmed', val: bookingMetrics.confirmed, cls: 'bg-[#EAF2FF] text-[#1D5FBF]' },
            { label: 'Upcoming Events', val: bookingMetrics.upcoming, cls: 'bg-[#FFF4D9] text-[#956716]' },
            { label: 'Completed Events', val: bookingMetrics.completed, cls: 'bg-[#E6F5EC] text-[#176B42]' },
            { label: 'Cancelled', val: bookingMetrics.cancelled, cls: 'bg-[#FCE8E8] text-[#C45151]' },
          ].map((b) => (
            <div key={b.label} className={`rounded-xl border border-[#E8E0D2] p-3 ${b.cls}`}>
              <span className="text-[11px] text-[#777777] block">{b.label}</span>
              <strong className="text-[18px] font-semibold tabular-nums mt-1 block">{b.val}</strong>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              A. Monthly Booking Trends (Confirmed vs Completed)
            </h3>
            <VerticalBarChart
              data={monthlyBookingTrend}
              primaryLabel="Confirmed"
              secondaryLabel="Completed"
              primaryColor="#3B82F6"
              secondaryColor="#2E9D70"
            />
          </div>

          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              B. Booking Status Distribution
            </h3>
            <DonutChart
              data={bookingStatusDonut}
              centerLabel="Bookings"
              centerValue={String(bookingMetrics.total)}
              activeLabel={bookingStatusFilter === 'All' ? '' : bookingStatusFilter}
              onSliceClick={(lbl) =>
                setBookingStatusFilter((prev) => (prev === lbl ? 'All' : lbl))
              }
            />
          </div>

          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              C. Upcoming Photography Events
            </h3>
            {bookingMetrics.upcomingList.length === 0 ? (
              <p className="text-[13px] text-[#777777] py-4">No upcoming events.</p>
            ) : (
              <div className="divide-y divide-[#E8E0D2] max-h-52 overflow-y-auto">
                {bookingMetrics.upcomingList.map((ev) => (
                  <div key={ev.id} className="py-2 flex items-center justify-between gap-2 text-[12px]">
                    <div>
                      <strong className="text-[#292929] block">{ev.customer}</strong>
                      <span className="text-[#777777] flex items-center gap-2">
                        <span>{ev._category}</span> ·{' '}
                        <span className="inline-flex items-center gap-0.5">
                          <MapPin className="w-3 h-3 text-[#C5A46D]" /> {ev.venue}
                        </span>
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-medium text-[#292929] block tabular-nums">{ev.date}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#EAF2FF] text-[#1D5FBF] text-[10px] font-semibold">
                        {ev._displayStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[#E8E0D2] p-4">
            <h3 className="text-[14px] font-semibold text-[#292929] mb-3">
              D. Booking Conversion Funnel
            </h3>
            <div className="flex flex-col gap-2.5">
              {conversionFunnel.map((f) => (
                <div key={f.stage} className="flex flex-col gap-1">
                  <div className="flex justify-between text-[12px]">
                    <span className="font-medium text-[#292929]">{f.stage}</span>
                    <span className="text-[#777777] tabular-nums">
                      <strong className="text-[#292929]">{f.count}</strong> ({f.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#F3EFE7] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C5A46D]"
                      style={{ width: `${Math.max(f.count > 0 ? 4 : 0, f.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Customer Insights & 8. Follow-up Performance */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-4">
          <div className="border-b border-[#E8E0D2] pb-3 flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[#292929] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#C5A46D]" /> Customer Insights
            </h2>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center">
            {[
              { label: 'Total', val: customerAnalytics.total },
              { label: 'New', val: customerAnalytics.newCount },
              { label: 'Returning', val: customerAnalytics.returningCount },
              { label: 'Booked', val: customerAnalytics.bookedCount },
              { label: 'Inactive', val: customerAnalytics.inactiveCount },
            ].map((c) => (
              <div key={c.label} className="rounded-lg border border-[#E8E0D2] bg-[#FAF8F4] p-2">
                <span className="text-[11px] text-[#777777] block">{c.label}</span>
                <strong className="text-[16px] text-[#292929] tabular-nums">{c.val}</strong>
              </div>
            ))}
          </div>

          <DonutChart
            data={[
              { label: 'New Customers', value: customerAnalytics.newCount, color: '#3B82F6' },
              { label: 'Returning Customers', value: customerAnalytics.returningCount, color: '#2E9D70' },
              { label: 'Booked Customers', value: customerAnalytics.bookedCount, color: '#C5A46D' },
            ]}
            centerLabel="Customers"
            centerValue={String(customerAnalytics.total)}
          />

          <div className="rounded-xl border border-[#E8E0D2] p-3">
            <h3 className="text-[13px] font-semibold text-[#292929] mb-2">
              Customer Location Analysis
            </h3>
            <HorizontalBarChart data={customerAnalytics.byCity.slice(0, 5)} />
          </div>
        </section>

        <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-4">
          <div className="border-b border-[#E8E0D2] pb-3 flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[#292929] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C5A46D]" /> Follow-up Performance
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E6F5EC] text-[#176B42] text-[12px] font-semibold">
              {followUpStats.completionPct}% Completion
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center">
            <div className="rounded-lg border border-[#E8E0D2] bg-[#FAF8F4] p-2">
              <span className="text-[11px] text-[#777777] block">Total</span>
              <strong className="text-[16px] tabular-nums">{followUpStats.total}</strong>
            </div>
            <div className="rounded-lg border border-[#C6DAF9] bg-[#EAF2FF] p-2">
              <span className="text-[11px] text-[#1D5FBF] block">Today</span>
              <strong className="text-[16px] text-[#1D5FBF] tabular-nums">{followUpStats.today}</strong>
            </div>
            <div className="rounded-lg border border-[#B7E4C7] bg-[#E6F5EC] p-2">
              <span className="text-[11px] text-[#176B42] block">Completed</span>
              <strong className="text-[16px] text-[#176B42] tabular-nums">{followUpStats.completed}</strong>
            </div>
            <div className="rounded-lg border border-[#F0D999] bg-[#FFF4D9] p-2">
              <span className="text-[11px] text-[#956716] block">Pending</span>
              <strong className="text-[16px] text-[#956716] tabular-nums">{followUpStats.pending}</strong>
            </div>
            <div className="rounded-lg border border-[#F5C2C2] bg-[#FCE8E8] p-2">
              <span className="text-[11px] text-[#C45151] block">Overdue</span>
              <strong className="text-[16px] text-[#C45151] tabular-nums">{followUpStats.overdue}</strong>
            </div>
          </div>

          <DonutChart
            data={[
              { label: 'Completed', value: followUpStats.completed, color: '#2E9D70' },
              { label: 'Pending', value: followUpStats.pending - followUpStats.overdue, color: '#F59E0B' },
              { label: 'Overdue', value: followUpStats.overdue, color: '#EF4444' },
            ]}
            centerLabel="Follow-ups"
            centerValue={String(followUpStats.total)}
          />

          <div className="rounded-xl border border-[#E8E0D2] p-3">
            <h3 className="text-[13px] font-semibold text-[#292929] mb-2">
              Monthly Follow-up Trends (Completed vs Pending)
            </h3>
            <VerticalBarChart
              data={followUpStats.monthlyTrend}
              primaryLabel="Completed"
              secondaryLabel="Pending"
              primaryColor="#2E9D70"
              secondaryColor="#F59E0B"
            />
          </div>
        </section>
      </div>
        </>
      )}

      {/* REPORTS TAB CONTENT */}
      {activeTab === 'reports' && (
        <>
          {/* 9. Team Performance & 10. Top Performing Categories */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-4">
          <div className="border-b border-[#E8E0D2] pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-[17px] font-semibold text-[#292929]">Team Performance</h2>
              <p className="text-[12px] text-[#777777]">
                {isAdmin
                  ? 'Relationship Manager comparison across all assigned leads.'
                  : 'Your individual Relationship Manager performance metrics.'}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead>
                <tr className="border-b border-[#E8E0D2] text-[#777777]">
                  <th className="py-2 pr-3 font-semibold">RM Name</th>
                  <th className="py-2 px-2 font-semibold">Assigned</th>
                  <th className="py-2 px-2 font-semibold">Contacted</th>
                  <th className="py-2 px-2 font-semibold">Quoted</th>
                  <th className="py-2 px-2 font-semibold">Confirmed</th>
                  <th className="py-2 px-2 font-semibold">Follow-ups</th>
                  <th className="py-2 px-2 font-semibold">Revenue</th>
                  <th className="py-2 pl-2 font-semibold">Conv %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E0D2]">
                {teamPerformance.map((rm) => (
                  <tr key={rm.rmName} className="hover:bg-[#FAF8F4]">
                    <td className="py-2.5 pr-3 font-semibold text-[#292929]">{rm.rmName}</td>
                    <td className="py-2.5 px-2 tabular-nums">{rm.assigned}</td>
                    <td className="py-2.5 px-2 tabular-nums">{rm.contacted}</td>
                    <td className="py-2.5 px-2 tabular-nums">{rm.quoted}</td>
                    <td className="py-2.5 px-2 tabular-nums font-medium text-[#176B42]">{rm.confirmed}</td>
                    <td className="py-2.5 px-2 tabular-nums">{rm.fupsDone}</td>
                    <td className="py-2.5 px-2 tabular-nums font-semibold">{formatInr(rm.revenue)}</td>
                    <td className="py-2.5 pl-2 tabular-nums font-semibold text-[#C5A46D]">{rm.conv}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="xl:col-span-5 bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-3">
          <div className="border-b border-[#E8E0D2] pb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-[#C5A46D]" />
            <h2 className="text-[17px] font-semibold text-[#292929]">
              Top Performing Categories
            </h2>
          </div>

          <div className="flex flex-col gap-2">
            {topCategories.slice(0, 5).map((cat, idx) => (
              <div
                key={cat.name}
                className={`rounded-xl border p-3 flex items-center justify-between gap-2 text-[12px] ${
                  idx === 0
                    ? 'bg-[#FAF6EE] border-[#C5A46D]'
                    : 'bg-white border-[#E8E0D2]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <strong className="text-[13px] text-[#292929] truncate">{cat.name}</strong>
                    {idx === 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#C5A46D] text-white text-[10px] font-semibold">
                        #1 Top
                      </span>
                    )}
                  </div>
                  <span className="text-[#777777]">
                    {cat.enquiries} enquiries · {cat.bookings} bookings · {cat.conversion}% conv.
                  </span>
                </div>
                <strong className="text-[14px] text-[#292929] tabular-nums shrink-0">
                  {formatInr(cat.revenue)}
                </strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 11. Detailed Analytics Tables */}
      <section className="bg-white rounded-[14px] border border-[#E8E0D2] p-5 shadow-sm flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E0D2] pb-3">
          <h2 className="text-[17px] font-semibold text-[#292929]">
            Detailed Analytics Records
          </h2>
          <select
            value={tableSort}
            onChange={(e) => setTableSort(e.target.value)}
            aria-label="Sort detailed tables"
            className="rounded-lg border-[#E8E0D2] text-[12px] text-[#292929]"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
          </select>
        </div>

        {/* A. Recent Enquiries */}
        <div>
          <h3 className="text-[14px] font-semibold text-[#292929] mb-2">
            A. Recent Enquiries ({sortedEnquiries.length})
          </h3>
          <div className="overflow-x-auto border border-[#E8E0D2] rounded-xl">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead className="bg-[#FAF8F4] text-[#777777]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Enquiry ID</th>
                  <th className="py-2.5 px-3 font-semibold">Customer</th>
                  <th className="py-2.5 px-3 font-semibold">Event Category</th>
                  <th className="py-2.5 px-3 font-semibold">Enquiry Date</th>
                  <th className="py-2.5 px-3 font-semibold">Assigned Manager</th>
                  <th className="py-2.5 px-3 font-semibold">Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E0D2]">
                {sortedEnquiries.slice(0, 8).map((e) => (
                  <tr key={e.id} className="hover:bg-[#FAF8F4]">
                    <td className="py-2.5 px-3 font-medium tabular-nums">{e.id}</td>
                    <td className="py-2.5 px-3 font-semibold text-[#292929]">{e.customer}</td>
                    <td className="py-2.5 px-3">{e.category}</td>
                    <td className="py-2.5 px-3 tabular-nums">{e.receivedDate}</td>
                    <td className="py-2.5 px-3">{e.assignedTo}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full bg-[#FAF6EE] border border-[#E8E0D2] text-[11px] font-medium">
                        {e.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <Link to={`/enquiries/${e.id}`} className="text-[#C5A46D] font-semibold hover:underline">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* B. Recent Confirmed Bookings */}
        <div>
          <h3 className="text-[14px] font-semibold text-[#292929] mb-2">
            B. Recent Confirmed Bookings ({sortedBookings.length})
          </h3>
          <div className="overflow-x-auto border border-[#E8E0D2] rounded-xl">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead className="bg-[#FAF8F4] text-[#777777]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Booking ID</th>
                  <th className="py-2.5 px-3 font-semibold">Customer</th>
                  <th className="py-2.5 px-3 font-semibold">Event Date</th>
                  <th className="py-2.5 px-3 font-semibold">Package Amount</th>
                  <th className="py-2.5 px-3 font-semibold">Payment Received</th>
                  <th className="py-2.5 px-3 font-semibold">Remaining Balance</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E0D2]">
                {sortedBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAF8F4]">
                    <td className="py-2.5 px-3 font-medium tabular-nums">{b.id}</td>
                    <td className="py-2.5 px-3 font-semibold text-[#292929]">{b.customer}</td>
                    <td className="py-2.5 px-3 tabular-nums">{b.date}</td>
                    <td className="py-2.5 px-3 tabular-nums">{formatInr(b._fin.totalPackage)}</td>
                    <td className="py-2.5 px-3 tabular-nums text-[#176B42] font-semibold">
                      {formatInr(b._fin.totalReceived)}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-[#C45151]">
                      {formatInr(b._fin.remainingBalance)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <Link to={`/bookings/${b.id}/track`} className="text-[#C5A46D] font-semibold hover:underline">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* C. Pending Payments */}
        <div>
          <h3 className="text-[14px] font-semibold text-[#292929] mb-2">
            C. Pending Payments ({pendingPaymentsList.length})
          </h3>
          <div className="overflow-x-auto border border-[#E8E0D2] rounded-xl">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead className="bg-[#FAF8F4] text-[#777777]">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Customer</th>
                  <th className="py-2.5 px-3 font-semibold">Booking ID</th>
                  <th className="py-2.5 px-3 font-semibold">Total Amount</th>
                  <th className="py-2.5 px-3 font-semibold">Amount Paid</th>
                  <th className="py-2.5 px-3 font-semibold">Remaining Balance</th>
                  <th className="py-2.5 px-3 font-semibold">Payment Status</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E0D2]">
                {pendingPaymentsList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-4 text-center text-[#777777]">
                      All bookings are fully paid.
                    </td>
                  </tr>
                ) : (
                  pendingPaymentsList.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF8F4]">
                      <td className="py-2.5 px-3 font-semibold text-[#292929]">{p.customer}</td>
                      <td className="py-2.5 px-3 tabular-nums">{p.id}</td>
                      <td className="py-2.5 px-3 tabular-nums">{formatInr(p._fin.totalPackage)}</td>
                      <td className="py-2.5 px-3 tabular-nums text-[#176B42]">{formatInr(p._fin.totalReceived)}</td>
                      <td className="py-2.5 px-3 tabular-nums font-semibold text-[#C45151]">
                        {formatInr(p._fin.remainingBalance)}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full bg-[#FFF4D9] text-[#956716] text-[11px] font-semibold">
                          {p._fin.paymentStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Link to={`/bookings/${p.id}/track`} className="text-[#C5A46D] font-semibold hover:underline">
                          Verify Balance
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
        </>
      )}
    </div>
  );
}
