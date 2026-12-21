import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import FollowUpSummaryCards from '../components/followups/FollowUpSummaryCards';
import FollowUpFilters from '../components/followups/FollowUpFilters';
import FollowUpSectionCard from '../components/followups/FollowUpSectionCard';
import FollowUpModal from '../components/followups/FollowUpModal';
import PaymentDetailsModal from '../components/followups/PaymentDetailsModal';
import BookingChecklistDrawer from '../components/followups/BookingChecklistDrawer';
import {
  classifyFollowUp,
  compareCompletedDesc,
  compareDateTimeAsc,
  formatDateDisplay,
  formatTime12h,
} from '../utils/followUpUtils';
import { computeVerificationProgress } from '../utils/verificationUtils';
import './FollowUpsPage.css';

const INITIAL_FILTERS = {
  search: '',
  status: 'All',
  eventType: 'All',
  priority: 'All',
  date: '',
  sort: 'earliest',
};

const SECTION_META = [
  {
    key: 'today',
    title: "Today's Follow-ups",
    subtitle: 'Pending follow-ups scheduled for today (ascending by time)',
    icon: Clock,
    badgeClass: 'followup-badge-today',
    iconClass: 'text-[#3B6FC4]',
    emptyText: 'No pending follow-ups scheduled for the rest of today.',
  },
  {
    key: 'completed',
    title: 'Completed Follow-ups',
    subtitle: 'Recently completed follow-ups (newest first)',
    icon: CheckCircle2,
    badgeClass: 'followup-badge-completed',
    iconClass: 'text-[#218653]',
    emptyText: 'No completed follow-ups yet.',
  },
  {
    key: 'overdue',
    title: 'Overdue Follow-ups',
    subtitle: 'Scheduled date & time has already passed',
    icon: AlertCircle,
    badgeClass: 'followup-badge-overdue',
    iconClass: 'text-[#C45151]',
    emptyText: 'No overdue follow-ups. Great job staying on track!',
  },
  {
    key: 'upcoming',
    title: 'Upcoming Follow-ups',
    subtitle: 'Future scheduled follow-ups',
    icon: CalendarClock,
    badgeClass: 'followup-badge-upcoming',
    iconClass: 'text-[#64748B]',
    emptyText: 'No upcoming follow-ups scheduled.',
  },
];

