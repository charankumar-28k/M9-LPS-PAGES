import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { STATUS_BADGE_MAP } from '../data/dashboardData';
import {
  buildMailtoHref,
  buildTelHref,
  buildWhatsAppHref,
  formatDateDisplay,
} from '../utils/followUpUtils';
import { extractEventDetails } from '../utils/eventDetailsUtils';

const STATUS_OPTIONS = [
  'New',
  'Contacted',
  'Follow-up Required',
  'Quotation Sent',
  'Negotiation',
  'Verification Pending',
  'On Hold',
  'Lost',
];

function InfoTile({ icon: Icon, label, value, subValue }) {
  return (
    <div className="p-gutter-md rounded-md bg-light-surface-container-high border border-light-outline">
      <span className="font-label text-label-sm text-light-on-surface-variant flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-champagne-gold-deep" />}
        {label}
      </span>
      <p className="font-title text-title-md text-light-on-surface mt-1 break-words">
        {value || '—'}
      </p>
      {subValue && (
        <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">{subValue}</p>
      )}
    </div>
  );
}

export default function EnquiryDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { enquiries, updateEnquiryStatus, logCommunication } = useApp();
  const { user } = useAuth();

  const enquiry = enquiries.find((item) => item.id === id);

  // Resolve RM display name: if assignedToId matches logged-in user, use their name
  const assignedRmName = enquiry?.assignedToId && user?.id === enquiry.assignedToId
    ? user.name
    : enquiry?.assignedTo || '—';

  if (!enquiry) {
    return (
      <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Enquiry Not Found
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          We couldn&apos;t find an enquiry with ID {id}.
        </p>
        <Link
          to="/enquiries"
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Enquiries
        </Link>
      </div>
    );
  }

  const { packageName, servicesList, featuresList, additionalNotes } = extractEventDetails(enquiry);
  const serviceSet = new Set(servicesList);
  const combinedSelected = Array.isArray(enquiry.selectedServices) ? enquiry.selectedServices : [];
  const displayServices = servicesList.length > 0 ? servicesList : combinedSelected;
  const displayFeatures = featuresList.filter((f) => !serviceSet.has(f) || servicesList.length > 0);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-champagne-gold-tint"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">Status:</span>
          {enquiry.status === 'Confirmed' ? (
            <span className="px-3 py-1 rounded-full bg-[#E5F5ED] border border-[#B7E4C7] text-[#176B42] font-label text-label-sm font-semibold">
              Confirmed (Quotation Approved)
            </span>
          ) : (
            <select
              value={enquiry.status}
              onChange={(e) => updateEnquiryStatus(enquiry.id, e.target.value)}
              className="rounded-full border-light-outline bg-light-surface-container text-body-sm font-medium focus:border-champagne-gold focus:ring-champagne-gold"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Core Event Overview */}
          <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-start justify-between gap-gutter-md border-b border-light-outline pb-gutter-md">
              <div>
                <span className="font-label text-label-sm text-champagne-gold-deep uppercase tracking-wider">
                  {enquiry.id}
                </span>
                <h2 className="font-headline text-headline-md text-light-on-surface mt-1">
                  {enquiry.customer}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {enquiry.category} · {enquiry.city || 'Location TBD'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {enquiry.priority && (
                  <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-light-surface-container-high border border-light-outline font-label text-label-sm text-light-on-surface">
                    {enquiry.priority} Priority
                  </span>
                )}
                <span
                  className={`inline-flex items-center px-gutter-md py-gutter-xs rounded-full font-label text-label-md ${
                    STATUS_BADGE_MAP[enquiry.status] ||
                    'bg-champagne-gold-tint text-champagne-gold-deep'
                  }`}
                >
                  {enquiry.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <InfoTile icon={Calendar} label="Event Date" value={enquiry.eventDate} />
              <InfoTile
                icon={MapPin}
                label="Event Venue & City"
                value={enquiry.venue}
                subValue={enquiry.city ? `City / Region: ${enquiry.city}` : undefined}
              />
              <InfoTile
                icon={Package}
                label="Selected Package"
                value={packageName || 'Custom / Standard Plan'}
                subValue={enquiry.budgetTier || undefined}
              />
              <InfoTile
                icon={CreditCard}
                label="Estimated Budget"
                value={enquiry.budget}
              />
              <InfoTile
                icon={User}
                label="Assigned RM"
                value={assignedRmName}
                subValue={
                  [
                    enquiry.assignedRmRegion,
                    enquiry.assignedAt ? `Assigned: ${enquiry.assignedAt}` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || undefined
                }
              />
              <InfoTile
                icon={Users}
                label="Enquiry Source & Date"
                value={enquiry.source || 'Admin Assigned'}
                subValue={`Received: ${enquiry.enquiryDate || formatDateDisplay(enquiry.receivedDate) || '—'}${
                  enquiry.guests ? ` · Est. Guests: ${enquiry.guests}` : ''
                }`}
              />
            </div>
          </div>

          {/* Selected Services & Special Features */}
          <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-light-outline pb-gutter-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface flex items-center gap-2">
                <Layers className="w-4 h-4 text-champagne-gold-deep" />
                Services, Features &amp; Requirements
              </h3>
              {displayServices.length > 0 && (
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {displayServices.length + displayFeatures.length} Selected
                </span>
              )}
            </div>

            <div>
              <span className="font-label text-label-sm text-light-on-surface-variant block mb-2">
                Photography &amp; Videography Services
              </span>
              {displayServices.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {displayServices.map((srv) => (
                    <span
                      key={srv}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-champagne-gold-tint text-champagne-gold-deep border border-light-outline font-label text-label-sm"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {srv}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  No specific services listed yet.
                </p>
              )}
            </div>

            {displayFeatures.length > 0 && (
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-champagne-gold-deep" />
                  Special Features &amp; Enhancements
                </span>
                <div className="flex flex-wrap gap-2">
                  {displayFeatures.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-high text-light-on-surface border border-light-outline font-label text-label-sm"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
              <div className="p-gutter-md rounded-md bg-light-surface-container-high border border-light-outline">
                <span className="font-label text-label-sm text-light-on-surface-variant flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-champagne-gold-deep" />
                  Preferred Contact Time
                </span>
                <p className="font-body text-body-sm text-light-on-surface mt-1">
                  {enquiry.preferredContactTime || 'Anytime during business hours'}
                </p>
              </div>
              <div className="p-gutter-md rounded-md bg-light-surface-container-high border border-light-outline">
                <span className="font-label text-label-sm text-light-on-surface-variant flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-champagne-gold-deep" />
                  Special Instructions
                </span>
                <p className="font-body text-body-sm text-light-on-surface mt-1">
                  {enquiry.specialInstructions || 'None specified'}
                </p>
              </div>
            </div>

            <div className="p-gutter-md rounded-md bg-light-surface-container-high border border-light-outline">
              <h4 className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider mb-1">
                Client Brief &amp; Additional Notes
              </h4>
              <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                {additionalNotes}
              </p>
            </div>

            {enquiry.adminNote && (
              <div className="p-gutter-md rounded-md bg-champagne-gold-tint/50 border border-champagne-gold/40">
                <h4 className="font-label text-label-sm text-champagne-gold-deep uppercase tracking-wider mb-1">
                  Admin Handoff Note
                </h4>
                <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                  {enquiry.adminNote}
                </p>
              </div>
            )}
          </div>

          {/* Payment Summary (when available from booking/order) */}
          {enquiry.payment && (
            <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
              <h3 className="font-headline text-headline-sm text-light-on-surface">
                Payment Summary
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md text-body-sm">
                <div>
                  <span className="text-light-on-surface-variant block">Total Estimate</span>
                  <span className="font-title text-title-md text-light-on-surface">
                    {enquiry.payment.totalAmount || enquiry.budget}
                  </span>
                </div>
                <div>
                  <span className="text-light-on-surface-variant block">Advance Paid</span>
                  <span className="font-title text-title-md text-light-on-surface">
                    {enquiry.payment.advancePaid || '₹0'}
                  </span>
                </div>
                <div>
                  <span className="text-light-on-surface-variant block">Balance Due</span>
                  <span className="font-title text-title-md text-light-on-surface">
                    {enquiry.payment.balanceDue || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-light-on-surface-variant block">Payment Status</span>
                  <span className="font-title text-title-md text-champagne-gold-deep">
                    {enquiry.payment.paymentStatus || 'Pending'}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Customer Contact & Quick Actions */}
        <div className="lg:col-span-4 bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h3 className="font-headline text-headline-sm text-light-on-surface">
            Customer Contact &amp; Actions
          </h3>
          <div className="flex flex-col gap-gutter-sm text-body-sm text-light-on-surface-variant">
            <div className="flex items-center gap-gutter-sm">
              <User className="w-4 h-4 text-champagne-gold-deep shrink-0" />
              <span className="text-light-on-surface font-medium">{enquiry.customer}</span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <Phone className="w-4 h-4 text-champagne-gold-deep shrink-0" />
              <span>{enquiry.phone}</span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <Mail className="w-4 h-4 text-champagne-gold-deep shrink-0" />
              <span className="break-all">{enquiry.email}</span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <MapPin className="w-4 h-4 text-champagne-gold-deep shrink-0" />
              <span>{[enquiry.venue, enquiry.city].filter(Boolean).join(', ')}</span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline">
            <a
              href={buildTelHref(enquiry.phone)}
              onClick={() =>
                logCommunication({
                  customer: enquiry.customer,
                  enquiryId: enquiry.id,
                  channel: 'Phone Call',
                  summary: `Called ${enquiry.customer} regarding ${enquiry.category}.`,
                })
              }
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
            >
              <Phone className="w-4 h-4" />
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
                  summary: `Sent WhatsApp check-in to ${enquiry.customer}.`,
                })
              }
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-champagne-gold-tint"
            >
              <MessageSquare className="w-4 h-4" />
              Send WhatsApp Update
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
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-champagne-gold-tint"
            >
              <Mail className="w-4 h-4" />
              Send Email
            </a>
            <Link
              to="/my-enquiries"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-light-outline-variant text-champagne-gold-deep font-label text-label-md hover:bg-champagne-gold-tint"
            >
              Back to Assigned Enquiries
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
