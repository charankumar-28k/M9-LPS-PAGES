import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Mail,
  MapPin,
  Phone,
  Plus,
  RotateCcw,
  Search,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import CustomerSummaryCards from '../components/customers/CustomerSummaryCards';
import AddCustomerModal from '../components/customers/AddCustomerModal';
import CustomerProfileDrawer from '../components/customers/CustomerProfileDrawer';
import FollowUpModal from '../components/followups/FollowUpModal';
import {
  deriveCustomerSegment,
  formatInr,
  getCustomerConfirmedBookings,
  getCustomerEnquiries,
  getCustomerLastInteraction,
  getCustomerQuotations,
  getCustomerValue,
} from '../utils/customerUtils';
import { downloadQuotationPdf } from '../utils/pdfQuotation';
import {
  buildMailtoHref,
  buildTelHref,
  getLocalDateStr,
} from '../utils/followUpUtils';

const SEGMENT_TABS = [
  'All Customers',
  'New Leads',
  'Active Customers',
  'Proposal Sent',
  'Booked Customers',
  'Returning Customers',
  'Inactive Customers',
];

const SEGMENT_BADGE = {
  'New Leads': 'bg-[#E8F1FC] text-[#1D5FBF]',
  'Active Customers': 'bg-[#F8F2E8] text-[#755A2A]',
  'Proposal Sent': 'bg-[#F0EBFC] text-[#6B3FA0]',
  'Booked Customers': 'bg-[#E5F5ED] text-[#176B42]',
  'Returning Customers': 'bg-[#E5F5ED] text-[#176B42]',
  Confirmed: 'bg-[#E8F1FC] text-[#1D5FBF]',
  Completed: 'bg-[#E5F5ED] text-[#176B42]',
  'Inactive Customers': 'bg-[#F1F1F1] text-[#616161]',
};

