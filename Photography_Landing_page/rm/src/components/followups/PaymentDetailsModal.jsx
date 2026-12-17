import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Download,
  Edit3,
  Maximize2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import {
  BOOKING_STATUS_BADGES,
  MANUAL_CHECKLIST_ITEMS,
  computeVerificationProgress,
  generateSampleReceiptDataUrl,
} from '../../utils/verificationUtils';
import { computeQuotationPricing } from '../quotations/QuotationDetailModal';
import { formatInr } from '../../utils/customerUtils';
import { getLocalDateStr } from '../../utils/followUpUtils';

export default function PaymentDetailsModal({ followUp, isOpen, onClose }) {
  const {
    enquiries,
    quotations,
    profile,
    getVerificationForEnquiry,
    uploadPaymentProof,
    verifyPaymentTransaction,
    rejectPaymentTransaction,
    toggleManualChecklistItem,
    confirmCustomerBooking,
  } = useApp();
  const { user } = useAuth();

  const [enlarged, setEnlarged] = useState(false);
  const screenshotInputRef = useRef(null);
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [confirmBookingOpen, setConfirmBookingOpen] = useState(false);
  const [showManualPaymentForm, setShowManualPaymentForm] = useState(false);
  const [manualPaymentError, setManualPaymentError] = useState('');
  const [manualPaymentForm, setManualPaymentForm] = useState({
    totalPackageAmount: '',
    advanceRequired: '',
    amount: '',
    date: getLocalDateStr(),
    method: 'UPI',
    reference: '',
    proofName: '',
    proofDataUrl: '',
  });

  const enquiry = useMemo(
    () => enquiries.find((e) => e.id === followUp?.enquiryId) || null,
    [enquiries, followUp]
  );

  const approvedQuote = useMemo(() => {
    if (!followUp?.enquiryId) return null;
    return (
      quotations.find((q) => q.enquiryId === followUp.enquiryId && q.status === 'Approved') ||
      quotations.find((q) => q.enquiryId === followUp.enquiryId) ||
      null
    );
  }, [quotations, followUp]);

  const record = useMemo(
    () => (followUp ? getVerificationForEnquiry(followUp.enquiryId) : null),
    [followUp, getVerificationForEnquiry]
  );

  const progress = useMemo(
    () => computeVerificationProgress(record),
    [record]
  );

  if (!isOpen || !followUp || !record) return null;

  const { paymentSummary } = progress;
  const latestTxn = paymentSummary.latestTxn;

  const openManualPaymentForm = () => {
    setManualPaymentError('');
    setManualPaymentForm({
      totalPackageAmount: String(paymentSummary.total || ''),
      advanceRequired: String(paymentSummary.advanceRequired || ''),
      amount: String(paymentSummary.amountPaid || paymentSummary.advanceRequired || ''),
      date: latestTxn?.date || getLocalDateStr(),
      method: latestTxn?.method || 'UPI',
      reference: latestTxn?.reference || '',
      proofName: '',
      proofDataUrl: '',
    });
    setShowManualPaymentForm((prev) => !prev);
  };

  const handleManualFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setManualPaymentForm((prev) => ({
        ...prev,
        proofName: file.name,
        proofDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleDirectScreenshotUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      uploadPaymentProof(followUp.enquiryId, {
        totalPackageAmount: paymentSummary.total || 150000,
        advanceRequired: paymentSummary.advanceRequired || 45000,
        amount:
          latestTxn?.amount ||
          paymentSummary.amountPaid ||
          paymentSummary.advanceRequired ||
          45000,
        date: latestTxn?.date || getLocalDateStr(),
        method: latestTxn?.method || 'UPI',
        reference: latestTxn?.reference || `TXN-${Date.now()}`,
        proofName: file.name,
        proofDataUrl: dataUrl,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleManualPaymentSubmit = (e) => {
    e.preventDefault();
    setManualPaymentError('');
    const fallbackUrl =
      manualPaymentForm.proofDataUrl ||
      generateSampleReceiptDataUrl({
        customer: enquiry?.customer || followUp.customer,
        enquiryId: followUp.enquiryId,
        amount: manualPaymentForm.amount,
        reference: manualPaymentForm.reference,
        date: manualPaymentForm.date,
      });

    const res = uploadPaymentProof(followUp.enquiryId, {
      ...manualPaymentForm,
      proofDataUrl: fallbackUrl,
      proofName: manualPaymentForm.proofName || 'payment-proof.svg',
    });

    if (!res?.success) {
      setManualPaymentError(res?.error || 'Could not save advance payment details.');
      return;
    }

    setShowManualPaymentForm(false);
  };

  const handleVerify = () => {
    if (!latestTxn) return;
    verifyPaymentTransaction(
      followUp.enquiryId,
      latestTxn.id,
      user?.name || 'CRM Manager',
      user?.role,
      user?.id || user?.email || profile?.employeeId
    );
  };

  const handleReject = () => {
    if (!latestTxn) return;
    const res = rejectPaymentTransaction(
      followUp.enquiryId,
      latestTxn.id,
      rejectReason,
      user?.name || 'CRM Manager',
      user?.role
    );
    if (res?.success) {
      setRejectReason('');
      setShowRejectBox(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-details-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-[16px] border border-[#E5E7EB] shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-[#E5E7EB] bg-[#F8F9FA]">
          <div>
            <span className="text-[12px] font-medium text-[#6B7280]">
              {followUp.enquiryId} · {enquiry?.customer || followUp.customer}
            </span>
            <h2 id="payment-details-title" className="text-[18px] font-semibold text-[#252525]">
              Payment Details &amp; Verification Checklist
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment details"
            className="p-gutter-xs rounded-full text-[#6B7280] hover:bg-[#E5E7EB]/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body: Three Clear Sections (A, B, C) */}
        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-lg text-[14px]">
          {/* A. Customer & Booking Details */}
          <section className="rounded-lg border border-[#E5E7EB] p-gutter-md">
            <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider mb-3">
              A. Customer &amp; Booking Details
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm text-[13px]">
              <div>
                <dt className="text-[#6B7280]">Customer Name</dt>
                <dd className="font-semibold text-[#252525]">
                  {enquiry?.customer || followUp.customer}
                </dd>
              </div>
              <div>
                <dt className="text-[#6B7280]">Enquiry ID</dt>
                <dd className="font-medium text-[#252525] tabular-nums">
                  {followUp.enquiryId}
                </dd>
              </div>
              <div>
                <dt className="text-[#6B7280]">Contact Number</dt>
                <dd className="text-[#252525] tabular-nums">
                  {enquiry?.phone || followUp.phone || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#6B7280]">Email Address</dt>
                <dd className="text-[#252525] break-all">
                  {enquiry?.email || followUp.email || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#6B7280]">Event Category</dt>
                <dd className="font-medium text-[#252525]">
                  {enquiry?.category || followUp.eventType || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#6B7280]">Event Date &amp; Venue</dt>
                <dd className="font-medium text-[#252525]">
                  {enquiry?.eventDate || '—'}{enquiry?.venue ? ` · ${enquiry.venue}` : ''}
                </dd>
              </div>
            </dl>

            {approvedQuote && (
              <div className="mt-3 pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 text-[13px]">
                <div>
                  <span className="text-[11px] text-[#6B7280] uppercase block">
                    Approved Quotation &amp; Package
                  </span>
                  <strong className="text-[#252525]">
                    {approvedQuote.id} · {approvedQuote.packageName}
                  </strong>
                </div>
                <span className="font-semibold text-[#176B42] tabular-nums">
                  {formatInr(computeQuotationPricing(approvedQuote).finalPayable)}
                </span>
              </div>
            )}
          </section>

          {/* B. Payment Information */}
          <section className="rounded-lg border border-[#E5E7EB] p-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider">
                B. Payment Information
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openManualPaymentForm}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#EAE5DC] bg-[#FAF8F4] text-[12px] font-semibold text-[#292929] hover:border-[#C5A46D]"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#C5A46D]" />
                  {showManualPaymentForm ? 'Cancel Edit' : 'Enter / Update Payment'}
                </button>
                <span
                  className={`px-3 py-0.5 rounded-full text-[12px] font-semibold ${
                    BOOKING_STATUS_BADGES[paymentSummary.paymentStatus] ||
                    'bg-[#F1F3F5] text-[#6B7280]'
                  }`}
                >
                  {paymentSummary.paymentStatus}
                </span>
              </div>
            </div>

            {showManualPaymentForm && (
              <form
                onSubmit={handleManualPaymentSubmit}
                className="mb-3 rounded-lg bg-[#FAF8F4] border border-[#EAE5DC] p-3 flex flex-col gap-2.5"
              >
                <span className="text-[12px] font-semibold text-[#292929]">
                  Enter Payment Details &amp; Upload Advance Screenshot
                </span>
                {manualPaymentError && (
                  <span className="text-[12px] text-[#C45151]">{manualPaymentError}</span>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#6B7280] mb-0.5">
                      Total Booking Amount (INR)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={manualPaymentForm.totalPackageAmount}
                      onChange={(e) =>
                        setManualPaymentForm({
                          ...manualPaymentForm,
                          totalPackageAmount: e.target.value,
                        })
                      }
                      className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B7280] mb-0.5">
                      Expected Advance (INR)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={manualPaymentForm.advanceRequired}
                      onChange={(e) =>
                        setManualPaymentForm({
                          ...manualPaymentForm,
                          advanceRequired: e.target.value,
                        })
                      }
                      className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B7280] mb-0.5">
                      Advance Received (INR) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={manualPaymentForm.amount}
                      onChange={(e) =>
                        setManualPaymentForm({ ...manualPaymentForm, amount: e.target.value })
                      }
                      className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Transaction ID / UPI Reference *"
                    value={manualPaymentForm.reference}
                    onChange={(e) =>
                      setManualPaymentForm({ ...manualPaymentForm, reference: e.target.value })
                    }
                    className="rounded-md border-[#EAE5DC] bg-white text-[13px]"
                  />
                  <select
                    value={manualPaymentForm.method}
                    onChange={(e) =>
                      setManualPaymentForm({ ...manualPaymentForm, method: e.target.value })
                    }
                    className="rounded-md border-[#EAE5DC] bg-white text-[13px]"
                  >
                    <option>UPI</option>
                    <option>Bank Transfer (NEFT/IMPS)</option>
                    <option>Card</option>
                    <option>Cash</option>
                  </select>
                  <input
                    type="date"
                    value={manualPaymentForm.date}
                    onChange={(e) =>
                      setManualPaymentForm({ ...manualPaymentForm, date: e.target.value })
                    }
                    className="rounded-md border-[#EAE5DC] bg-white text-[13px]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-full bg-[#292929] text-white text-[12px] font-semibold hover:opacity-90"
                  >
                    Save Advance &amp; Proof
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm text-[13px] mb-3">
              <div className="p-2.5 rounded-md bg-[#F8F9FA] border border-[#E5E7EB]">
                <span className="text-[11px] text-[#6B7280] block">Total Booking Amount</span>
                <strong className="text-[#252525] text-[15px] tabular-nums">
                  ₹{paymentSummary.total.toLocaleString('en-IN')}
                </strong>
              </div>
              <div className="p-2.5 rounded-md bg-[#F8F9FA] border border-[#E5E7EB]">
                <span className="text-[11px] text-[#6B7280] block">Expected Advance</span>
                <strong className="text-[#252525] text-[15px] tabular-nums">
                  ₹{paymentSummary.advanceRequired.toLocaleString('en-IN')}
                </strong>
              </div>
              <div className="p-2.5 rounded-md bg-[#DDF3E5]/50 border border-[#B7E4C7]">
                <span className="text-[11px] text-[#176B42] block">Advance Received</span>
                <strong className="text-[#176B42] text-[15px] tabular-nums">
                  ₹{paymentSummary.amountPaid.toLocaleString('en-IN')}
                </strong>
              </div>
              <div className="p-2.5 rounded-md bg-[#F8F9FA] border border-[#E5E7EB]">
                <span className="text-[11px] text-[#6B7280] block">Remaining Balance</span>
                <strong className="text-[#252525] text-[15px] tabular-nums">
                  ₹{paymentSummary.remainingBalance.toLocaleString('en-IN')}
                </strong>
              </div>
            </div>

            {latestTxn && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm text-[13px] pt-2 border-t border-[#E5E7EB]">
                <div>
                  <dt className="text-[#6B7280]">Payment Date</dt>
                  <dd className="font-medium text-[#252525] tabular-nums">{latestTxn.date}</dd>
                </div>
                <div>
                  <dt className="text-[#6B7280]">Payment Method</dt>
                  <dd className="font-medium text-[#252525]">{latestTxn.method}</dd>
                </div>
                <div>
                  <dt className="text-[#6B7280]">Transaction ID / UPI Ref</dt>
                  <dd className="font-medium text-[#252525] tabular-nums">
                    {latestTxn.reference}
                  </dd>
                </div>
                {latestTxn.verified && latestTxn.verifiedAt && (
                  <div>
                    <dt className="text-[#6B7280]">Verified Date</dt>
                    <dd className="font-semibold text-[#176B42] tabular-nums">
                      {latestTxn.verifiedAt}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {/* Uploaded Payment Proof */}
            <div className="mt-4 pt-3 border-t border-[#E5E7EB] flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[#252525] uppercase tracking-wider">
                  Advance Payment Screenshot
                </span>
                <input
                  ref={screenshotInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleDirectScreenshotUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => screenshotInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#EAE5DC] bg-white text-[12px] font-semibold text-[#292929] hover:border-[#C5A46D]"
                >
                  <Upload className="w-3.5 h-3.5 text-[#C5A46D]" />
                  {latestTxn ? 'Replace Screenshot' : 'Upload Screenshot'}
                </button>
              </div>

              {latestTxn ? (
                <div className="flex flex-col gap-3">
                  {latestTxn.rejected && latestTxn.rejectionReason && (
                    <div className="rounded-md bg-[#FCE4E4] border border-[#F5C2C2] p-2.5 text-[13px] text-[#A83D3D]">
                      <strong>Rejected:</strong> {latestTxn.rejectionReason}
                    </div>
                  )}

                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-3 flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#6B7280]">
                      <span>
                        File: <strong className="text-[#252525]">{latestTxn.proofName}</strong> ·
                        Uploaded: {latestTxn.uploadedAt}
                      </span>
                      <div className="flex items-center gap-2">
                        {latestTxn.proofDataUrl && (
                          <>
                            <button
                              type="button"
                              onClick={() => setEnlarged(true)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E5E7EB] text-[#252525] hover:bg-[#F1F3F5]"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                              Preview
                            </button>
                            <a
                              href={latestTxn.proofDataUrl}
                              download={latestTxn.proofName || 'payment-proof.png'}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E5E7EB] text-[#252525] hover:bg-[#F1F3F5]"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Download
                            </a>
                          </>
                        )}
                      </div>
                    </div>

                    {latestTxn.proofDataUrl && (
                      <button
                        type="button"
                        onClick={() => setEnlarged(true)}
                        className="w-full overflow-hidden rounded-md border border-[#E5E7EB] bg-white"
                      >
                        <img
                          src={latestTxn.proofDataUrl}
                          alt="Uploaded payment proof screenshot"
                          className="w-full max-h-56 object-contain mx-auto"
                        />
                      </button>
                    )}
                  </div>

                  {!latestTxn.verified && !latestTxn.rejected && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleVerify}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#218653] text-white text-[13px] font-semibold hover:opacity-90"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Verify Advance Payment
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowRejectBox((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FCE4E4] text-[#C45151] text-[13px] font-semibold hover:opacity-90"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject / Request Re-upload
                      </button>
                    </div>
                  )}

                  {latestTxn.verified && (
                    <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#176B42]">
                      <CheckCircle2 className="w-4 h-4" />
                      Advance payment verified by {latestTxn.verifiedBy}
                      {latestTxn.verifiedById ? ` (${latestTxn.verifiedById})` : ''} on {latestTxn.verifiedAt}
                    </div>
                  )}

                  {showRejectBox && (
                    <div className="p-3 rounded-md bg-[#FCE4E4]/50 border border-[#F5C2C2] flex flex-col gap-2">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Reason for rejection or re-upload request..."
                        className="w-full rounded-md border-[#F5C2C2] bg-white text-[13px]"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowRejectBox(false)}
                          className="px-3 py-1 rounded-full border border-[#E5E7EB] bg-white text-[12px]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleReject}
                          className="px-3 py-1 rounded-full bg-[#C45151] text-white text-[12px] font-semibold"
                        >
                          Confirm Rejection
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-[13px] text-[#6B7280]">
                  No advance payment screenshot uploaded yet.
                </p>
              )}
            </div>
          </section>

          {/* C. Booking Verification Checklist */}
          <section className="rounded-lg border border-[#EAE5DC] p-gutter-md flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider">
                C. Booking Verification Checklist ({progress.completedItems}/{progress.totalItems})
              </h3>
              <span className="text-[12px] font-semibold text-[#292929] tabular-nums">
                {progress.percentage}%
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-[#E5E7EB] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progress.isBookingConfirmed || progress.isChecklistComplete
                    ? 'bg-[#218653]'
                    : 'bg-[#3B6FC4]'
                }`}
                style={{ width: `${progress.percentage}%` }}
              />
            </div>

            <div className="flex flex-col gap-2">
              {MANUAL_CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(record.checklist?.[item.key]);
                return (
                  <label
                    key={item.key}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-colors cursor-pointer text-[14px] ${
                      checked
                        ? 'bg-[#DDF3E5]/40 border-[#B7E4C7]'
                        : 'bg-white border-[#E5E7EB] hover:bg-[#F8F9FA]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={progress.isBookingConfirmed}
                      onChange={(e) =>
                        toggleManualChecklistItem(
                          followUp.enquiryId,
                          item.key,
                          e.target.checked,
                          user?.name,
                          user?.role
                        )
                      }
                      className="h-4 w-4 rounded border-[#D1D5DB] text-[#218653] focus:ring-[#218653]"
                    />
                    <span className={checked ? 'font-medium text-[#176B42]' : 'text-[#252525]'}>
                      {item.label}
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#EAE5DC] flex flex-wrap items-center justify-between gap-3">
              {progress.isBookingConfirmed ? (
                <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#176B42]">
                  <CheckCircle2 className="w-5 h-5" />
                  Booking Confirmed by {record.approval.confirmedBy} on {record.approval.confirmedAt}
                </div>
              ) : (
                <>
                  <span className="text-[12px] text-[#6B7280]">
                    Requires {progress.totalItems}/{progress.totalItems} checks &amp; Advance Payment Verified
                  </span>
                  <button
                    type="button"
                    disabled={!progress.canConfirmBooking}
                    onClick={() => setConfirmBookingOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#218653] text-white text-[13px] font-semibold hover:opacity-90 disabled:bg-[#E5E7EB] disabled:text-[#6B7280] disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Confirm Booking
                  </button>
                </>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Confirm Booking Confirmation Dialog */}
      {confirmBookingOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmBookingOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[14px] border border-[#EAE5DC] shadow-2xl w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h3 className="text-[17px] font-semibold text-[#292929]">Confirm Booking?</h3>
            <p className="text-[13px] text-[#6B7280]">
              Confirm booking for <strong>{enquiry?.customer || followUp.customer}</strong> ({followUp.enquiryId}) and move it into Booking Management?
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t border-[#EAE5DC]">
              <button
                type="button"
                onClick={() => setConfirmBookingOpen(false)}
                className="px-4 py-1.5 rounded-full border border-[#EAE5DC] text-[13px] font-medium text-[#292929]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmCustomerBooking(followUp.enquiryId, user?.name, user?.role);
                  setConfirmBookingOpen(false);
                }}
                className="px-4 py-1.5 rounded-full bg-[#218653] text-white text-[13px] font-semibold hover:opacity-90"
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enlarged Screenshot Lightbox */}
      {enlarged && latestTxn?.proofDataUrl && (
        <div
          className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setEnlarged(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-white rounded-lg p-3"
          >
            <button
              type="button"
              onClick={() => setEnlarged(false)}
              aria-label="Close enlarged preview"
              className="absolute top-3 right-3 p-1.5 rounded-full bg-[#252525] text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={latestTxn.proofDataUrl}
              alt="Enlarged payment proof"
              className="w-full max-h-[82vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
