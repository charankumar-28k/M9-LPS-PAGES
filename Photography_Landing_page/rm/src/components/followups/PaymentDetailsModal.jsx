import { useMemo, useState } from 'react';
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
import { getLocalDateStr } from '../../utils/followUpUtils';

export default function PaymentDetailsModal({ followUp, isOpen, onClose }) {
  const {
    enquiries,
    getVerificationForEnquiry,
    uploadPaymentProof,
    verifyPaymentTransaction,
    rejectPaymentTransaction,
    toggleManualChecklistItem,
    confirmCustomerBooking,
  } = useApp();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('payment');
  const [enlarged, setEnlarged] = useState(false);
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showManualPaymentForm, setShowManualPaymentForm] = useState(false);
  const [manualPaymentError, setManualPaymentError] = useState('');
  const [manualPaymentForm, setManualPaymentForm] = useState({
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
      user?.role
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

        {/* Unified Tabs: Payment Details | Checklist */}
        <div className="px-gutter-lg py-2.5 border-b border-[#EAE5DC] bg-white flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('payment')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-semibold border transition-colors ${
              activeTab === 'payment'
                ? 'bg-[#C5A46D] border-[#C5A46D] text-white'
                : 'bg-white border-[#EAE5DC] text-[#6B7280] hover:border-[#C5A46D] hover:text-[#292929]'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Payment Details
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('checklist')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[13px] font-semibold border transition-colors ${
              activeTab === 'checklist'
                ? 'bg-[#C5A46D] border-[#C5A46D] text-white'
                : 'bg-white border-[#EAE5DC] text-[#6B7280] hover:border-[#C5A46D] hover:text-[#292929]'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            Checklist ({progress.completedItems}/{progress.totalItems})
          </button>
        </div>

        {/* Body */}
        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-lg text-[14px]">
          {activeTab === 'checklist' ? (
            <>
              {/* Checklist Progress Bar */}
              <section className="rounded-lg border border-[#EAE5DC] bg-[#FAF9F6] p-gutter-md flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-[#292929]">
                    Verification Checklist: {progress.completedItems}/{progress.totalItems} completed (
                    {progress.percentage}%)
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${
                      BOOKING_STATUS_BADGES[paymentSummary.paymentStatus] ||
                      'bg-[#F1F3F5] text-[#6B7280]'
                    }`}
                  >
                    {paymentSummary.paymentStatus}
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
              </section>

              {/* Manual Checklist Items */}
              <section className="rounded-lg border border-[#EAE5DC] p-gutter-md flex flex-col gap-2.5">
                <h3 className="text-[13px] font-semibold text-[#292929] uppercase tracking-wider mb-1">
                  CRM Manager Verification Checklist
                </h3>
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
              </section>

              {/* Confirm Booking Footer */}
              <div className="pt-2 border-t border-[#EAE5DC] flex flex-wrap items-center justify-between gap-3">
                {progress.isBookingConfirmed ? (
                  <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#176B42]">
                    <CheckCircle2 className="w-5 h-5" />
                    Booking Confirmed by {record.approval.confirmedBy} on {record.approval.confirmedAt}
                  </div>
                ) : (
                  <>
                    <span className="text-[12px] text-[#6B7280]">
                      Requires {progress.totalItems}/{progress.totalItems} checks &amp; Payment Verified
                    </span>
                    <button
                      type="button"
                      disabled={!progress.canConfirmBooking}
                      onClick={() =>
                        confirmCustomerBooking(followUp.enquiryId, user?.name, user?.role)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#218653] text-white text-[13px] font-semibold hover:opacity-90 disabled:bg-[#E5E7EB] disabled:text-[#6B7280] disabled:cursor-not-allowed"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Confirm Booking
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
          {/* Customer Information */}
          <section className="rounded-lg border border-[#E5E7EB] p-gutter-md">
            <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider mb-3">
              Customer Information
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
                <dt className="text-[#6B7280]">Event Date</dt>
                <dd className="font-medium text-[#252525] tabular-nums">
                  {enquiry?.eventDate || '—'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Payment Information */}
          <section className="rounded-lg border border-[#E5E7EB] p-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider">
                Payment Information
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={openManualPaymentForm}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#EAE5DC] bg-[#FAF8F4] text-[12px] font-semibold text-[#292929] hover:border-[#C5A46D]"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#C5A46D]" />
                  {showManualPaymentForm ? 'Cancel Edit' : 'Edit / Add Advance Paid'}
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
                  Add / Edit Advance Paid &amp; Upload Proof
                </span>
                {manualPaymentError && (
                  <span className="text-[12px] text-[#C45151]">{manualPaymentError}</span>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Advance Paid Amount (INR) *"
                    value={manualPaymentForm.amount}
                    onChange={(e) =>
                      setManualPaymentForm({ ...manualPaymentForm, amount: e.target.value })
                    }
                    className="rounded-md border-[#EAE5DC] bg-white text-[13px]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Transaction ID / Reference *"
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
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <label className="inline-flex items-center gap-1.5 text-[12px] text-[#292929] cursor-pointer px-3 py-1.5 rounded-full bg-white border border-[#EAE5DC] hover:border-[#C5A46D]">
                    <Upload className="w-3.5 h-3.5 text-[#C5A46D]" />
                    <span>{manualPaymentForm.proofName || 'Upload Payment Proof'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleManualFileChange}
                    />
                  </label>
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
                <span className="text-[11px] text-[#6B7280] block">Advance Expected</span>
                <strong className="text-[#252525] text-[15px] tabular-nums">
                  ₹{paymentSummary.advanceRequired.toLocaleString('en-IN')}
                </strong>
              </div>
              <div className="p-2.5 rounded-md bg-[#DDF3E5]/50 border border-[#B7E4C7]">
                <span className="text-[11px] text-[#176B42] block">Amount Paid</span>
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
          </section>

          {/* Uploaded Payment Proof */}
          <section className="rounded-lg border border-[#E5E7EB] p-gutter-md flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold text-[#252525] uppercase tracking-wider">
                Uploaded Payment Proof
              </h3>
              <button
                type="button"
                onClick={openManualPaymentForm}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#EAE5DC] bg-white text-[12px] font-semibold text-[#292929] hover:border-[#C5A46D]"
              >
                <Upload className="w-3.5 h-3.5 text-[#C5A46D]" />
                Upload Payment Proof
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

                {/* Manual Manager Verification Actions */}
                {!latestTxn.verified && !latestTxn.rejected && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleVerify}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#218653] text-white text-[13px] font-semibold hover:opacity-90"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Verify Payment
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowRejectBox((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FCE4E4] text-[#C45151] text-[13px] font-semibold hover:opacity-90"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject Payment / Request Re-upload
                    </button>
                  </div>
                )}

                {latestTxn.verified && (
                  <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#176B42]">
                    <CheckCircle2 className="w-4 h-4" />
                    Payment manually verified by {latestTxn.verifiedBy} on {latestTxn.verifiedAt}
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
                No payment screenshot uploaded yet.
              </p>
            )}
          </section>
            </>
          )}
        </div>
      </div>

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