export default function CustomersPage() {
  const {
    customers,
    enquiries,
    bookings,
    quotations,
    communications,
    profile,
    searchQuery,
    getBookingProgress,
    logCommunication,
    showToast,
  } = useApp();
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [activeSegment, setActiveSegment] = useState('All Customers');
  const [localSearch, setLocalSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('All');
  const [rmFilter, setRmFilter] = useState('All');
  const [regDateFilter, setRegDateFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [followUpTarget, setFollowUpTarget] = useState(null);

  // Role-based scope + enriched computed fields
  const enrichedCustomers = useMemo(() => {
    const scoped = isAdmin
      ? customers
      : customers.filter(
          (c) =>
            !c.assignedTo ||
            c.assignedTo === profile.name ||
            c.assignedTo === user?.name
        );

    return scoped.map((c) => {
      const custEnqs = getCustomerEnquiries(c, enquiries);
      const custConfirmedBookings = getCustomerConfirmedBookings(c, bookings);
      const custQuotations = getCustomerQuotations(c, quotations, custEnqs);
      const customerValue = getCustomerValue(c, bookings);
      const segment = deriveCustomerSegment(c, enquiries, bookings, quotations);
      const lastInteraction = getCustomerLastInteraction(c, communications, custEnqs);
      const isEventCompleted = custConfirmedBookings.some(
        (b) => getBookingProgress(b.id)?.stages?.delivered?.completed
      );
      const statusLabel = isEventCompleted
        ? 'Completed'
        : custConfirmedBookings.length > 0
        ? 'Confirmed'
        : segment;

      return {
        ...c,
        _enquiriesCount: custEnqs.length,
        _bookingsCount: custConfirmedBookings.length,
        _latestQuotation: custQuotations[0] || null,
        _latestEnquiry: custEnqs[0] || null,
        _value: customerValue,
        _segment: segment,
        _statusLabel: statusLabel,
        _lastInteraction: lastInteraction,
      };
    });
  }, [
    customers,
    enquiries,
    bookings,
    quotations,
    communications,
    getBookingProgress,
    isAdmin,
    profile.name,
    user?.name,
  ]);

  // Summary Card Metrics
  const summaryMetrics = useMemo(() => {
    const totalCustomers = enrichedCustomers.length;
    const newCustomers = enrichedCustomers.filter(
      (c) => c._segment === 'New Leads'
    ).length;
    const returningCustomers = enrichedCustomers.filter(
      (c) => c._segment === 'Returning Customers'
    ).length;
    const totalBookedRevenue = enrichedCustomers.reduce(
      (sum, c) => sum + c._value,
      0
    );
    return {
      totalCustomers,
      newCustomers,
      returningCustomers,
      totalBookedRevenue,
    };
  }, [enrichedCustomers]);

  // Segment tab counts
  const segmentCounts = useMemo(() => {
    const map = { 'All Customers': enrichedCustomers.length };
    SEGMENT_TABS.slice(1).forEach((seg) => {
      map[seg] = enrichedCustomers.filter((c) => c._segment === seg).length;
    });
    return map;
  }, [enrichedCustomers]);

  const uniqueLocations = useMemo(
    () => Array.from(new Set(enrichedCustomers.map((c) => c.city).filter(Boolean))),
    [enrichedCustomers]
  );

  const uniqueRms = useMemo(
    () =>
      Array.from(
        new Set(enrichedCustomers.map((c) => c.assignedTo || 'Ananya Verma'))
      ),
    [enrichedCustomers]
  );

  const clearFilters = () => {
    setActiveSegment('All Customers');
    setLocalSearch('');
    setLocationFilter('All');
    setBookingStatusFilter('All');
    setRmFilter('All');
    setRegDateFilter('');
    setSortBy('recent');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    activeSegment !== 'All Customers' ||
    localSearch ||
    locationFilter !== 'All' ||
    bookingStatusFilter !== 'All' ||
    rmFilter !== 'All' ||
    regDateFilter ||
    sortBy !== 'recent';

  // Filter & Sort
  const filteredCustomers = useMemo(() => {
    const q = (localSearch || searchQuery).trim().toLowerCase();
    const list = enrichedCustomers.filter((c) => {
      if (activeSegment !== 'All Customers' && c._segment !== activeSegment) {
        return false;
      }
      if (locationFilter !== 'All' && c.city !== locationFilter) return false;
      if (bookingStatusFilter === 'Booked' && c._bookingsCount === 0) return false;
      if (bookingStatusFilter === 'Unbooked' && c._bookingsCount > 0) return false;
      if (
        rmFilter !== 'All' &&
        (c.assignedTo || 'Ananya Verma') !== rmFilter
      ) {
        return false;
      }
      if (regDateFilter && c.registrationDate !== regDateFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return (a.registrationDate || '').localeCompare(b.registrationDate || '');
        case 'highest_value':
          return b._value - a._value;
        case 'lowest_value':
          return a._value - b._value;
        case 'most_bookings':
          return b._bookingsCount - a._bookingsCount;
        case 'recent_contact':
          return (a._lastInteraction === 'No interactions yet' ? 1 : 0) -
            (b._lastInteraction === 'No interactions yet' ? 1 : 0);
        case 'recent':
        default:
          return (b.registrationDate || '').localeCompare(a.registrationDate || '');
      }
    });
  }, [
    enrichedCustomers,
    localSearch,
    searchQuery,
    activeSegment,
    locationFilter,
    bookingStatusFilter,
    rmFilter,
    regDateFilter,
    sortBy,
  ]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCustomers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, safePage, pageSize]);

  const selectedCustomer = useMemo(
    () => enrichedCustomers.find((c) => c.id === selectedCustomerId) || null,
    [enrichedCustomers, selectedCustomerId]
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* 4 Summary Cards */}
      <CustomerSummaryCards
        totalCustomers={summaryMetrics.totalCustomers}
        newCustomers={summaryMetrics.newCustomers}
        returningCustomers={summaryMetrics.returningCustomers}
        totalBookedRevenue={summaryMetrics.totalBookedRevenue}
        onSelectSegment={(seg) => {
          setActiveSegment(seg);
          setCurrentPage(1);
        }}
      />

      {/* Main Directory Card */}
      <div className="bg-light-surface-container rounded-lg border border-light-outline shadow-sm overflow-hidden">
        {/* Segmentation Tabs + Add Customer Button */}
        <div className="p-gutter-lg border-b border-light-outline flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-xs">
              {SEGMENT_TABS.map((seg) => (
                <button
                  key={seg}
                  type="button"
                  onClick={() => {
                    setActiveSegment(seg);
                    setCurrentPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change ${
                    activeSegment === seg
                      ? 'bg-champagne-gold text-light-on-primary font-semibold'
                      : 'bg-light-surface-container-high text-light-on-surface-variant hover:bg-champagne-gold-tint'
                  }`}
                >
                  <span>{seg}</span>
                  <span
                    className={`px-1.5 rounded-full text-[10px] tabular-nums ${
                      activeSegment === seg
                        ? 'bg-light-on-primary/15 text-light-on-primary'
                        : 'bg-light-outline/70 text-light-on-surface-variant'
                    }`}
                  >
                    {segmentCounts[seg] ?? 0}
                  </span>
                </button>
              ))}
            </div>

            {isAdmin ? (
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-champagne-gold text-light-on-primary hover:bg-champagne-gold-hover transition-colors duration-state-change shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span className="font-label text-label-md font-semibold">Add New Customer</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  showToast('Customer registration request sent to Studio Admin')
                }
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-champagne-gold text-champagne-gold-deep hover:bg-champagne-gold-tint transition-colors duration-state-change shrink-0"
              >
                <UserPlus className="w-4 h-4" />
                <span className="font-label text-label-md font-semibold">
                  Request New Customer
                </span>
              </button>
            )}
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-gutter-sm items-end pt-gutter-sm border-t border-light-outline">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search name, ID, phone, or email..."
                aria-label="Search customers"
                className="w-full pl-10 pr-4 py-2 rounded-full bg-light-surface-container-high border border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>

            <div>
              <select
                value={locationFilter}
                onChange={(e) => {
                  setLocationFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by location"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              >
                <option value="All">All Locations</option>
                {uniqueLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={bookingStatusFilter}
                onChange={(e) => {
                  setBookingStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by booking status"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              >
                <option value="All">All Booking Status</option>
                <option value="Booked">Has Confirmed Booking</option>
                <option value="Unbooked">No Booking Yet</option>
              </select>
            </div>

            <div>
              <select
                value={rmFilter}
                onChange={(e) => {
                  setRmFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by assigned RM"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              >
                <option value="All">All RMs</option>
                {uniqueRms.map((rm) => (
                  <option key={rm} value={rm}>
                    {rm}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <input
                type="date"
                value={regDateFilter}
                onChange={(e) => {
                  setRegDateFilter(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by registration date"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>

            <div className="flex items-center gap-gutter-xs">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort customers"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              >
                <option value="recent">Recently Added</option>
                <option value="oldest">Oldest First</option>
                <option value="highest_value">Highest Value</option>
                <option value="lowest_value">Lowest Value</option>
                <option value="most_bookings">Most Bookings</option>
                <option value="recent_contact">Recently Contacted</option>
              </select>
              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                title="Clear Filters"
                aria-label="Clear Filters"
                className="inline-flex items-center justify-center p-2 rounded-md border border-light-outline-variant text-light-on-surface hover:bg-champagne-gold-tint disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Individual Customer Box Card View */}
        <div className="p-gutter-lg">
          {paginatedCustomers.length === 0 ? (
            <div className="py-gutter-xl text-center font-body text-body-sm text-[#6B7280]">
              No customers match your current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
              {paginatedCustomers.map((customer) => (
                <article
                  key={customer.id}
                  className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-lg shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-[#C5A46D] transition-all duration-150 flex flex-col justify-between gap-gutter-md h-full"
                >
                  {/* Top: Customer Name, ID, Location & Type Badge */}
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-start justify-between gap-gutter-sm border-b border-[#EAE5DC] pb-gutter-sm">
                      <div className="min-w-0">
                        <span className="text-[12px] font-medium text-[#888888] tabular-nums block">
                          {customer.id}
                        </span>
                        <h3 className="text-[16px] font-semibold text-[#292929] truncate mt-0.5">
                          {customer.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[13px] text-[#888888] mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                          {customer.city}
                        </span>
                      </div>

                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                          SEGMENT_BADGE[customer._statusLabel] ||
                          SEGMENT_BADGE[customer._segment] ||
                          'bg-[#F8F2E8] text-[#755A2A]'
                        }`}
                      >
                        {customer._statusLabel}
                      </span>
                    </div>

                    {/* Contact Details */}
                    <div className="flex flex-col gap-1 text-[13px] text-[#292929]">
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#888888] shrink-0" />
                        <span className="tabular-nums">{customer.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-[#888888] shrink-0" />
                        <span className="truncate">{customer.email}</span>
                      </div>
                    </div>

                    {/* Booking Information */}
                    <div className="grid grid-cols-2 gap-2 rounded-[10px] bg-[#FAF9F6] border border-[#EAE5DC] p-3 text-[12px] mt-1">
                      <div>
                        <span className="text-[#888888] block">Total Enquiries</span>
                        <strong className="text-[#292929] text-[14px] tabular-nums">
                          {customer._enquiriesCount}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#888888] block">Total Bookings</span>
                        <strong className="text-[#292929] text-[14px] tabular-nums">
                          {customer._bookingsCount}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#888888] block">Customer Value</span>
                        <strong className="text-[#2E9D70] text-[14px] tabular-nums">
                          {formatInr(customer._value)}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#888888] block">Last Interaction</span>
                        <strong className="text-[#292929] text-[12px] font-medium block truncate">
                          {customer._lastInteraction}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Actions */}
                  <div className="flex flex-col gap-2 pt-gutter-sm border-t border-[#EAE5DC]">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomerId(customer.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#F8F2E8] border border-[#EAE5DC] text-[#292929] text-[13px] font-semibold hover:border-[#C5A46D] hover:bg-[#F3E5D0] transition-colors"
                      >
                        <Eye className="w-4 h-4 text-[#C5A46D]" />
                        View All Details
                      </button>

                      <div className="flex items-center gap-1.5">
                        <a
                          href={buildTelHref(customer.phone)}
                          onClick={() =>
                            logCommunication({
                              customer: customer.name,
                              enquiryId: customer.id,
                              channel: 'Phone Call',
                              summary: `Called ${customer.name} from Customer Directory.`,
                            })
                          }
                          title="Call"
                          aria-label={`Call ${customer.name}`}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-[#EAE5DC] text-[#292929] hover:border-[#C5A46D] hover:bg-[#F8F2E8] transition-colors"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                        <a
                          href={buildMailtoHref(customer.email, customer.name, customer.id)}
                          onClick={() =>
                            logCommunication({
                              customer: customer.name,
                              enquiryId: customer.id,
                              channel: 'Email',
                              summary: `Sent email to ${customer.name} from Customer Directory.`,
                            })
                          }
                          title="Email"
                          aria-label={`Email ${customer.name}`}
                          className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-[#EAE5DC] text-[#292929] hover:border-[#C5A46D] hover:bg-[#F8F2E8] transition-colors"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!customer._latestQuotation}
                      onClick={() => {
                        if (!customer._latestQuotation) return;
                        downloadQuotationPdf(customer._latestQuotation, customer._latestEnquiry);
                        showToast(`Downloaded ${customer._latestQuotation.id} PDF for ${customer.name}`);
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#EAE5DC] text-[#292929] text-[12px] font-medium hover:border-[#C5A46D] hover:bg-[#FAF9F6] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
                      {customer._latestQuotation
                        ? `Download Quotation PDF (${customer._latestQuotation.id})`
                        : 'No Quotation Available'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="px-gutter-lg py-gutter-md border-t border-light-outline bg-light-surface-container-high flex flex-wrap items-center justify-between gap-gutter-md text-body-sm">
          <div className="flex items-center gap-gutter-sm text-light-on-surface-variant">
            <span>
              Showing{' '}
              <strong className="text-light-on-surface">
                {filteredCustomers.length === 0 ? 0 : (safePage - 1) * pageSize + 1}
              </strong>
              –
              <strong className="text-light-on-surface">
                {Math.min(safePage * pageSize, filteredCustomers.length)}
              </strong>{' '}
              of <strong className="text-light-on-surface">{filteredCustomers.length}</strong>{' '}
              customers
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Records per page"
              className="rounded-md border-light-outline bg-light-surface-container text-body-sm py-1 focus:border-champagne-gold focus:ring-champagne-gold"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>

          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full border border-light-outline-variant bg-light-surface-container text-light-on-surface hover:bg-champagne-gold-tint disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <span className="px-gutter-sm font-label text-label-md text-light-on-surface tabular-nums">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full border border-light-outline-variant bg-light-surface-container text-light-on-surface hover:bg-champagne-gold-tint disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Customer Profile Drawer */}
      <CustomerProfileDrawer
        customer={selectedCustomer}
        segment={selectedCustomer?._segment || ''}
        onClose={() => setSelectedCustomerId(null)}
        onScheduleFollowUp={(cust, enqId) =>
          setFollowUpTarget({ customer: cust, enquiryId: enqId })
        }
      />

      {/* Add New Customer Modal */}
      <AddCustomerModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />

      {/* Schedule Follow-up Modal (Connected to Follow-up Management) */}
      <FollowUpModal
        isOpen={Boolean(followUpTarget)}
        mode="create"
        initialItem={
          followUpTarget
            ? {
                customerId: followUpTarget.customer.id,
                enquiryId: followUpTarget.enquiryId || enquiries[0]?.id || '',
                customer: followUpTarget.customer.name,
                phone: followUpTarget.customer.phone,
                email: followUpTarget.customer.email,
                channel: 'Phone Call',
                scheduledDate: getLocalDateStr(),
                scheduledTime: '11:00',
                priority: 'Medium',
                note: `Follow up with ${followUpTarget.customer.name}.`,
                reminderNotification: true,
              }
            : null
        }
        onClose={() => setFollowUpTarget(null)}
      />
    </div>
  );
}
