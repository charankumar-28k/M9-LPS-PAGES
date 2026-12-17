import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarPlus,
  Download,
  Edit3,
  Mail,
  MessageCircle,
  Phone,
  StickyNote,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { STATUS_BADGE_MAP } from '../../data/dashboardData';
import {
  formatInr,
  getCustomerConfirmedBookings,
  getCustomerEnquiries,
  getCustomerQuotations,
  getCustomerValue,
} from '../../utils/customerUtils';
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  formatDateDisplay,
} from '../../utils/followUpUtils';
import { downloadQuotationPdf } from '../../utils/pdfQuotation';

const DETAIL_TABS = [
  { id: 'all', label: 'All Details' },
  { id: 'quotations', label: 'Quotations' },
  { id: 'enquiries', label: 'Enquiries & Bookings' },
  { id: 'activity', label: 'Activity & Notes' },
];

export default function CustomerProfileDrawer({
  customer,
  segment,
  onClose,
  onScheduleFollowUp,
}) {
  const {
    enquiries,
    bookings,
    quotations,
    communications,
    followUps,
    updateCustomerNotes,
    logCommunication,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('all');
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');

  useEffect(() => {
    if (customer) {
      setNotesDraft(customer.notes || '');
      setEditingNotes(false);
      setActiveTab('all');
    }
  }, [customer]);

  const custEnquiries = useMemo(
    () => (customer ? getCustomerEnquiries(customer, enquiries) : []),
    [customer, enquiries]
  );

  const custBookings = useMemo(
    () => (customer ? getCustomerConfirmedBookings(customer, bookings) : []),
    [customer, bookings]
  );

  const custQuotations = useMemo(
    () => (customer ? getCustomerQuotations(customer, quotations, custEnquiries) : []),
    [customer, quotations, custEnquiries]
  );

  const custComms = useMemo(() => {
    if (!customer) return [];
    const enqIds = new Set(custEnquiries.map((e) => e.id));
    return communications.filter(
      (c) =>
        c.enquiryId === customer.id ||
        enqIds.has(c.enquiryId) ||
        (c.customer || '').toLowerCase() === (customer.name || '').toLowerCase()
    );
  }, [customer, communications, custEnquiries]);

  const custFollowUps = useMemo(() => {
    if (!customer) return [];
    const enqIds = new Set(custEnquiries.map((e) => e.id));
    return followUps.filter(
      (f) =>
        f.customerId === customer.id ||
        enqIds.has(f.enquiryId) ||
        (f.customer || '').toLowerCase() === (customer.name || '').toLowerCase()
    );
  }, [customer, followUps, custEnquiries]);

  if (!customer) return null;

  const totalBookedRevenue = getCustomerValue(customer, bookings);
  const pendingEnquiriesCount = custEnquiries.filter(
    (e) => e.status !== 'Confirmed' && e.status !== 'Lost'
  ).length;

  const handleSaveNotes = (e) => {
    e.preventDefault();
    updateCustomerNotes(customer.id, notesDraft);
    setEditingNotes(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-dark-brown/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-drawer-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl max-h-[88vh] bg-light-surface-container rounded-2xl shadow-2xl border border-light-outline flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-light-surface-container-high border-b border-light-outline px-gutter-lg py-gutter-md flex flex-col gap-gutter-sm shrink-0">
          <div className="flex items-start justify-between gap-gutter-md">
            <div>
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <span className="font-label text-label-sm text-champagne-gold-deep uppercase tracking-wider">
                  {customer.id}
                </span>
                <span className="px-gutter-sm py-0.5 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm">
                  {segment}
                </span>
              </div>
              <h2
                id="customer-drawer-title"
                className="font-headline text-headline-sm text-light-on-surface mt-1"
              >
                {customer.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close customer profile"
              className="p-gutter-xs rounded-full text-light-on-surface-variant hover:bg-champagne-gold-tint"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {DETAIL_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1 rounded-full font-label text-label-sm transition-colors ${
                  activeTab === tab.id
                    ? 'bg-champagne-gold text-light-on-primary font-semibold'
                    : 'bg-light-surface-container text-light-on-surface-variant hover:bg-champagne-gold-tint'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-gutter-lg flex flex-col gap-gutter-lg flex-1 overflow-y-auto">
          {/* Quick Contact Actions */}
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <a
              href={buildTelHref(customer.phone)}
              onClick={() =>
                logCommunication({
                  customer: customer.name,
                  enquiryId: customer.id,
                  channel: 'Phone Call',
                  summary: `Called ${customer.name} from Customer Profile.`,
                })
              }
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-sm font-semibold hover:bg-champagne-gold-hover"
            >
              <Phone className="w-3.5 h-3.5" />
              Call
            </a>
            <a
              href={buildWhatsAppHref(customer.phone, customer.name, customer.id)}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                logCommunication({
                  customer: customer.name,
                  enquiryId: customer.id,
                  channel: 'WhatsApp',
                  summary: `Opened WhatsApp conversation with ${customer.name}.`,
                })
              }
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-[#EAF7F1] text-[#1F7A55] font-label text-label-sm hover:opacity-90"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <a
              href={buildMailtoHref(customer.email, customer.name, customer.id)}
              onClick={() =>
                logCommunication({
                  customer: customer.name,
                  enquiryId: customer.id,
                  channel: 'Email',
                  summary: `Sent email to ${customer.name}.`,
                })
              }
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-champagne-gold-tint"
            >
              <Mail className="w-3.5 h-3.5" />
              Email
            </a>
            <button
              type="button"
              onClick={() => setEditingNotes(true)}
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-champagne-gold-tint"
            >
              <StickyNote className="w-3.5 h-3.5" />
              Add Note
            </button>
            <button
              type="button"
              onClick={() => onScheduleFollowUp(customer, custEnquiries[0]?.id || '')}
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm hover:bg-champagne-gold/30"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Schedule Follow-up
            </button>
            {custQuotations[0] && (
              <button
                type="button"
                onClick={() => {
                  const latest = custQuotations[0];
                  const matchedEnq = custEnquiries.find((e) => e.id === latest.enquiryId) || custEnquiries[0] || null;
                  downloadQuotationPdf(latest, matchedEnq);
                  showToast?.(`Downloaded ${latest.id} PDF`);
                }}
                className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full border border-light-outline-variant bg-white text-light-on-surface font-label text-label-sm hover:bg-champagne-gold-tint"
              >
                <Download className="w-3.5 h-3.5 text-champagne-gold-deep" />
                Download Quotation PDF
              </button>
            )}
          </div>

          {/* A. CUSTOMER INFORMATION */}
          {(activeTab === 'all') && (
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              A. Customer Information
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-body-sm">
              <div>
                <dt className="text-light-on-surface-variant">Customer ID</dt>
                <dd className="font-title text-title-md text-light-on-surface">{customer.id}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Customer Name</dt>
                <dd className="font-title text-title-md text-light-on-surface">{customer.name}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Phone Number</dt>
                <dd className="text-light-on-surface">{customer.phone}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Email Address</dt>
                <dd className="text-light-on-surface break-all">{customer.email}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Location</dt>
                <dd className="text-light-on-surface">
                  {customer.city}
                  {customer.state ? `, ${customer.state}` : ''}
                </dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Registration Date</dt>
                <dd className="text-light-on-surface tabular-nums">
                  {formatDateDisplay(customer.registrationDate) || '01 Dec 2026'}
                </dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Assigned RM</dt>
                <dd className="text-light-on-surface">{customer.assignedTo || 'Ananya Verma'}</dd>
              </div>
              {customer.address && (
                <div>
                  <dt className="text-light-on-surface-variant">Address</dt>
                  <dd className="text-light-on-surface">{customer.address}</dd>
                </div>
              )}
            </dl>
          </section>
          )}

          {/* B. CUSTOMER SUMMARY */}
          {(activeTab === 'all') && (
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              B. Customer Summary
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-sm text-center">
              <div className="p-gutter-sm rounded-md bg-light-surface-container-high">
                <span className="font-title text-title-lg text-light-on-surface block tabular-nums">
                  {custEnquiries.length}
                </span>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Enquiries
                </span>
              </div>
              <div className="p-gutter-sm rounded-md bg-light-surface-container-high">
                <span className="font-title text-title-lg text-light-on-surface block tabular-nums">
                  {custBookings.length}
                </span>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Confirmed
                </span>
              </div>
              <div className="p-gutter-sm rounded-md bg-light-surface-container-high">
                <span className="font-title text-title-lg text-light-on-surface block tabular-nums">
                  {pendingEnquiriesCount}
                </span>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Pending
                </span>
              </div>
              <div className="p-gutter-sm rounded-md bg-light-surface-container-high col-span-2">
                <span className="font-title text-title-lg text-on-success-tint block tabular-nums">
                  {formatInr(totalBookedRevenue)}
                </span>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Booked Revenue
                </span>
              </div>
            </div>
          </section>
          )}

          {/* C. ENQUIRY HISTORY */}
          {(activeTab === 'all' || activeTab === 'enquiries') && (
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              C. Enquiry History
            </h3>
            {custEnquiries.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No enquiries recorded for this customer.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-xs">
                {custEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="p-gutter-sm rounded-md bg-light-surface-container-high border border-light-outline flex flex-wrap items-center justify-between gap-gutter-sm text-body-sm"
                  >
                    <div>
                      <Link
                        to={`/enquiries/${enq.id}`}
                        className="font-title text-title-md text-light-on-surface hover:text-champagne-gold-deep"
                      >
                        {enq.id} · {enq.category}
                      </Link>
                      <span className="block text-light-on-surface-variant">
                        Event: {enq.eventDate} · RM: {enq.assignedTo}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                        STATUS_BADGE_MAP[enq.status] ||
                        'bg-champagne-gold-tint text-champagne-gold-deep'
                      }`}
                    >
                      {enq.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* D. BOOKING HISTORY */}
          {(activeTab === 'all' || activeTab === 'enquiries') && (
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              D. Booking History
            </h3>
            {custBookings.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No confirmed bookings yet.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-xs">
                {custBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-gutter-sm rounded-md bg-light-surface-container-high border border-light-outline flex flex-wrap items-center justify-between gap-gutter-sm text-body-sm"
                  >
                    <div>
                      <Link
                        to="/bookings"
                        className="font-title text-title-md text-light-on-surface hover:text-champagne-gold-deep"
                      >
                        {b.id} · {b.title}
                      </Link>
                      <span className="block text-light-on-surface-variant">
                        {b.date} · {b.bookingAmount || b.advancePaid} ·{' '}
                        {b.paymentStatus || 'Advance Paid'}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-success-tint text-on-success-tint font-label text-label-sm">
                      {b.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* E. QUOTATION HISTORY */}
          {(activeTab === 'all' || activeTab === 'quotations') && (
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              E. Quotation History
            </h3>
            {custQuotations.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No quotations issued yet.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-xs">
                {custQuotations.map((q) => (
                  <div
                    key={q.id}
                    className="p-gutter-sm rounded-md bg-light-surface-container-high border border-light-outline flex flex-wrap items-center justify-between gap-gutter-sm text-body-sm"
                  >
                    <div>
                      <span className="font-title text-title-md text-light-on-surface block">
                        {q.id} · {q.packageName}
                      </span>
                      <span className="text-light-on-surface-variant">
                        {q.sentDate} · {q.amount}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm">
                        {q.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const matchedEnq = custEnquiries.find((e) => e.id === q.enquiryId) || custEnquiries[0] || null;
                          downloadQuotationPdf(q, matchedEnq);
                          showToast?.(`Downloaded ${q.id} PDF`);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-light-outline text-light-on-surface font-label text-label-sm hover:bg-champagne-gold-tint"
                      >
                        <Download className="w-3.5 h-3.5 text-champagne-gold-deep" />
                        Download PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* F. COMMUNICATION HISTORY */}
          {(activeTab === 'all' || activeTab === 'activity') && (
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              F. Communication History
            </h3>
            {custComms.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No communication logs yet.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-xs">
                {custComms.map((c) => (
                  <div
                    key={c.id}
                    className="p-gutter-sm rounded-md bg-light-surface-container-high border border-light-outline text-body-sm"
                  >
                    <div className="flex items-center justify-between text-label-sm text-champagne-gold-deep">
                      <span>
                        {c.channel} · RM: {customer.assignedTo || 'Ananya Verma'}
                      </span>
                      <span>{c.timestamp}</span>
                    </div>
                    <p className="text-light-on-surface mt-0.5">{c.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* G. FOLLOW-UP HISTORY */}
          {(activeTab === 'all' || activeTab === 'activity') && (
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              G. Follow-up History
            </h3>
            {custFollowUps.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No follow-ups scheduled or completed yet.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-xs">
                {custFollowUps.map((f) => (
                  <div
                    key={f.id}
                    className="p-gutter-sm rounded-md bg-light-surface-container-high border border-light-outline text-body-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-title text-title-md text-light-on-surface">
                        {f.channel} · {f.dueTime}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                          f.status === 'Completed'
                            ? 'bg-success-tint text-on-success-tint'
                            : 'bg-warning-tint text-on-warning-tint'
                        }`}
                      >
                        {f.status}
                      </span>
                    </div>
                    <p className="text-light-on-surface-variant mt-0.5">{f.note}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
          )}

          {/* H. CUSTOMER NOTES */}
          {(activeTab === 'all' || activeTab === 'activity') && (
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <div className="flex items-center justify-between mb-gutter-sm">
              <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider">
                H. Customer Notes
              </h3>
              <button
                type="button"
                onClick={() => setEditingNotes((prev) => !prev)}
                className="inline-flex items-center gap-1 font-label text-label-sm text-champagne-gold-deep hover:underline"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {editingNotes ? 'Cancel' : 'Edit Notes'}
              </button>
            </div>
            {editingNotes ? (
              <form onSubmit={handleSaveNotes} className="flex flex-col gap-gutter-sm">
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-gutter-md py-1.5 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-sm font-semibold hover:bg-champagne-gold-hover"
                  >
                    Save Notes
                  </button>
                </div>
              </form>
            ) : (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {customer.notes || 'No internal notes added yet.'}
              </p>
            )}
          </section>
          )}
        </div>
      </div>
    </div>
  );
}
