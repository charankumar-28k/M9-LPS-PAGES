import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileEdit,
  FileText,
  MessageCircle,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatInr } from '../utils/customerUtils';
import CreateQuotationModal from '../components/quotations/CreateQuotationModal';
import QuotationDetailModal, {
  computeQuotationPricing,
  downloadQuotationDocument,
} from '../components/quotations/QuotationDetailModal';

const QTN_BADGE = {
  Draft: 'bg-[#F1F3F5] text-[#6B7280]',
  Sent: 'bg-[#F8F2E8] text-[#755A2A]',
  Viewed: 'bg-[#E8F1FC] text-[#1D5FBF]',
  Approved: 'bg-[#E5F5ED] text-[#176B42]',
  Rejected: 'bg-[#FCE8E8] text-[#C45151]',
  Expired: 'bg-[#F1F1F1] text-[#616161]',
};

const QTN_STATUSES = ['All', 'Draft', 'Sent', 'Viewed', 'Approved', 'Rejected', 'Expired'];

export default function QuotationsPage() {
  const {
    quotations,
    enquiries,
    searchQuery,
    updateQuotationStatus,
    sendQuotationToUser,
    showToast,
  } = useApp();

  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [eventDateFilter, setEventDateFilter] = useState('');
  const [amountFilter, setAmountFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'details',
    quotation: null,
  });

  const enrichedQuotations = useMemo(
    () =>
      quotations.map((q) => {
        const enquiry = enquiries.find((e) => e.id === q.enquiryId) || null;
        const pricing = computeQuotationPricing(q);
        return {
          ...q,
          _enquiry: enquiry,
          _category: enquiry?.category || 'Photography Package',
          _eventDate: enquiry?.eventDate || 'TBD',
          _eventDateIso: enquiry?.eventDateIso || '',
          _pricing: pricing,
        };
      }),
    [quotations, enquiries]
  );

  // 4 Top Summary Cards
  const summaryCards = useMemo(() => {
    const total = enrichedQuotations.length;
    const draft = enrichedQuotations.filter((q) => q.status === 'Draft').length;
    const sent = enrichedQuotations.filter(
      (q) => q.status === 'Sent' || q.status === 'Viewed'
    ).length;
    const approved = enrichedQuotations.filter((q) => q.status === 'Approved').length;

    return [
      {
        id: 'All',
        label: 'Total Quotations',
        desc: 'All generated proposals',
        count: total,
        icon: FileText,
        iconClass: 'bg-[#F8F2E8] text-[#C5A46D]',
      },
      {
        id: 'Draft',
        label: 'Draft Quotations',
        desc: 'Preparing to share',
        count: draft,
        icon: FileEdit,
        iconClass: 'bg-[#F1F3F5] text-[#6B7280]',
      },
      {
        id: 'Sent',
        label: 'Sent Quotations',
        desc: 'Awaiting client response',
        count: sent,
        icon: Send,
        iconClass: 'bg-[#E8F1FC] text-[#1D5FBF]',
      },
      {
        id: 'Approved',
        label: 'Approved Quotations',
        desc: 'Client-approved proposals',
        count: approved,
        icon: FileCheck2,
        iconClass: 'bg-[#E5F5ED] text-[#2E9D70]',
      },
    ];
  }, [enrichedQuotations]);

  const uniqueCategories = useMemo(
    () => Array.from(new Set(enrichedQuotations.map((q) => q._category))),
    [enrichedQuotations]
  );

  const clearFilters = () => {
    setLocalSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setEventDateFilter('');
    setAmountFilter('All');
    setSortBy('newest');
  };

  const hasActiveFilters =
    localSearch ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    eventDateFilter ||
    amountFilter !== 'All' ||
    sortBy !== 'newest';

  const filtered = useMemo(() => {
    const q = (localSearch || searchQuery).trim().toLowerCase();
    const list = enrichedQuotations.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item._category !== categoryFilter) return false;
      if (eventDateFilter && item._eventDateIso !== eventDateFilter) return false;

      const amt = item._pricing.finalPayable;
      if (amountFilter === 'under_1l' && amt >= 100000) return false;
      if (amountFilter === '1l_to_250k' && (amt < 100000 || amt > 250000)) return false;
      if (amountFilter === 'above_250k' && amt <= 250000) return false;

      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.customer.toLowerCase().includes(q) ||
        item.enquiryId.toLowerCase().includes(q) ||
        item.packageName.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return (a.createdDateIso || a.id).localeCompare(b.createdDateIso || b.id);
        case 'highest':
          return b._pricing.finalPayable - a._pricing.finalPayable;
        case 'lowest':
          return a._pricing.finalPayable - b._pricing.finalPayable;
        case 'newest':
        default:
          return (b.createdDateIso || b.id).localeCompare(a.createdDateIso || a.id);
      }
    });
  }, [
    enrichedQuotations,
    localSearch,
    searchQuery,
    statusFilter,
    categoryFilter,
    eventDateFilter,
    amountFilter,
    sortBy,
  ]);

  const handleSendQuotation = (q) => {
    sendQuotationToUser(q.id, { sendWhatsApp: true });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* 4 Compact Summary Cards */}
      <section
        aria-label="Quotations Summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md"
      >
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setStatusFilter(card.id)}
              className="text-left bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-md shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-[#C5A46D] transition-all duration-150 flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-gutter-sm w-full">
                <span className="text-[14px] font-semibold text-[#292929]">
                  {card.label}
                </span>
                <span
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-md shrink-0 ${card.iconClass}`}
                >
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div>
                <p className="text-[28px] leading-[36px] font-normal tracking-tight text-[#292929] tabular-nums">
                  {card.count}
                </p>
                <p className="text-[12px] text-[#888888]">{card.desc}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Filters & Search Panel */}
      <section
        aria-label="Filter and Search Quotations"
        className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-semibold text-[#292929]">
              Quotations &amp; Proposals
            </h2>
            <p className="text-[12px] text-[#888888]">
              Create manual quotations for any customer and track approval progress.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#292929] text-white text-[13px] font-semibold hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            Create Quotation
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-gutter-sm items-end">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search customer or quotation ID..."
              aria-label="Search quotations"
              className="w-full pl-10 pr-4 py-2 rounded-full bg-[#FAF9F6] border border-[#EAE5DC] text-[13px] text-[#292929] focus:border-[#C5A46D] focus:ring-[#C5A46D]"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by quotation status"
              className="w-full rounded-md border-[#EAE5DC] text-[13px] text-[#292929] focus:border-[#C5A46D] focus:ring-[#C5A46D]"
            >
              {QTN_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Statuses' : st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by event category"
              className="w-full rounded-md border-[#EAE5DC] text-[13px] text-[#292929] focus:border-[#C5A46D] focus:ring-[#C5A46D]"
            >
              <option value="All">All Categories</option>
              {uniqueCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <input
              type="date"
              value={eventDateFilter}
              onChange={(e) => setEventDateFilter(e.target.value)}
              aria-label="Filter by event date"
              className="w-full rounded-md border-[#EAE5DC] text-[13px] text-[#292929] focus:border-[#C5A46D] focus:ring-[#C5A46D]"
            />
          </div>

          <div>
            <select
              value={amountFilter}
              onChange={(e) => setAmountFilter(e.target.value)}
              aria-label="Filter by quotation amount"
              className="w-full rounded-md border-[#EAE5DC] text-[13px] text-[#292929] focus:border-[#C5A46D] focus:ring-[#C5A46D]"
            >
              <option value="All">All Amounts</option>
              <option value="under_1l">Under ₹1,00,000</option>
              <option value="1l_to_250k">₹1,00,000 – ₹2,50,000</option>
              <option value="above_250k">Above ₹2,50,000</option>
            </select>
          </div>

          <div className="flex items-center gap-gutter-xs">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort quotations"
              className="w-full rounded-md border-[#EAE5DC] text-[13px] text-[#292929] focus:border-[#C5A46D] focus:ring-[#C5A46D]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              title="Clear Filters"
              aria-label="Clear Filters"
              className="inline-flex items-center justify-center p-2 rounded-md border border-[#EAE5DC] text-[#292929] hover:border-[#C5A46D] hover:bg-[#F8F2E8] disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Individual Quotation Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-xl text-center shadow-sm flex flex-col items-center gap-gutter-md">
          <FileText className="w-10 h-10 text-[#C5A46D]" />
          <div>
            <h3 className="text-[16px] font-semibold text-[#292929]">
              No matching quotations found
            </h3>
            <p className="text-[13px] text-[#888888] mt-1">
              Try adjusting your search or filter selections.
            </p>
          </div>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 px-gutter-lg py-2 rounded-full bg-[#F8F2E8] border border-[#C5A46D] text-[13px] font-semibold text-[#292929]"
          >
            <RotateCcw className="w-4 h-4" />
            Clear Filters
          </button>
        </div>
      ) : (
        <section
          aria-label="Quotation Cards"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch"
        >
          {filtered.map((q) => {
            const p = q._pricing;
            return (
              <article
                key={q.id}
                className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-lg shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-[#C5A46D] transition-all duration-150 flex flex-col justify-between gap-gutter-md h-full"
              >
                <div className="flex flex-col gap-gutter-md">
                  {/* Header Section */}
                  <div className="flex items-start justify-between gap-2 border-b border-[#EAE5DC] pb-gutter-sm">
                    <div className="min-w-0">
                      <span className="text-[12px] font-medium text-[#888888] tabular-nums block">
                        {q.id}
                      </span>
                      <h3 className="text-[16px] font-semibold text-[#292929] truncate mt-0.5">
                        {q.customer}
                      </h3>
                    </div>
                    <span
                      className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                        QTN_BADGE[q.status] || 'bg-[#F8F2E8] text-[#755A2A]'
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>

                  {/* Basic Summary Details */}
                  <div className="grid grid-cols-2 gap-2.5 text-[13px]">
                    <div>
                      <span className="text-[12px] text-[#888888] block">Enquiry ID</span>
                      <Link
                        to={`/enquiries/${q.enquiryId}`}
                        className="font-medium text-[#292929] hover:text-[#C5A46D]"
                      >
                        {q.enquiryId}
                      </Link>
                    </div>
                    <div>
                      <span className="text-[12px] text-[#888888] flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#C5A46D]" /> Event Date
                      </span>
                      <span className="font-medium text-[#292929] tabular-nums">
                        {q._eventDate}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[12px] text-[#888888] block">Package</span>
                      <span className="font-medium text-[#292929] block truncate">
                        {q.packageName}
                      </span>
                    </div>
                  </div>

                  {/* Final Amount Strip */}
                  <div className="rounded-[10px] bg-[#FAF9F6] border border-[#EAE5DC] px-3 py-2.5 flex items-center justify-between">
                    <span className="text-[12px] text-[#888888]">Quotation Amount</span>
                    <strong className="text-[16px] text-[#292929] tabular-nums">
                      {formatInr(p.finalPayable)}
                    </strong>
                  </div>

                  {/* Quotation Progress Stepper: Send -> User Viewed -> User Approved -> Proceed */}
                  {(() => {
                    const stepIndex =
                      q.status === 'Approved'
                        ? 4
                        : q.status === 'Viewed'
                        ? 2
                        : q.status === 'Sent'
                        ? 1
                        : 0;
                    const isHalted = q.status === 'Rejected' || q.status === 'Expired';
                    const steps = [
                      { key: 'sent', label: 'Send Quotation' },
                      { key: 'viewed', label: 'User Viewed' },
                      { key: 'approved', label: 'User Approved' },
                      { key: 'proceed', label: 'Proceed' },
                    ];

                    return (
                      <div className="rounded-[10px] border border-[#EAE5DC] bg-white p-2.5">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[11px] font-semibold text-[#888888] uppercase tracking-wider">
                            Quotation Progress
                          </span>
                          {q.status === 'Approved' && (
                            <span className="text-[11px] font-semibold text-[#176B42]">
                              Approved · Ready to Proceed
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {steps.map((st, idx) => {
                            const done = !isHalted && idx < stepIndex;
                            const current = !isHalted && idx === stepIndex;
                            return (
                              <div
                                key={st.key}
                                className={`rounded-md px-1.5 py-1 text-center text-[10px] font-semibold leading-tight border ${
                                  done
                                    ? 'bg-[#E5F5ED] border-[#B7E4C7] text-[#176B42]'
                                    : current
                                    ? 'bg-[#E8F1FC] border-[#C6DAF9] text-[#1D5FBF]'
                                    : isHalted && idx === 0
                                    ? 'bg-[#FCE8E8] border-[#F5C2C2] text-[#C45151]'
                                    : 'bg-[#F8F9FA] border-[#E5E7EB] text-[#888888]'
                                }`}
                              >
                                {done ? `✓ ${st.label}` : st.label}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Context-Aware Action Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 pt-gutter-sm border-t border-[#EAE5DC]">
                  <button
                    type="button"
                    onClick={() =>
                      setModalState({ isOpen: true, mode: 'details', quotation: q })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F8F2E8] border border-[#EAE5DC] text-[#292929] text-[12px] font-semibold hover:border-[#C5A46D]"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#C5A46D]" />
                    View Details
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setModalState({ isOpen: true, mode: 'pdf', quotation: q })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-[#EAE5DC] text-[#292929] text-[12px] font-medium hover:border-[#C5A46D]"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#888888]" />
                    Preview PDF
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      downloadQuotationDocument(q, q._enquiry);
                      showToast(`Downloaded quotation ${q.id}`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-[#EAE5DC] text-[#292929] text-[12px] font-medium hover:border-[#C5A46D]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#888888]" />
                    Download PDF
                  </button>

                  {q.status === 'Draft' && (
                    <button
                      type="button"
                      onClick={() => handleSendQuotation(q)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#292929] text-white text-[12px] font-semibold hover:opacity-90"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Send Quotation
                    </button>
                  )}

                  {(q.status === 'Sent' || q.status === 'Viewed') && (
                    <button
                      type="button"
                      onClick={() => handleSendQuotation(q)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#E5F5ED] border border-[#B7E4C7] text-[#176B42] text-[12px] font-semibold hover:opacity-90"
                      title="Send / Resend to User Dashboard & WhatsApp"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp &amp; Dashboard
                    </button>
                  )}

                  {q.status === 'Sent' && (
                    <button
                      type="button"
                      onClick={() => updateQuotationStatus(q.id, 'Viewed')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E8F1FC] text-[#1D5FBF] text-[12px] font-semibold hover:opacity-90"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Mark Viewed
                    </button>
                  )}

                  {(q.status === 'Sent' || q.status === 'Viewed') && (
                    <button
                      type="button"
                      onClick={() => updateQuotationStatus(q.id, 'Approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E5F5ED] text-[#176B42] text-[12px] font-semibold hover:opacity-90"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                  )}

                  {q.status === 'Approved' && (
                    <Link
                      to="/follow-ups"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#2E9D70] text-white text-[12px] font-semibold hover:opacity-90"
                    >
                      Approved · Proceed
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Create Manual Quotation Modal */}
      <CreateQuotationModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      {/* View Details / PDF Preview Modal */}
      <QuotationDetailModal
        quotation={modalState.quotation}
        enquiry={modalState.quotation?._enquiry}
        mode={modalState.mode}
        isOpen={modalState.isOpen}
        onClose={() =>
          setModalState({ isOpen: false, mode: 'details', quotation: null })
        }
      />
    </div>
  );
}
