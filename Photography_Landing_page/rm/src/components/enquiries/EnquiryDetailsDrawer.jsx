import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { STATUS_BADGE_MAP } from '../../data/dashboardData';
import { computeQuotationPricing } from '../quotations/QuotationDetailModal';
import { formatInr } from '../../utils/customerUtils';
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  formatDateDisplay,
} from '../../utils/followUpUtils';
import { extractEventDetails } from '../../utils/eventDetailsUtils';
import { downloadQuotationPdf } from '../../utils/pdfQuotation';

const ALL_STATUSES = [
  'New',
  'Contacted',
  'Follow-up Required',
  'Quotation Sent',
  'Lost',
];

const PRIORITIES = ['High', 'Medium', 'Low'];
const SOURCES = ['Website', 'Instagram', 'Facebook', 'Referral', 'Walk-in', 'Phone', 'Other'];

export default function EnquiryDetailsDrawer({
  enquiry,
  onClose,
  onScheduleFollowUp,
  onSendQuotation,
}) {
  const {
    communications,
    followUps,
    quotations,
    updateEnquiry,
    updateEnquiryStatus,
    approveQuotation,
    deleteQuotation,
    logCommunication,
  } = useApp();
  const { user } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [confirmApproveId, setConfirmApproveId] = useState(null);

  useEffect(() => {
    if (enquiry) {
      setIsEditing(false);
      setEditForm({
        venue: enquiry.venue || '',
        budget: enquiry.budget || '',
        priority: enquiry.priority || 'Medium',
        source: enquiry.source || 'Website',
        notes: enquiry.notes || '',
      });
    }
  }, [enquiry]);

  const enquiryQuotations = useMemo(() => {
    if (!enquiry) return [];
    return quotations.filter((q) => q.enquiryId === enquiry.id);
  }, [quotations, enquiry]);

  const history = useMemo(() => {
    if (!enquiry) return [];
    return communications.filter((c) => c.enquiryId === enquiry.id);
  }, [communications, enquiry]);

  const activeFollowUp = useMemo(() => {
    if (!enquiry) return null;

  const { packageName, servicesList, featuresList, additionalNotes } = extractEventDetails(enquiry);
  const displayServices =
    servicesList.length > 0
      ? servicesList
      : Array.isArray(enquiry.selectedServices)
      ? enquiry.selectedServices
      : [];
  const serviceSet = new Set(servicesList);
  const displayFeatures = featuresList.filter((f) => !serviceSet.has(f) || servicesList.length > 0);
    return followUps.find((f) => f.enquiryId === enquiry.id && f.status === 'Pending');
  }, [followUps, enquiry]);

  if (!enquiry) return null;

  const { packageName, servicesList, featuresList, additionalNotes } = extractEventDetails(enquiry);
  const displayServices =
    servicesList.length > 0
      ? servicesList
      : Array.isArray(enquiry.selectedServices)
      ? enquiry.selectedServices
      : [];
  const serviceSet = new Set(servicesList);
  const displayFeatures = featuresList.filter((f) => !serviceSet.has(f) || servicesList.length > 0);

  const handleSaveEdit = (e) => {
    e.preventDefault();
    updateEnquiry(enquiry.id, editForm);
    setIsEditing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-enquiry-title"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] bg-light-surface-container rounded-[14px] shadow-2xl border border-light-outline flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="bg-light-surface-container-high border-b border-light-outline px-gutter-lg py-gutter-md flex items-start justify-between gap-gutter-md shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <span className="font-label text-label-sm text-champagne-gold-deep uppercase tracking-wider">
                {enquiry.id}
              </span>
              <span
                className={`inline-flex px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${
                  STATUS_BADGE_MAP[enquiry.status] ||
                  'bg-champagne-gold-tint text-champagne-gold-deep'
                }`}
              >
                {enquiry.status}
              </span>
            </div>
            <h2
              id="drawer-enquiry-title"
              className="font-headline text-headline-sm text-light-on-surface mt-1"
            >
              {enquiry.customer}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details drawer"
            className="p-gutter-xs rounded-full text-light-on-surface-variant hover:bg-champagne-gold-tint"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-lg flex-1">
          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <a
              href={buildTelHref(enquiry.phone)}
              onClick={() =>
                logCommunication({
                  customer: enquiry.customer,
                  enquiryId: enquiry.id,
                  channel: 'Phone Call',
                  summary: `Called ${enquiry.customer} from Assigned Enquiries drawer.`,
                })
              }
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-sm font-semibold hover:bg-champagne-gold-hover"
            >
              <Phone className="w-3.5 h-3.5" />
              Call Customer
            </a>
            <a
              href={buildWhatsAppHref(enquiry.phone, enquiry.customer, enquiry.id)}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                logCommunication({
                  customer: enquiry.customer,
                  enquiryId: enquiry.id,
                  channel: 'WhatsApp',
                  summary: `Sent WhatsApp message to ${enquiry.customer}.`,
                })
              }
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-[#EAF7F1] text-[#1F7A55] font-label text-label-sm hover:opacity-90"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <a
              href={buildMailtoHref(enquiry.email, enquiry.customer, enquiry.id)}
              onClick={() =>
                logCommunication({
                  customer: enquiry.customer,
                  enquiryId: enquiry.id,
                  channel: 'Email',
                  summary: `Sent email to ${enquiry.customer}.`,
                })
              }
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-champagne-gold-tint"
            >
              <Mail className="w-3.5 h-3.5" />
              Send Email
            </a>
            <button
              type="button"
              onClick={() => onScheduleFollowUp(enquiry)}
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-champagne-gold-tint"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Schedule Follow-up
            </button>
            {enquiryQuotations.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('enquiry-quotation-section');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
                className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm font-semibold hover:bg-champagne-gold/30"
              >
                <Eye className="w-3.5 h-3.5" />
                View Quotation
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSendQuotation(enquiry)}
                className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm hover:bg-champagne-gold/30"
              >
                <FileText className="w-3.5 h-3.5" />
                Create &amp; Send Quotation
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-full border border-light-outline text-light-on-surface-variant font-label text-label-sm hover:bg-champagne-gold-tint"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {isEditing ? 'Cancel Edit' : 'Edit Enquiry'}
            </button>
          </div>

          {/* Inline Edit Mode */}
          {isEditing && (
            <form
              onSubmit={handleSaveEdit}
              className="bg-light-surface-container-high rounded-lg border border-light-outline p-gutter-md flex flex-col gap-gutter-sm"
            >
              <h3 className="font-title text-title-md text-light-on-surface">
                Edit Enquiry Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <div>
                  <label className="block font-label text-label-sm mb-1">Venue</label>
                  <input
                    type="text"
                    value={editForm.venue}
                    onChange={(e) => setEditForm({ ...editForm, venue: e.target.value })}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm mb-1">Budget</label>
                  <input
                    type="text"
                    value={editForm.budget}
                    onChange={(e) => setEditForm({ ...editForm, budget: e.target.value })}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm mb-1">Priority</label>
                  <select
                    value={editForm.priority}
                    onChange={(e) => setEditForm({ ...editForm, priority: e.target.value })}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-sm mb-1">Source</label>
                  <select
                    value={editForm.source}
                    onChange={(e) => setEditForm({ ...editForm, source: e.target.value })}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  >
                    {SOURCES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-label text-label-sm mb-1">
                  Photography Requirements
                </label>
                <textarea
                  rows={2}
                  value={editForm.notes}
                  onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-gutter-md py-1.5 rounded-full bg-champagne-gold text-light-on-primary font-label text-label-sm font-semibold hover:bg-champagne-gold-hover"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {/* 1. CUSTOMER INFORMATION */}
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <div className="flex items-center justify-between mb-gutter-sm">
              <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider">
                Customer Information
              </h3>
              <Link
                to="/customers"
                className="font-label text-label-sm text-champagne-gold-deep hover:underline"
              >
                View Customer Profile →
              </Link>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-body-sm">
              <div>
                <dt className="text-light-on-surface-variant">Customer Name</dt>
                <dd className="font-title text-title-md text-light-on-surface">{enquiry.customer}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Location</dt>
                <dd className="text-light-on-surface">{enquiry.city}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Phone Number</dt>
                <dd className="text-light-on-surface">{enquiry.phone}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Email Address</dt>
                <dd className="text-light-on-surface break-all">{enquiry.email}</dd>
              </div>
            </dl>
          </section>

          {/* 2. EVENT INFORMATION */}
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              Event Information
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-body-sm">
              <div>
                <dt className="text-light-on-surface-variant">Event Category</dt>
                <dd className="font-title text-title-md text-light-on-surface">{enquiry.category}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Event Date
                </dt>
                <dd className="text-light-on-surface tabular-nums">{enquiry.eventDate}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Event Location
                </dt>
                <dd className="text-light-on-surface">{enquiry.venue}</dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Expected Budget</dt>
                <dd className="font-title text-title-md text-light-on-surface">{enquiry.budget}</dd>
              </div>
              {packageName && (
                <div>
                  <dt className="text-light-on-surface-variant">Selected Package</dt>
                  <dd className="font-title text-title-md text-light-on-surface">{packageName}</dd>
                </div>
              )}
              {enquiry.guests && (
                <div>
                  <dt className="text-light-on-surface-variant">Guest Count</dt>
                  <dd className="text-light-on-surface">{enquiry.guests} guests</dd>
                </div>
              )}
              {enquiry.preferredContactTime && (
                <div>
                  <dt className="text-light-on-surface-variant">Preferred Contact Time</dt>
                  <dd className="text-light-on-surface">{enquiry.preferredContactTime}</dd>
                </div>
              )}
              {displayServices.length > 0 && (
                <div className="sm:col-span-2">
                  <dt className="text-light-on-surface-variant mb-1">Selected Services</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {displayServices.map((srv) => (
                      <span
                        key={srv}
                        className="px-2.5 py-0.5 rounded-full bg-champagne-gold-tint text-champagne-gold-deep text-label-sm border border-light-outline"
                      >
                        {srv}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
              {displayFeatures.length > 0 && (
                <div className="sm:col-span-2">
                  <dt className="text-light-on-surface-variant mb-1">Special Features</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {displayFeatures.map((feat) => (
                      <span
                        key={feat}
                        className="px-2.5 py-0.5 rounded-full bg-light-surface-container-high text-light-on-surface text-label-sm border border-light-outline"
                      >
                        {feat}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
              {enquiry.specialInstructions && (
                <div className="sm:col-span-2">
                  <dt className="text-light-on-surface-variant">Special Instructions</dt>
                  <dd className="text-light-on-surface mt-0.5">{enquiry.specialInstructions}</dd>
                </div>
              )}
              <div className="sm:col-span-2">
                <dt className="text-light-on-surface-variant">Photography Requirements &amp; Notes</dt>
                <dd className="text-light-on-surface mt-0.5">{additionalNotes}</dd>
              </div>
              {enquiry.adminNote && (
                <div className="sm:col-span-2 rounded-md bg-champagne-gold-tint/50 border border-champagne-gold/40 p-2.5">
                  <dt className="text-champagne-gold-deep font-semibold text-label-sm">Admin Handoff Note</dt>
                  <dd className="text-light-on-surface mt-0.5">{enquiry.adminNote}</dd>
                </div>
              )}
            </dl>
          </section>

          {/* 3. ENQUIRY INFORMATION */}
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              Enquiry Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-body-sm">
              <div>
                <span className="text-light-on-surface-variant block">Enquiry ID</span>
                <span className="font-title text-title-md text-light-on-surface">{enquiry.id}</span>
              </div>
              <div>
                <span className="text-light-on-surface-variant block">Enquiry Source</span>
                <span className="text-light-on-surface">{enquiry.source || 'Website'}</span>
              </div>
              <div>
                <span className="text-light-on-surface-variant block">Enquiry Received Date</span>
                <span className="text-light-on-surface tabular-nums">
                  {formatDateDisplay(enquiry.receivedDate) || '06 Dec 2026'}
                </span>
              </div>
              <div>
                <span className="text-light-on-surface-variant flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> Assigned RM
                </span>
                <span className="text-light-on-surface">{enquiry.assignedTo}</span>
              </div>
              <div>
                <label className="text-light-on-surface-variant block mb-1">Priority</label>
                <select
                  value={enquiry.priority || 'Medium'}
                  onChange={(e) => updateEnquiry(enquiry.id, { priority: e.target.value })}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-light-on-surface-variant block mb-1">Update Status</label>
                {enquiry.status === 'Confirmed' ? (
                  <div className="w-full rounded-md border border-[#B7E4C7] bg-[#E5F5ED] px-3 py-2 text-body-sm font-semibold text-[#176B42]">
                    Confirmed (Quotation Approved)
                  </div>
                ) : (
                  <select
                    value={enquiry.status}
                    onChange={(e) => updateEnquiryStatus(enquiry.id, e.target.value)}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </section>

          {/* 4. QUOTATION MANAGEMENT */}
          <section id="enquiry-quotation-section" className="rounded-lg border border-light-outline p-gutter-md">
            <div className="flex items-center justify-between mb-gutter-sm">
              <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider">
                Quotation Management
              </h3>
              {enquiryQuotations.length === 0 && (
                <button
                  type="button"
                  onClick={() => onSendQuotation(enquiry)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-sm hover:bg-champagne-gold/30"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Create &amp; Send Quotation
                </button>
              )}
            </div>

            {enquiryQuotations.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No quotation sent yet. Click &ldquo;Create &amp; Send Quotation&rdquo; to prepare and send a proposal.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {enquiryQuotations.slice(0, 1).map((q) => {
                  const pricing = computeQuotationPricing(q);
                  const isApproved = q.status === 'Approved';
                  return (
                    <div
                      key={q.id}
                      className="rounded-md bg-light-surface-container-high border border-light-outline p-gutter-sm text-body-sm flex flex-col gap-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-label text-label-sm text-champagne-gold-deep">
                            {q.id}
                          </span>
                          <h4 className="font-title text-title-md text-light-on-surface">
                            {q.packageName}
                          </h4>
                          <span className="text-light-on-surface-variant text-label-sm">
                            Sent Date: {q.sentDate || '—'}
                          </span>
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                              isApproved
                                ? 'bg-[#DDF3E5] text-[#176B42]'
                                : 'bg-[#EDE9FE] text-[#7655B5]'
                            }`}
                          >
                            {q.status}
                          </span>
                          <div className="font-title text-title-md text-light-on-surface tabular-nums mt-1">
                            {formatInr(pricing.finalPayable)}
                          </div>
                        </div>
                      </div>

                      {q.packageDescription && (
                        <p className="text-light-on-surface-variant">{q.packageDescription}</p>
                      )}

                      {Array.isArray(q.servicesIncluded) && q.servicesIncluded.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {q.servicesIncluded.map((srv) => (
                            <span
                              key={srv}
                              className="px-2 py-0.5 rounded-full bg-white text-light-on-surface text-label-sm border border-light-outline"
                            >
                              {srv}
                            </span>
                          ))}
                        </div>
                      )}

                      {q.termsAndConditions && (
                        <p className="text-label-sm text-light-on-surface-variant">
                          Terms: {q.termsAndConditions}
                        </p>
                      )}

                      {isApproved ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline">
                          <span className="inline-flex items-center gap-1 text-label-sm text-[#176B42] font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Confirmed &amp; Approved{q.approvedBy ? ` by ${q.approvedBy}` : ''}
                            {q.approvedAt ? ` · ${q.approvedAt}` : ''}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => downloadQuotationPdf(q, enquiry)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-light-outline text-label-sm text-light-on-surface hover:bg-champagne-gold-tint"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download PDF
                            </button>
                            <Link
                              to="/follow-ups"
                              onClick={onClose}
                              className="font-label text-label-sm text-champagne-gold-deep hover:underline"
                            >
                              Open in Customer Management →
                            </Link>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-2 border-t border-light-outline flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => deleteQuotation(q.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FCE8E8] text-[#C45151] font-label text-label-sm font-semibold hover:opacity-90"
                              title="Delete quotation to create a new one"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadQuotationPdf(q, enquiry)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-light-outline text-light-on-surface font-label text-label-sm hover:bg-champagne-gold-tint"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download PDF
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              approveQuotation(q.id, user?.name, user?.role);
                              setConfirmApproveId(null);
                            }}
                            className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full bg-[#176B42] text-white font-label text-label-sm font-semibold hover:opacity-90"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 5. FOLLOW-UP INFORMATION */}
          <section className="rounded-lg border border-light-outline p-gutter-md">
            <h3 className="font-label text-label-md text-champagne-gold-deep uppercase tracking-wider mb-gutter-sm">
              Follow-up Information
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm text-body-sm mb-gutter-md">
              <div>
                <dt className="text-light-on-surface-variant">Last Contacted Date</dt>
                <dd className="text-light-on-surface">
                  {enquiry.lastContactedDate || 'Not contacted yet'}
                </dd>
              </div>
              <div>
                <dt className="text-light-on-surface-variant">Next Follow-up Date</dt>
                <dd className="text-light-on-surface">
                  {activeFollowUp
                    ? activeFollowUp.dueTime
                    : enquiry.nextFollowUpDate || 'Not scheduled'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-light-on-surface-variant">Communication Notes</dt>
                <dd className="text-light-on-surface">
                  {activeFollowUp ? activeFollowUp.note : enquiry.notes}
                </dd>
              </div>
            </dl>

            <h4 className="font-title text-title-md text-light-on-surface mb-gutter-xs">
              Previous Interaction History
            </h4>
            {history.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No previous interactions logged for this enquiry yet.
              </p>
            ) : (
              <div className="flex flex-col gap-gutter-xs">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="p-gutter-sm rounded-md bg-light-surface-container-high border border-light-outline text-body-sm"
                  >
                    <div className="flex items-center justify-between text-label-sm text-champagne-gold-deep">
                      <span>{item.channel}</span>
                      <span>{item.timestamp}</span>
                    </div>
                    <p className="text-light-on-surface mt-0.5">{item.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
