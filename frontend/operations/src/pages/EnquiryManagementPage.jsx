import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Inbox,
  Mail,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import AddEnquiryModal from '../components/modals/AddEnquiryModal';
import EnquiryDetailsDrawer from '../components/enquiries/EnquiryDetailsDrawer';
import SendQuotationModal from '../components/enquiries/SendQuotationModal';
import { computeQuotationPricing } from '../components/quotations/QuotationDetailModal';
import FollowUpModal from '../components/followups/FollowUpModal';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { STATUS_BADGE_MAP } from '../data/dashboardData';
import { formatInr } from '../utils/customerUtils';
import { downloadQuotationPdf } from '../utils/pdfQuotation';
import {
  buildMailtoHref,
  buildTelHref,
  formatDateDisplay,
  getLocalDateStr,
  offsetDateStr,
} from '../utils/followUpUtils';

const STATUS_TABS = [
  'All',
  'New',
  'Contacted',
  'Follow-up Required',
  'Quotation Sent',
  'Confirmed',
  'Lost',
];

const CATEGORIES = [
  'Wedding Photography',
  'Pre-Wedding Shoot',
  'Engagement Ceremony',
  'Maternity & Album',
  'Birthday Photography',
  'Corporate Events',
  'Other',
];

const PRIORITY_BADGE = {
  High: 'bg-[#FCE4E4] text-[#C45151]',
  Medium: 'bg-[#FFF3D8] text-[#956716]',
  Low: 'bg-[#F1F3F5] text-[#6B7280]',
};

const PRIORITY_WEIGHT = { High: 3, Medium: 2, Low: 1 };