export default function FollowUpsPage() {
  const {
    followUps,
    enquiries,
    quotations,
    getVerificationForEnquiry,
    markFollowUpDone,
    cancelFollowUp,
    logCommunication,
  } = useApp();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [viewMode, setViewMode] = useState('list');
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'create',
    item: null,
  });
  const [cancelTarget, setCancelTarget] = useState(null);
  const [paymentTarget, setPaymentTarget] = useState(null);
  const [checklistTarget, setChecklistTarget] = useState(null);

  // Classify all non-cancelled follow-ups for manually approved customers only
  const classifiedAll = useMemo(() => {
    const now = new Date();
    const approvedEnquiryIds = new Set([
      ...quotations
        .filter((q) => q.status === 'Approved' && q.enquiryId)
        .map((q) => q.enquiryId),
      ...enquiries
        .filter((e) => e.status === 'Approved' || e.status === 'Confirmed')
        .map((e) => e.id),
    ]);

    return followUps
      .filter((item) => approvedEnquiryIds.has(item.enquiryId))
      .map((item) => {
        const ver = getVerificationForEnquiry(item.enquiryId);
        const progress = computeVerificationProgress(ver);
        const isDone =
          item.status === 'Completed' ||
          progress.isBookingConfirmed ||
          progress.isPaymentVerified;
        const effectiveItem = isDone && item.status !== 'Completed'
          ? { ...item, status: 'Completed' }
          : item;
        return {
          ...effectiveItem,
          _bucket: isDone ? 'completed' : classifyFollowUp(effectiveItem, now),
        };
      })
      .filter((item) => item._bucket !== 'cancelled');
  }, [followUps, quotations, enquiries, getVerificationForEnquiry]);

  // Dynamic summary counts from actual records
  const summaryCounts = useMemo(() => {
    const overdue = classifiedAll.filter((i) => i._bucket === 'overdue').length;
    const today = classifiedAll.filter((i) => i._bucket === 'today').length;
    const upcoming = classifiedAll.filter((i) => i._bucket === 'upcoming').length;
    const completed = classifiedAll.filter((i) => i._bucket === 'completed').length;
    return {
      total: overdue + today + upcoming + completed,
      overdue,
      today,
      upcoming,
      completed,
    };
  }, [classifiedAll]);

  // Apply search & filters
  const filteredItems = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return classifiedAll.filter((item) => {
      if (filters.status === 'Pending' && item.status !== 'Pending') return false;
      if (filters.status === 'Completed' && item.status !== 'Completed') return false;
      if (
        ['overdue', 'today', 'upcoming'].includes(filters.status) &&
        item._bucket !== filters.status
      ) {
        return false;
      }
      if (filters.eventType !== 'All' && (item.eventType || 'Marriage') !== filters.eventType) {
        return false;
      }
      if (filters.priority !== 'All' && item.priority !== filters.priority) return false;
      if (filters.date && item.scheduledDate !== filters.date) return false;
      if (q) {
        const matchesCustomer = (item.customer || '').toLowerCase().includes(q);
        const matchesEnq = (item.enquiryId || '').toLowerCase().includes(q);
        const matchesPhone = (item.phone || '').toLowerCase().includes(q);
        if (!matchesCustomer && !matchesEnq && !matchesPhone) return false;
      }
      return true;
    });
  }, [classifiedAll, filters]);

  // Group into the 4 sections in exact order: OVERDUE -> TODAY -> UPCOMING -> COMPLETED
  const groupedSections = useMemo(() => {
    const sortDir = filters.sort === 'latest' ? -1 : 1;

    const overdue = filteredItems
      .filter((i) => i._bucket === 'overdue')
      .sort((a, b) => compareDateTimeAsc(a, b) * sortDir);

    const today = filteredItems
      .filter((i) => i._bucket === 'today')
      .sort((a, b) => compareDateTimeAsc(a, b) * sortDir);

    const upcoming = filteredItems
      .filter((i) => i._bucket === 'upcoming')
      .sort((a, b) => compareDateTimeAsc(a, b) * sortDir);

    const completed = filteredItems
      .filter((i) => i._bucket === 'completed')
      .sort((a, b) =>
        filters.sort === 'latest'
          ? compareCompletedDesc(b, a)
          : compareCompletedDesc(a, b)
      );

    return { overdue, today, upcoming, completed };
  }, [filteredItems, filters.sort]);

  const orderedSections = useMemo(() => {
    const statusTargetKey =
      filters.status === 'Completed'
        ? 'completed'
        : ['overdue', 'today', 'upcoming'].includes(filters.status)
        ? filters.status
        : null;

    const hasSearchOrAttrFilter = Boolean(
      filters.search.trim() ||
        filters.eventType !== 'All' ||
        filters.priority !== 'All' ||
        filters.date
    );

    return [...SECTION_META].sort((a, b) => {
      if (statusTargetKey) {
        if (a.key === statusTargetKey) return -1;
        if (b.key === statusTargetKey) return 1;
      }
      if (hasSearchOrAttrFilter) {
        const aHas = groupedSections[a.key].length > 0 ? 0 : 1;
        const bHas = groupedSections[b.key].length > 0 ? 0 : 1;
        if (aHas !== bHas) return aHas - bHas;
      }
      return 0;
    });
  }, [filters, groupedSections]);

  // Calendar view grouping by scheduledDate
  const calendarGroups = useMemo(() => {
    const map = new Map();
    const sorted = [...filteredItems].sort((a, b) =>
      filters.sort === 'latest' ? compareDateTimeAsc(b, a) : compareDateTimeAsc(a, b)
    );
    sorted.forEach((item) => {
      const key = item.scheduledDate || 'Unscheduled';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    });
    return Array.from(map.entries());
  }, [filteredItems, filters.sort]);

  const handleSummaryCardSelect = (categoryId) => {
    if (categoryId === 'all') {
      setFilters((prev) => ({ ...prev, status: 'All' }));
    } else if (categoryId === 'completed') {
      setFilters((prev) => ({ ...prev, status: 'Completed' }));
    } else {
      setFilters((prev) => ({ ...prev, status: categoryId }));
    }
  };

  const handleCallLog = (item) => {
    logCommunication({
      customer: item.customer,
      enquiryId: item.enquiryId,
      channel: 'Phone Call',
      summary: `Initiated call for follow-up (${item.id}): ${item.note}`,
    });
  };

  const handleWhatsAppLog = (item) => {
    logCommunication({
      customer: item.customer,
      enquiryId: item.enquiryId,
      channel: 'WhatsApp',
      summary: `Opened WhatsApp follow-up (${item.id}): ${item.note}`,
    });
  };

  const handleEmailLog = (item) => {
    logCommunication({
      customer: item.customer,
      enquiryId: item.enquiryId,
      channel: 'Email',
      summary: `Opened email follow-up (${item.id}): ${item.note}`,
    });
  };

  return (
    <div className="followups-page flex flex-col gap-gutter-lg">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            Follow-up Pipeline
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setModalState({ isOpen: true, mode: 'create', item: null })}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover transition-colors duration-state-change shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule New Follow-up</span>
        </button>
      </div>

      {/* 5 Dynamic Summary Cards */}
      <FollowUpSummaryCards
        counts={summaryCounts}
        onSelectCategory={handleSummaryCardSelect}
      />

      {/* Search, Filters & View Toggle */}
      <FollowUpFilters
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(INITIAL_FILTERS)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* List View: 4 Ordered Sections */}
      {viewMode === 'list' ? (
        <div className="flex flex-col gap-gutter-xl">
          {orderedSections.map((sec) => {
            const items = groupedSections[sec.key];
            const Icon = sec.icon;
            return (
              <section key={sec.key} aria-labelledby={`section-${sec.key}`} className="flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline pb-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <Icon className={`w-5 h-5 ${sec.iconClass}`} />
                    <div>
                      <h3
                        id={`section-${sec.key}`}
                        className="font-headline text-headline-sm text-light-on-surface"
                      >
                        {sec.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {sec.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md tabular-nums ${sec.badgeClass}`}
                  >
                    {items.length} {items.length === 1 ? 'record' : 'records'}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant">
                    {sec.emptyText}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                    {items.map((item) => (
                      <FollowUpSectionCard
                        key={item.id}
                        item={item}
                        section={sec.key}
                        onCallLog={handleCallLog}
                        onWhatsAppLog={handleWhatsAppLog}
                        onEmailLog={handleEmailLog}
                        onMarkCompleted={markFollowUpDone}
                        onReschedule={(target) =>
                          setModalState({ isOpen: true, mode: 'reschedule', item: target })
                        }
                        onEdit={(target) =>
                          setModalState({ isOpen: true, mode: 'edit', item: target })
                        }
                        onRequestCancel={setCancelTarget}
                        onViewPaymentDetails={setPaymentTarget}
                        onOpenChecklist={setChecklistTarget}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        /* Calendar View */
        <section aria-label="Follow-up Calendar View" className="flex flex-col gap-gutter-lg">
          {calendarGroups.length === 0 ? (
            <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant">
              No follow-ups match the selected filters.
            </div>
          ) : (
            calendarGroups.map(([dateKey, items]) => (
              <div
                key={dateKey}
                className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between border-b border-light-outline pb-gutter-sm">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    {formatDateDisplay(dateKey)}
                  </h3>
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm tabular-nums">
                    {items.length} scheduled
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  {items.map((item) => (
                    <FollowUpSectionCard
                      key={item.id}
                      item={item}
                      section={item._bucket}
                      onCallLog={handleCallLog}
                      onWhatsAppLog={handleWhatsAppLog}
                      onEmailLog={handleEmailLog}
                      onMarkCompleted={markFollowUpDone}
                      onReschedule={(target) =>
                        setModalState({ isOpen: true, mode: 'reschedule', item: target })
                      }
                      onEdit={(target) =>
                        setModalState({ isOpen: true, mode: 'edit', item: target })
                      }
                      onRequestCancel={setCancelTarget}
                      onViewPaymentDetails={setPaymentTarget}
                      onOpenChecklist={setChecklistTarget}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Schedule / Edit / Reschedule Modal */}
      <FollowUpModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        initialItem={modalState.item}
        onClose={() => setModalState({ isOpen: false, mode: 'create', item: null })}
      />

      {/* View Payment Details Modal & Manual Verification Checklist Drawer */}
      <PaymentDetailsModal
        followUp={paymentTarget}
        isOpen={Boolean(paymentTarget)}
        onClose={() => setPaymentTarget(null)}
      />

      <BookingChecklistDrawer
        followUp={checklistTarget}
        isOpen={Boolean(checklistTarget)}
        onClose={() => setChecklistTarget(null)}
        onOpenPaymentDetails={(target) => setPaymentTarget(target)}
      />

      {/* Cancel Follow-up Confirmation Modal */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-followup-title"
        >
          <div className="bg-light-surface-container rounded-lg border border-light-outline shadow-xl w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md">
            <h3 id="cancel-followup-title" className="font-headline text-headline-sm text-light-on-surface">
              Cancel Follow-up?
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Are you sure you want to cancel the scheduled {cancelTarget.channel} follow-up with{' '}
              <strong className="text-light-on-surface">{cancelTarget.customer}</strong> on{' '}
              {formatDateDisplay(cancelTarget.scheduledDate)} at{' '}
              {formatTime12h(cancelTarget.scheduledTime)}? The record will be retained as cancelled.
            </p>
            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-champagne-gold-tint"
              >
                Keep Follow-up
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelFollowUp(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="px-gutter-md py-gutter-xs rounded-full bg-danger text-white font-label text-label-md font-semibold hover:opacity-90"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