export default function EnquiryManagementPage({ onlyMine = false }) {
  const {
    enquiries,
    followUps,
    quotations,
    profile,
    searchQuery,
    updateEnquiryStatus,
    approveQuotation,
    deleteQuotation,
    logCommunication,
    showToast,
  } = useApp();
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || 'All';

  const [activeStatus, setActiveStatus] = useState(
    STATUS_TABS.includes(initialStatus) ? initialStatus : 'All'
  );
  const [localSearch, setLocalSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [dateRangeMode, setDateRangeMode] = useState('All');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [drawerEnquiryId, setDrawerEnquiryId] = useState(null);
  const [quoteEnquiry, setQuoteEnquiry] = useState(null);
  const [viewQuoteState, setViewQuoteState] = useState(null);
  const [followUpTarget, setFollowUpTarget] = useState(null);

  // Role-based scope: RLS on the backend already enforces that RMs only receive their
  // assigned enquiries from the API. No client-side UUID filter needed — it causes 0
  // results when assignedToId hasn't been populated yet on the first hydration cycle.
  const scopedEnquiries = useMemo(() => {
    return enquiries;
  }, [enquiries]);

  // Exact 4 Summary Cards:
  // Row 1: 1. New Enquiries (#E8F0FE), 2. Confirmed Enquiries (#DDF3E5)
  // Row 2: 3. Follow-up Required (#FFF3D8), 4. Total Assigned Enquiries (#FFFFFF)
  const summaryCards = useMemo(() => {
    const newCount = scopedEnquiries.filter((e) => e.status === 'New').length;
    const confirmedCount = scopedEnquiries.filter((e) => e.status === 'Confirmed').length;
    const followUpCount = scopedEnquiries.filter(
      (e) => e.status === 'Follow-up Required'
    ).length;
    const totalCount = scopedEnquiries.length;

    return [
      {
        id: 'New',
        label: 'New Enquiries',
        desc: 'Awaiting first contact.',
        count: newCount,
        icon: Sparkles,
        cardClass: 'bg-[#E8F0FE] border-[#C6DAF9] hover:border-[#285DA8]',
        textClass: 'text-[#285DA8]',
        iconWrapClass: 'bg-white/75 text-[#285DA8]',
      },
      {
        id: 'Confirmed',
        label: 'Confirmed Enquiries',
        desc: 'Successfully converted into bookings.',
        count: confirmedCount,
        icon: CheckCircle2,
        cardClass: 'bg-[#DDF3E5] border-[#B7E4C7] hover:border-[#176B42]',
        textClass: 'text-[#176B42]',
        iconWrapClass: 'bg-white/75 text-[#176B42]',
      },
      {
        id: 'Follow-up Required',
        label: 'Follow-up Required',
        desc: 'Pending RM touchpoint.',
        count: followUpCount,
        icon: Clock,
        cardClass: 'bg-[#FFF3D8] border-[#F6DFB0] hover:border-[#956716]',
        textClass: 'text-[#956716]',
        iconWrapClass: 'bg-white/75 text-[#956716]',
      },
      {
        id: 'All',
        label: 'Total Assigned Enquiries',
        desc: 'All active assigned customer enquiries.',
        count: totalCount,
        icon: Inbox,
        cardClass: 'bg-white border-[#E5E7EB] hover:border-[#64748B]',
        textClass: 'text-[#252525]',
        iconWrapClass: 'bg-[#F8F9FA] text-[#64748B]',
      },
    ];
  }, [scopedEnquiries]);

  // Tab counts
  const statusCounts = useMemo(() => {
    const map = { All: scopedEnquiries.length };
    STATUS_TABS.slice(1).forEach((st) => {
      map[st] = scopedEnquiries.filter((e) => e.status === st).length;
    });
    return map;
  }, [scopedEnquiries]);

  const handleStatusTab = (status) => {
    setActiveStatus(status);
    if (status === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ status });
    }
  };

  const resetFilters = () => {
    setLocalSearch('');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setDateRangeMode('All');
    setCustomStartDate('');
    setCustomEndDate('');
    setSortBy('newest');
    handleStatusTab('All');
  };

  const hasActiveFilters =
    localSearch ||
    activeStatus !== 'All' ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All' ||
    dateRangeMode !== 'All' ||
    customStartDate ||
    customEndDate ||
    sortBy !== 'newest';

  const getNextFollowUpInfo = (item) => {
    const pending = followUps.find(
      (f) => f.enquiryId === item.id && f.status === 'Pending'
    );
    return {
      label: pending ? pending.dueTime : item.nextFollowUpDate || 'Not scheduled',
      sortKey: pending
        ? `${pending.scheduledDate}T${pending.scheduledTime}`
        : '9999-12-31T23:59',
    };
  };

  const filtered = useMemo(() => {
    const q = (localSearch || searchQuery).trim().toLowerCase();
    const todayStr = getLocalDateStr();
    const weekEndStr = offsetDateStr(7);
    const monthPrefix = todayStr.slice(0, 7);

    const list = scopedEnquiries.filter((item) => {
      if (activeStatus !== 'All' && item.status !== activeStatus) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && (item.priority || 'Medium') !== priorityFilter) {
        return false;
      }

      if (dateRangeMode === 'Today' && item.eventDateIso !== todayStr) return false;
      if (
        dateRangeMode === 'This Week' &&
        (!item.eventDateIso || item.eventDateIso < todayStr || item.eventDateIso > weekEndStr)
      ) {
        return false;
      }
      if (
        dateRangeMode === 'This Month' &&
        (!item.eventDateIso || !item.eventDateIso.startsWith(monthPrefix))
      ) {
        return false;
      }
      if (dateRangeMode === 'Custom') {
        if (customStartDate && (!item.eventDateIso || item.eventDateIso < customStartDate)) {
          return false;
        }
        if (customEndDate && (!item.eventDateIso || item.eventDateIso > customEndDate)) {
          return false;
        }
      }

      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.customer.toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        (item.email || '').toLowerCase().includes(q) ||
        (item.city || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return (a.receivedDate || '').localeCompare(b.receivedDate || '');
        case 'event_date':
          return (a.eventDateIso || '9999-12-31').localeCompare(
            b.eventDateIso || '9999-12-31'
          );
        case 'highest_priority':
          return (
            (PRIORITY_WEIGHT[b.priority || 'Medium'] || 0) -
            (PRIORITY_WEIGHT[a.priority || 'Medium'] || 0)
          );
        case 'next_followup':
          return getNextFollowUpInfo(a).sortKey.localeCompare(
            getNextFollowUpInfo(b).sortKey
          );
        case 'newest':
        default:
          return (b.receivedDate || '').localeCompare(a.receivedDate || '');
      }
    });
  }, [
    scopedEnquiries,
    localSearch,
    searchQuery,
    activeStatus,
    categoryFilter,
    priorityFilter,
    dateRangeMode,
    customStartDate,
    customEndDate,
    sortBy,
    followUps,
  ]);

  const drawerEnquiry = useMemo(
    () => enquiries.find((e) => e.id === drawerEnquiryId) || null,
    [enquiries, drawerEnquiryId]
  );

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      showToast('No enquiries to export');
      return;
    }
    const headers = [
      'Enquiry ID',
      'Customer',
      'City',
      'Phone',
      'Email',
      'Category',
      'Event Date',
      'Priority',
      'Source',
      'Status',
      'Assigned RM',
    ];
    const escapeCell = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
    const rows = filtered.map((item) =>
      [
        item.id,
        item.customer,
        item.city,
        item.phone,
        item.email,
        item.category,
        item.eventDate,
        item.priority || 'Medium',
        item.source || 'Website',
        item.status,
        item.assignedTo,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'assigned-enquiries.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} assigned enquiries to CSV`);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* 1. Four Summary Cards in 2-Column Layout (2 Rows) */}
      <section
        aria-label="Assigned Enquiries Summary"
        className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleStatusTab(card.id)}
              className={`text-left rounded-[14px] border p-gutter-lg shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-state-change ease-state-change flex items-center justify-between gap-gutter-md ${card.cardClass}`}
            >
              <div>
                <span className={`text-[15px] font-semibold block ${card.textClass}`}>
                  {card.label}
                </span>
                <p
                  className={`text-[28px] leading-[36px] font-semibold tracking-tight tabular-nums mt-1 ${card.textClass}`}
                >
                  {card.count}
                </p>
                <p className={`text-[13px] mt-0.5 opacity-85 ${card.textClass}`}>
                  {card.desc}
                </p>
              </div>
              <span
                className={`inline-flex items-center justify-center w-12 h-12 rounded-lg shrink-0 ${card.iconWrapClass}`}
              >
                <Icon className="w-6 h-6" />
              </span>
            </button>
          );
        })}
      </section>

      {/* 2. Top Action Bar + Filter & Search Section */}
      <section
        aria-label="Filter and Search Assigned Enquiries"
        className="bg-[#F8F9FA] rounded-[14px] border border-[#E5E7EB] p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="text-[14px] text-[#6B7280]">
            Showing{' '}
            <strong className="font-semibold text-[#252525] tabular-nums">
              {filtered.length}
            </strong>{' '}
            matching {filtered.length === 1 ? 'customer' : 'customers'}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-white border border-[#E5E7EB] text-[13px] font-medium text-[#252525] hover:bg-[#F1F3F5] transition-colors"
            >
              <Download className="w-4 h-4 text-[#64748B]" />
              <span>Export CSV</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full bg-[#252525] text-white text-[14px] font-semibold hover:bg-[#374151] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Enquiry</span>
              </button>
            )}
          </div>
        </div>

        {/* 8 Controls in Exact Order */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm items-end">
          {/* 1. Search Customer */}
          <div>
            <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
              Search Customer
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Name, ID, phone, email..."
                className="w-full pl-9 pr-3 py-2 rounded-md border-[#E5E7EB] bg-white text-[14px] text-[#252525] focus:border-[#64748B] focus:ring-[#64748B]"
              />
            </div>
          </div>

          {/* 2. Enquiry Status */}
          <div>
            <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
              Enquiry Status
            </label>
            <select
              value={activeStatus}
              onChange={(e) => handleStatusTab(e.target.value)}
              className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px] text-[#252525] focus:border-[#64748B] focus:ring-[#64748B]"
            >
              {STATUS_TABS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* 3. Event Category */}
          <div>
            <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
              Event Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px] text-[#252525] focus:border-[#64748B] focus:ring-[#64748B]"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Priority */}
          <div>
            <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
              Priority
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px] text-[#252525] focus:border-[#64748B] focus:ring-[#64748B]"
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* 5. Event Date Range */}
          <div>
            <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
              Event Date Range
            </label>
            <select
              value={dateRangeMode}
              onChange={(e) => setDateRangeMode(e.target.value)}
              className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px] text-[#252525] focus:border-[#64748B] focus:ring-[#64748B]"
            >
              <option value="All">All Dates</option>
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
              <option value="Custom">Custom Date Range</option>
            </select>
          </div>

          {/* 7. Sort By */}
          <div>
            <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px] text-[#252525] focus:border-[#64748B] focus:ring-[#64748B]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="event_date">Event Date</option>
              <option value="highest_priority">Highest Priority</option>
              <option value="next_followup">Next Follow-up</option>
            </select>
          </div>

          {/* 8. Reset Filters */}
          <div>
            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
              className="w-full inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-md bg-white border border-[#E5E7EB] text-[14px] font-medium text-[#252525] hover:bg-[#F1F3F5] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-[#64748B]" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        {/* Custom Date Range Pickers */}
        {dateRangeMode === 'Custom' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-xs border-t border-[#E5E7EB]">
            <div>
              <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
                From Date
              </label>
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
                To Date
              </label>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="w-full rounded-md border-[#E5E7EB] bg-white text-[14px]"
              />
            </div>
          </div>
        )}
      </section>

      {/* 3. Individual Customer Enquiry Card View */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[14px] border border-[#E5E7EB] p-gutter-xl text-center shadow-sm flex flex-col items-center gap-gutter-md">
          <Inbox className="w-10 h-10 text-[#6B7280]" />
          <div>
            <h3 className="text-[16px] font-semibold text-[#252525]">
              No matching customer enquiries
            </h3>
            <p className="text-[14px] text-[#6B7280] mt-1">
              Try adjusting your search or filter criteria to see more records.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-gutter-lg py-2 rounded-full bg-[#252525] text-white text-[14px] font-semibold hover:bg-[#374151]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear Filters</span>
          </button>
        </div>
      ) : (
        <section
          aria-label="Assigned Customer Enquiries"
          className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"
        >
          {filtered.map((item) => (
            <article
              key={item.id}
              onClick={(e) => {
                if (e.target.closest('button, a, select, input')) return;
                setDrawerEnquiryId(item.id);
              }}
              className="bg-white rounded-[14px] border border-[#D7C4A8] p-gutter-lg shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-state-change ease-state-change flex flex-col justify-between gap-gutter-md cursor-pointer"
            >
              {/* TOP SECTION */}
              <div className="flex flex-wrap items-start justify-between gap-gutter-sm border-b border-[#E5E7EB] pb-gutter-md">
                <div>
                  <span className="text-[12px] font-medium text-[#6B7280] tabular-nums">
                    {item.id}
                  </span>
                  <h3 className="text-[17px] font-semibold text-[#252525] mt-0.5">
                    {item.customer}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[13px] text-[#6B7280] mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                    {item.city}
                  </span>
                </div>

                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold ${STATUS_BADGE_MAP[item.status] || 'bg-[#F1F3F5] text-[#6B7280]'
                    }`}
                >
                  {item.status}
                </span>
              </div>

              {/* DETAIL SECTION */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-[13px]">
                <div>
                  <dt className="text-[#6B7280]">Event Category</dt>
                  <dd className="font-medium text-[#252525]">{item.category}</dd>
                </div>
                <div>
                  <dt className="text-[#6B7280] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#64748B]" /> Event Date
                  </dt>
                  <dd className="font-medium text-[#252525] tabular-nums">
                    {item.eventDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6B7280] flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#64748B]" /> Contact Number
                  </dt>
                  <dd className="text-[#252525] tabular-nums">{item.phone}</dd>
                </div>
                <div>
                  <dt className="text-[#6B7280] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#64748B]" /> Assigned Date
                  </dt>
                  <dd className="font-medium text-[#252525] tabular-nums">
                    {item.assignedDate
                      ? formatDateDisplay(item.assignedDate)
                      : item.receivedDate
                        ? formatDateDisplay(item.receivedDate)
                        : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6B7280]">Enquiry Priority</dt>
                  <dd className="mt-0.5">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[12px] font-medium ${PRIORITY_BADGE[item.priority || 'Medium']
                        }`}
                    >
                      {item.priority || 'Medium'}
                    </span>
                  </dd>
                </div>
              </dl>

              {/* BOTTOM ACTION SECTION */}
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-[#E5E7EB]">
                <div className="flex flex-wrap items-center gap-gutter-xs">
                  {(() => {
                    const existingQuote = quotations.find((q) => q.enquiryId === item.id);
                    if (existingQuote) {
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            setViewQuoteState({ quotation: existingQuote, enquiry: item })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8F1FC] border border-[#C6DAF9] text-[#1D5FBF] text-[13px] font-semibold hover:opacity-90 transition-opacity"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Quotation
                        </button>
                      );
                    }
                    return (
                      <button
                        type="button"
                        onClick={() => setQuoteEnquiry(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3E5D0] border border-[#D7C4A8] text-[#252525] text-[13px] font-semibold hover:bg-[#EAE0CE] transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Create Quotation
                      </button>
                    );
                  })()}

                  <button
                    type="button"
                    onClick={() => setFollowUpTarget(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E5E7EB] text-[13px] font-medium text-[#252525] hover:bg-[#F8F9FA] transition-colors"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#64748B]" />
                    Schedule Follow-up
                  </button>

                  <a
                    href={buildTelHref(item.phone)}
                    onClick={() =>
                      logCommunication({
                        customer: item.customer,
                        enquiryId: item.id,
                        channel: 'Phone Call',
                        summary: `Called ${item.customer} from Assigned Enquiries card.`,
                      })
                    }
                    title="Call Customer"
                    aria-label={`Call ${item.customer}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-[#E5E7EB] text-[#64748B] hover:text-[#252525] hover:bg-[#F8F9FA]"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href={buildMailtoHref(item.email, item.customer, item.id)}
                    onClick={() =>
                      logCommunication({
                        customer: item.customer,
                        enquiryId: item.id,
                        channel: 'Email',
                        summary: `Emailed ${item.customer} from Assigned Enquiries card.`,
                      })
                    }
                    title="Email Customer"
                    aria-label={`Email ${item.customer}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-[#E5E7EB] text-[#64748B] hover:text-[#252525] hover:bg-[#F8F9FA]"
                  >
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Update Status */}
                {item.status === 'Confirmed' ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#B7E4C7] bg-[#E5F5ED] text-[#176B42] text-[12px] font-semibold py-1 px-3">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Confirmed
                  </span>
                ) : (
                  <select
                    value={item.status}
                    onChange={(e) => updateEnquiryStatus(item.id, e.target.value)}
                    aria-label={`Update status for ${item.customer}`}
                    className="rounded-full border-[#E5E7EB] bg-[#F8F9FA] text-[12px] font-medium text-[#252525] py-1 px-3 focus:border-[#64748B] focus:ring-[#64748B]"
                  >
                    {STATUS_TABS.slice(1)
                      .filter((st) => st !== 'Confirmed')
                      .map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                  </select>
                )}
              </div>
              </article>
      ))}
    </section>
  )
}

{/* Right-Side View Details Drawer */ }
<EnquiryDetailsDrawer
  enquiry={drawerEnquiry}
  onClose={() => setDrawerEnquiryId(null)}
  onScheduleFollowUp={(enq) => setFollowUpTarget(enq)}
  onSendQuotation={(enq) => setQuoteEnquiry(enq)}
/>

{/* Add New Enquiry Modal (Admin) */ }
<AddEnquiryModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />

{/* Send Quotation Modal */ }
<SendQuotationModal
  enquiry={quoteEnquiry}
  isOpen={Boolean(quoteEnquiry)}
  onClose={() => setQuoteEnquiry(null)}
/>

{/* Simple View Quotation Modal */ }
{
  viewQuoteState?.quotation && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="view-quote-modal-title"
      onClick={() => setViewQuoteState(null)}
    >
      {(() => {
        const q =
          quotations.find((item) => item.id === viewQuoteState.quotation.id) ||
          viewQuoteState.quotation;
        const enq = viewQuoteState.enquiry;
        const pricing = computeQuotationPricing(q);
        const isApproved = q.status === 'Approved';
        return (
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-[#EAE5DC] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-[#EAE5DC] bg-[#FAF9F6]">
              <div>
                <span className="text-[11px] font-semibold text-[#C5A46D] uppercase tracking-wider">
                  {q.id}
                </span>
                <h2
                  id="view-quote-modal-title"
                  className="text-[17px] font-semibold text-[#292929]"
                >
                  Quotation Details
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewQuoteState(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-full text-[#888888] hover:bg-[#EAE5DC]/40"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-gutter-lg flex flex-col gap-3 text-[13px]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[12px] text-[#888888] block">Customer</span>
                  <strong className="text-[15px] text-[#292929]">{q.customer}</strong>
                  {q.phone && (
                    <span className="block text-[12px] text-[#6B7280]">{q.phone}</span>
                  )}
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${isApproved
                    ? 'bg-[#E5F5ED] text-[#176B42]'
                    : 'bg-[#EDE9FE] text-[#7655B5]'
                    }`}
                >
                  {q.status}
                </span>
              </div>

              <div className="rounded-lg bg-[#FAF9F6] border border-[#EAE5DC] p-3 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#292929]">{q.packageName}</span>
                  <strong className="text-[16px] text-[#292929] tabular-nums">
                    {formatInr(pricing.finalPayable)}
                  </strong>
                </div>
                {q.packageDescription && (
                  <p className="text-[12px] text-[#6B7280]">{q.packageDescription}</p>
                )}
                <div className="flex flex-wrap gap-1 pt-1">
                  {(q.servicesIncluded || []).map((srv) => (
                    <span
                      key={srv}
                      className="px-2 py-0.5 rounded-full bg-white border border-[#EAE5DC] text-[11px] text-[#292929]"
                    >
                      {srv}
                    </span>
                  ))}
                </div>
                <div className="text-[12px] text-[#6B7280] pt-1 border-t border-[#EAE5DC] flex justify-between">
                  <span>Advance ({pricing.advancePercent}%): {formatInr(pricing.advanceAmount)}</span>
                  <span>Sent: {q.sentDate || 'Today'}</span>
                </div>
              </div>

              {q.termsAndConditions && (
                <p className="text-[12px] text-[#6B7280]">
                  <strong>Terms:</strong> {q.termsAndConditions}
                </p>
              )}
            </div>

            <div className="px-gutter-lg py-gutter-md border-t border-[#EAE5DC] bg-[#FAF9F6] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {!isApproved && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteQuotation(q.id);
                      setViewQuoteState(null);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FCE8E8] text-[#C45151] text-[12px] font-semibold hover:opacity-90"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
                {q.status !== 'Draft' && q.sentToDashboard !== false && (
                  <button
                    type="button"
                    onClick={() => downloadQuotationPdf(q, enq)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#EAE5DC] text-[#292929] text-[12px] font-medium hover:border-[#C5A46D]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
                    Download PDF
                  </button>
                )}
              </div>

              {!isApproved ? (
                <button
                  type="button"
                  onClick={() => {
                    approveQuotation(q.id, user?.name, user?.role);
                    setViewQuoteState(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#176B42] text-white text-[13px] font-semibold hover:opacity-90"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#176B42]">
                  <CheckCircle2 className="w-4 h-4" />
                  Confirmed &amp; Moved to Customer Management
                </span>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  )
}

{/* Schedule Follow-up Modal (Pre-linked to Enquiry) */ }
<FollowUpModal
  isOpen={Boolean(followUpTarget)}
  mode="create"
  initialItem={
    followUpTarget
      ? {
        customerId: followUpTarget.customerId || '',
        enquiryId: followUpTarget.id,
        customer: followUpTarget.customer,
        phone: followUpTarget.phone,
        email: followUpTarget.email,
        channel: 'Phone Call',
        scheduledDate: getLocalDateStr(),
        scheduledTime: '11:00',
        priority: followUpTarget.priority || 'Medium',
        note: `Follow up with ${followUpTarget.customer} regarding ${followUpTarget.category}.`,
        reminderNotification: true,
      }
      : null
  }
  onClose={() => setFollowUpTarget(null)}
/>
    </div >
  );
}
