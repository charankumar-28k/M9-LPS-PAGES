import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  CreditCard,
  Download,
  Edit3,
  Eye,
  MapPin,
  Maximize2,
  RotateCcw,
  ShieldCheck,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { formatInr } from '../utils/customerUtils';
import {
  BOOKING_TRACK_STAGES,
  computeBookingProgressStats,
} from '../utils/bookingProgressUtils';
import { getLocalDateStr } from '../utils/followUpUtils';

export default function BookingTrackPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const {
    bookings,
    enquiries,
    getBookingProgress,
    completeBookingStage,
    revertBookingStage,
    toggleBookingStageDelay,
    recordBookingPayment,
    verifyBalancePayment,
    updateBookingAdditionalPayment,
    verifyBookingAdditionalPayment,
  } = useApp();
  const { user } = useAuth();

  const [confirmStage, setConfirmStage] = useState(null);
  const [stageRemarks, setStageRemarks] = useState('');
  const [revertStage, setRevertStage] = useState(null);
  const [revertReason, setRevertReason] = useState('');
  const [revertError, setRevertError] = useState('');

  const [showPayForm, setShowPayForm] = useState(false);
  const [payError, setPayError] = useState('');
  const [previewProofUrl, setPreviewProofUrl] = useState('');
  const [payForm, setPayForm] = useState({
    amount: '',
    date: getLocalDateStr(),
    method: 'UPI',
    reference: '',
    proofName: '',
    proofDataUrl: '',
  });

  const [showBalanceVerifyForm, setShowBalanceVerifyForm] = useState(false);
  const [balanceError, setBalanceError] = useState('');
  const [balanceForm, setBalanceForm] = useState({
    amount: '',
    date: getLocalDateStr(),
    method: 'UPI',
    reference: '',
    remarks: '',
    proofName: '',
    proofDataUrl: '',
  });

  const [previewPayment, setPreviewPayment] = useState(null);
  const [editingPaymentId, setEditingPaymentId] = useState(null);
  const [editPayError, setEditPayError] = useState('');
  const [editPayForm, setEditPayForm] = useState({
    amount: '',
    date: getLocalDateStr(),
    method: 'UPI',
    reference: '',
    remarks: '',
    proofName: '',
    proofDataUrl: undefined,
  });

  const booking = useMemo(
    () => bookings.find((b) => b.id === bookingId) || null,
    [bookings, bookingId]
  );

  const enquiry = useMemo(
    () => enquiries.find((e) => e.id === booking?.enquiryId) || null,
    [enquiries, booking]
  );

  const progressRecord = useMemo(
    () => (booking ? getBookingProgress(booking.id) : null),
    [booking, getBookingProgress]
  );

  const stats = useMemo(
    () => computeBookingProgressStats(progressRecord),
    [progressRecord]
  );

  if (!booking || !progressRecord) {
    return (
      <div className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
        <h2 className="text-[18px] font-semibold text-[#292929]">Booking Not Found</h2>
        <p className="text-[14px] text-[#888888]">
          No booking record found for ID {bookingId}.
        </p>
        <Link
          to="/bookings"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F8F2E8] border border-[#C5A46D] text-[13px] font-semibold text-[#292929]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Booking Management
        </Link>
      </div>
    );
  }

  const additionalVerified = (progressRecord.additionalPayments || [])
    .filter((p) => p.verified)
    .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalPaid = (progressRecord.advanceAmount || 0) + additionalVerified;
  const remainingBalance = Math.max(0, (progressRecord.totalPackageAmount || 0) - totalPaid);
  const paymentStatus =
    remainingBalance === 0
      ? 'Paid in Full'
      : totalPaid > 0
      ? 'Advance / Partially Paid'
      : 'Payment Pending';

  const handleConfirmComplete = (e) => {
    e.preventDefault();
    if (!confirmStage) return;
    completeBookingStage(
      booking.id,
      confirmStage.key,
      stageRemarks,
      user?.name,
      user?.role
    );
    setConfirmStage(null);
    setStageRemarks('');
  };

  const handleConfirmRevert = (e) => {
    e.preventDefault();
    setRevertError('');
    const res = revertBookingStage(
      booking.id,
      revertStage.key,
      revertReason,
      user?.name,
      user?.role
    );
    if (!res?.success) {
      setRevertError(res?.error || 'Reason is required.');
      return;
    }
    setRevertStage(null);
    setRevertReason('');
  };

  const handleBalanceProofFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setBalanceForm((prev) => ({
        ...prev,
        proofName: file.name,
        proofDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleOpenBalanceVerify = () => {
    setBalanceError('');
    setBalanceForm({
      amount: String(remainingBalance),
      date: getLocalDateStr(),
      method: 'UPI',
      reference: '',
      remarks: 'Final balance payment received & verified',
      proofName: '',
      proofDataUrl: '',
    });
    setShowBalanceVerifyForm((prev) => !prev);
  };

  const handleConfirmBalanceVerify = (e) => {
    e.preventDefault();
    setBalanceError('');
    const res = verifyBalancePayment(booking.id, balanceForm, user?.name, user?.role);
    if (!res?.success) {
      setBalanceError(res?.error || 'Could not verify balance payment.');
      return;
    }
    setShowBalanceVerifyForm(false);
  };

  const startEditingPayment = (pay) => {
    setEditPayError('');
    setEditingPaymentId(pay.id);
    setEditPayForm({
      amount: String(pay.amount || ''),
      date: pay.date || getLocalDateStr(),
      method: pay.method || 'UPI',
      reference: pay.reference || '',
      remarks: pay.remarks || '',
      proofName: pay.proofName || '',
      proofDataUrl: pay.proofDataUrl || '',
    });
  };

  const handleEditPayProofFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEditPayForm((prev) => ({
        ...prev,
        proofName: file.name,
        proofDataUrl: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEditPayment = (e) => {
    e.preventDefault();
    setEditPayError('');
    const res = updateBookingAdditionalPayment(
      booking.id,
      editingPaymentId,
      editPayForm,
      user?.name,
      user?.role
    );
    if (!res?.success) {
      setEditPayError(res?.error || 'Could not update payment.');
      return;
    }
    setEditingPaymentId(null);
  };

  const deliveredStageMeta =
    BOOKING_TRACK_STAGES.find((s) => s.key === 'delivered') ||
    BOOKING_TRACK_STAGES[BOOKING_TRACK_STAGES.length - 1];
  const isBookingCompleted =
    booking.status === 'Completed' ||
    Boolean(progressRecord?.stages?.delivered?.completed);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Top Back Bar */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => navigate('/bookings')}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white border border-[#EAE5DC] text-[13px] font-medium text-[#292929] hover:border-[#C5A46D]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Booking Management
        </button>

        <span className="px-3 py-1 rounded-full bg-[#E5F5ED] text-[#176B42] text-[12px] font-semibold">
          {booking.status} · {stats.completedCount}/{stats.totalStages} Stages Completed
        </span>
      </div>

      {/* 1. Customer Booking Information */}
      <section className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-lg shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-gutter-md border-b border-[#EAE5DC] pb-gutter-md mb-gutter-md">
          <div>
            <span className="text-[12px] font-medium text-[#888888]">
              {booking.id} · {booking.enquiryId}
            </span>
            <h2 className="text-[20px] font-semibold text-[#292929] mt-0.5">
              {booking.customer} — {booking.title}
            </h2>
          </div>
          <div className="text-right">
            <span className="text-[12px] text-[#888888] block">Assigned RM</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[14px] text-[#292929]">
              <User className="w-4 h-4 text-[#C5A46D]" />
              {enquiry?.assignedTo || 'Ananya Verma'}
            </span>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md text-[13px]">
          <div>
            <dt className="text-[#888888]">Event Category</dt>
            <dd className="font-medium text-[#292929]">
              {enquiry?.category || 'Photography Package'}
            </dd>
          </div>
          <div>
            <dt className="text-[#888888] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" /> Event Date
            </dt>
            <dd className="font-medium text-[#292929] tabular-nums">
              {booking.date} · {booking.time}
            </dd>
          </div>
          <div>
            <dt className="text-[#888888] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#C5A46D]" /> Event Venue
            </dt>
            <dd className="font-medium text-[#292929]">{booking.venue}</dd>
          </div>
          <div>
            <dt className="text-[#888888]">Total / Advance / Remaining</dt>
            <dd className="font-semibold text-[#292929] tabular-nums">
              {formatInr(progressRecord.totalPackageAmount)} ·{' '}
              <span className="text-[#218653]">{formatInr(totalPaid)}</span> ·{' '}
              <span className="text-[#888888]">{formatInr(remainingBalance)}</span>
            </dd>
          </div>
        </dl>
      </section>

      {/* 2. Overall Progress Bar & Horizontal Stage Strip */}
      <section className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[16px] font-semibold text-[#292929]">
            Booking Fulfillment Progress
          </h3>
          <span className="text-[14px] font-semibold text-[#285DA8] tabular-nums">
            {stats.percentage}% Complete ({stats.completedCount}/{stats.totalStages} stages)
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-[#E5E7EB] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#218653] transition-all duration-300"
            style={{ width: `${stats.percentage}%` }}
          />
        </div>

        {/* Connected Circles Stepper with Green Ticks */}
        <div className="overflow-x-auto pt-2 pb-1">
          <div className="flex items-start min-w-[680px]">
            {BOOKING_TRACK_STAGES.map((stage, idx) => {
              const st = progressRecord.stages?.[stage.key];
              const isCompleted = Boolean(st?.completed);
              const isDelayed = Boolean(st?.delayed) && !isCompleted;
              const isCurrent = !isCompleted && stats.currentStageKey === stage.key;
              const isLast = idx === BOOKING_TRACK_STAGES.length - 1;

              return (
                <div key={stage.key} className="flex-1 flex flex-col items-center relative">
                  {/* Connector Line + Circle Row */}
                  <div className="w-full flex items-center">
                    {/* Left Half Line */}
                    <div
                      className={`h-[3px] flex-1 ${
                        idx === 0
                          ? 'bg-transparent'
                          : progressRecord.stages?.[BOOKING_TRACK_STAGES[idx - 1].key]?.completed
                          ? 'bg-[#218653]'
                          : 'bg-[#E5E7EB]'
                      }`}
                    />

                    {/* Circle Node */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isCompleted
                          ? 'bg-[#218653] text-white shadow-sm'
                          : isDelayed
                          ? 'bg-[#FCE4E4] border-2 border-[#C45151] text-[#C45151]'
                          : isCurrent
                          ? 'bg-[#E8F0FE] border-2 border-[#3B6FC4] text-[#285DA8] font-bold text-[12px]'
                          : 'bg-[#F8F9FA] border-2 border-[#D1D5DB] text-[#6B7280] font-semibold text-[12px]'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-4 h-4 stroke-[3]" />
                      ) : isDelayed ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        idx + 1
                      )}
                    </div>

                    {/* Right Half Line */}
                    <div
                      className={`h-[3px] flex-1 ${
                        isLast
                          ? 'bg-transparent'
                          : isCompleted
                          ? 'bg-[#218653]'
                          : 'bg-[#E5E7EB]'
                      }`}
                    />
                  </div>

                  {/* Stage Label */}
                  <span
                    className={`mt-2 text-center text-[11px] leading-tight px-1 ${
                      isCompleted
                        ? 'text-[#176B42] font-semibold'
                        : isDelayed
                        ? 'text-[#C45151] font-semibold'
                        : isCurrent
                        ? 'text-[#285DA8] font-semibold'
                        : 'text-[#6B7280] font-medium'
                    }`}
                  >
                    {stage.shortTitle}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Main Grid: 8-Stage Timeline (Left) + Payment & Audit (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* 8-Stage Vertical Step-by-Step Timeline */}
        <section className="lg:col-span-8 bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <h3 className="text-[16px] font-semibold text-[#292929]">
            Studio Delivery Timeline (Manual Verification)
          </h3>

          <ol className="flex flex-col gap-gutter-sm">
            {BOOKING_TRACK_STAGES.map((stage, idx) => {
              const st = progressRecord.stages?.[stage.key] || {};
              const isCompleted = Boolean(st.completed);
              const isDelayed = Boolean(st.delayed) && !isCompleted;
              const isCurrent = !isCompleted && stats.currentStageKey === stage.key;
              const prevStagesCompleted =
                idx === 0 ||
                BOOKING_TRACK_STAGES.slice(0, idx).every((s) =>
                  Boolean(progressRecord.stages?.[s.key]?.completed)
                );
              const canCompleteStage =
                prevStagesCompleted && (stage.key !== 'delivered' || remainingBalance === 0);

              const boxStyle = isCompleted
                ? 'bg-[#DDF3E5]/45 border-[#B7E4C7]'
                : isDelayed
                ? 'bg-[#FCE4E4]/55 border-[#F5C2C2]'
                : isCurrent
                ? 'bg-[#E8F0FE]/55 border-[#3B6FC4]'
                : 'bg-[#F8F9FA] border-[#E5E7EB]';

              return (
                <li
                  key={stage.key}
                  className={`rounded-[12px] border p-gutter-md transition-colors ${boxStyle}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mt-0.5 shrink-0">
                        {isCompleted ? (
                          <CheckCircle2 className="w-6 h-6 text-[#218653]" />
                        ) : isDelayed ? (
                          <AlertTriangle className="w-6 h-6 text-[#C45151]" />
                        ) : isCurrent ? (
                          <Clock className="w-6 h-6 text-[#285DA8]" />
                        ) : (
                          <Circle className="w-6 h-6 text-[#9CA3AF]" />
                        )}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-[15px] font-semibold text-[#292929]">
                            {idx + 1}. {stage.title}
                          </h4>
                          {isCompleted && st.synced && (
                            <span className="px-2 py-0.5 rounded-full bg-[#DDF3E5] text-[#176B42] text-[11px] font-semibold">
                              Synced from Customer Management
                            </span>
                          )}
                          {isCompleted && !st.synced && (
                            <span className="px-2 py-0.5 rounded-full bg-[#DDF3E5] text-[#176B42] text-[11px] font-semibold">
                              Verified by Manager
                            </span>
                          )}
                          {!isCompleted && st.synced && (
                            <span className="px-2 py-0.5 rounded-full bg-[#F8F2E8] border border-[#EAE5DC] text-[#786140] text-[11px] font-medium">
                              Synced from Customer Management
                            </span>
                          )}
                          {isCurrent && !isDelayed && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E8F0FE] text-[#285DA8] text-[11px] font-semibold">
                              Current Stage
                            </span>
                          )}
                          {isDelayed && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FCE4E4] text-[#C45151] text-[11px] font-semibold">
                              Delayed
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] text-[#6B7280] mt-0.5">
                          {stage.description}
                        </p>

                        {isCompleted && (
                          <div className="mt-2 text-[12px] text-[#176B42] flex flex-col gap-0.5">
                            <span>
                              Completed: <strong>{st.completedAt}</strong> · Verified by{' '}
                              <strong>{st.verifiedBy}</strong>
                            </span>
                            {st.remarks && (
                              <span className="text-[#292929]">
                                {st.synced ? 'Details:' : 'Remarks:'} &ldquo;{st.remarks}&rdquo;
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stage Actions */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {st.readOnly ? (
                        <span className="px-2.5 py-1 rounded-full bg-[#FAF7F2] border border-[#EAE5DC] text-[#786140] text-[11px] font-medium">
                          {isCompleted ? 'Auto-synced · Read-only' : 'Pending in Customer Management'}
                        </span>
                      ) : !isCompleted ? (
                        <>
                          <button
                            type="button"
                            disabled={!canCompleteStage}
                            title={
                              !prevStagesCompleted
                                ? 'Complete earlier stages first'
                                : stage.key === 'delivered' && remainingBalance > 0
                                ? 'Verify remaining balance payment before marking as Delivered'
                                : 'Mark stage as completed'
                            }
                            onClick={() => {
                              setConfirmStage(stage);
                              setStageRemarks('');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F3E5D0] border border-[#C5A46D] text-[#292929] text-[12px] font-semibold hover:bg-[#EAE0CE] disabled:bg-[#E5E7EB] disabled:border-[#E5E7EB] disabled:text-[#6B7280] disabled:cursor-not-allowed"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Mark as Completed
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              toggleBookingStageDelay(
                                booking.id,
                                stage.key,
                                !isDelayed,
                                user?.name,
                                user?.role
                              )
                            }
                            className={`px-2.5 py-1.5 rounded-full text-[11px] font-medium border ${
                              isDelayed
                                ? 'bg-white border-[#EAE5DC] text-[#292929]'
                                : 'bg-[#FCE4E4] border-[#F5C2C2] text-[#C45151]'
                            }`}
                          >
                            {isDelayed ? 'Clear Delay' : 'Flag Delay'}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setRevertStage(stage);
                            setRevertReason('');
                            setRevertError('');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#EAE5DC] text-[#6B7280] text-[11px] font-medium hover:text-[#292929]"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Correct / Revert
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Bottom Completion Action Bar */}
          <div className="pt-gutter-md border-t border-[#EAE5DC] flex flex-wrap items-center justify-between gap-3">
            {isBookingCompleted ? (
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#176B42]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E5F5ED] border border-[#B7E4C7] font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  Booking Completed
                </span>
                {progressRecord.stages?.delivered?.completedAt && (
                  <span className="text-[#6B7280]">
                    Completed on <strong>{progressRecord.stages.delivered.completedAt}</strong>
                  </span>
                )}
              </div>
            ) : (
              <>
                <span className="text-[13px] text-[#6B7280]">
                  Ready to close this booking? Mark it as completed once delivery is verified.
                </span>
                <button
                  type="button"
                  disabled={
                    remainingBalance > 0 ||
                    !BOOKING_TRACK_STAGES.slice(0, -1).every((s) =>
                      Boolean(progressRecord.stages?.[s.key]?.completed)
                    )
                  }
                  onClick={() => {
                    setConfirmStage(deliveredStageMeta);
                    setStageRemarks('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2E9D70] text-white text-[13px] font-semibold hover:opacity-90 transition-opacity disabled:bg-[#E5E7EB] disabled:text-[#6B7280] disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark as Completed
                </button>
              </>
            )}
          </div>
        </section>

        {/* Right Column: Payment Summary + Audit History */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
          {/* Payment Summary & Verification */}
          <section className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-lg shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#292929] flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#C5A46D]" />
                Payment Summary
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  remainingBalance === 0
                    ? 'bg-[#DDF3E5] text-[#176B42]'
                    : totalPaid > 0
                    ? 'bg-[#E8F1FC] text-[#1D5FBF]'
                    : 'bg-[#FFF3D8] text-[#956716]'
                }`}
              >
                {paymentStatus}
              </span>
            </div>

            <div className="rounded-lg bg-[#FAF9F6] border border-[#EAE5DC] p-3 text-[13px] flex flex-col gap-1.5">
              <div className="flex justify-between">
                <span className="text-[#888888]">Total Package Amount</span>
                <strong className="text-[#292929] tabular-nums">
                  {formatInr(progressRecord.totalPackageAmount)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#888888]">Advance Payment</span>
                <span className="text-[#218653] font-medium tabular-nums">
                  {formatInr(progressRecord.advanceAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#888888]">Additional Payments</span>
                <span className="text-[#218653] font-medium tabular-nums">
                  {formatInr(additionalVerified)}
                </span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#EAE5DC]">
                <strong className="text-[#292929]">Remaining Balance</strong>
                <strong
                  className={`tabular-nums ${
                    remainingBalance === 0 ? 'text-[#176B42]' : 'text-[#C45151]'
                  }`}
                >
                  {formatInr(remainingBalance)}
                </strong>
              </div>
            </div>

            {remainingBalance > 0 && (
              <button
                type="button"
                onClick={handleOpenBalanceVerify}
                className="w-full py-2 rounded-full bg-[#2E9D70] text-white text-[13px] font-semibold hover:opacity-90 flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                {showBalanceVerifyForm
                  ? 'Cancel Balance Verification'
                  : `Verify & Confirm Balance (${formatInr(remainingBalance)})`}
              </button>
            )}

            {showBalanceVerifyForm && remainingBalance > 0 && (
              <form
                onSubmit={handleConfirmBalanceVerify}
                className="rounded-md bg-[#E5F5ED]/60 border border-[#B7E4C7] p-3 flex flex-col gap-2"
              >
                <span className="text-[12px] font-semibold text-[#176B42]">
                  Confirm Balance Payment Received
                </span>
                {balanceError && (
                  <span className="text-[12px] text-[#C45151]">{balanceError}</span>
                )}
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="Balance Amount Received (INR) *"
                  value={balanceForm.amount}
                  onChange={(e) =>
                    setBalanceForm({ ...balanceForm, amount: e.target.value })
                  }
                  className="rounded-md border-[#B7E4C7] bg-white text-[13px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={balanceForm.method}
                    onChange={(e) =>
                      setBalanceForm({ ...balanceForm, method: e.target.value })
                    }
                    className="rounded-md border-[#B7E4C7] bg-white text-[13px]"
                  >
                    <option>UPI</option>
                    <option>Bank Transfer</option>
                    <option>Card</option>
                    <option>Cash</option>
                  </select>
                  <input
                    type="date"
                    value={balanceForm.date}
                    onChange={(e) =>
                      setBalanceForm({ ...balanceForm, date: e.target.value })
                    }
                    className="rounded-md border-[#B7E4C7] bg-white text-[13px]"
                  />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Transaction ID / Receipt Reference *"
                  value={balanceForm.reference}
                  onChange={(e) =>
                    setBalanceForm({ ...balanceForm, reference: e.target.value })
                  }
                  className="rounded-md border-[#B7E4C7] bg-white text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Verification remarks (optional)"
                  value={balanceForm.remarks}
                  onChange={(e) =>
                    setBalanceForm({ ...balanceForm, remarks: e.target.value })
                  }
                  className="rounded-md border-[#B7E4C7] bg-white text-[13px]"
                />
                <label className="inline-flex items-center gap-1.5 text-[12px] text-[#292929] cursor-pointer px-3 py-1.5 rounded-full bg-white border border-[#B7E4C7] hover:border-[#176B42]">
                  <Upload className="w-3.5 h-3.5 text-[#176B42]" />
                  <span>{balanceForm.proofName || 'Upload Balance Payment Screenshot (optional)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleBalanceProofFileChange}
                  />
                </label>
                <button
                  type="submit"
                  className="py-1.5 rounded-full bg-[#176B42] text-white text-[12px] font-semibold hover:opacity-90"
                >
                  Confirm &amp; Verify Balance Received
                </button>
              </form>
            )}

            {(progressRecord.additionalPayments || []).length > 0 && (
              <div className="flex flex-col gap-2 pt-1">
                {progressRecord.additionalPayments.map((pay) => {
                  const isEditingThis = editingPaymentId === pay.id;
                  return (
                    <div
                      key={pay.id}
                      className="p-2.5 rounded-md border border-[#EAE5DC] text-[12px] flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <strong className="text-[#292929] tabular-nums">
                            {formatInr(pay.amount)} · {pay.method}
                          </strong>
                          <span className="block text-[#888888]">
                            {pay.date} · Ref: {pay.reference}
                          </span>
                        </div>
                        {pay.verified ? (
                          <span className="px-2 py-0.5 rounded-full bg-[#DDF3E5] text-[#176B42] font-semibold">
                            Verified
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              verifyBookingAdditionalPayment(
                                booking.id,
                                pay.id,
                                user?.name,
                                user?.role,
                                user?.id || user?.email
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#218653] text-white font-semibold"
                          >
                            <ShieldCheck className="w-3 h-3" /> Verify Remaining Payment
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#EAE5DC]">
                        <button
                          type="button"
                          onClick={() => setPreviewPayment(pay)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#EAE5DC] text-[#292929] hover:border-[#C5A46D]"
                        >
                          <Eye className="w-3 h-3 text-[#C5A46D]" /> Preview
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            isEditingThis ? setEditingPaymentId(null) : startEditingPayment(pay)
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#EAE5DC] text-[#292929] hover:border-[#C5A46D]"
                        >
                          <Edit3 className="w-3 h-3 text-[#64748B]" />{' '}
                          {isEditingThis ? 'Cancel Edit' : 'Edit'}
                        </button>
                        {pay.proofDataUrl && (
                          <a
                            href={pay.proofDataUrl}
                            download={pay.proofName || `payment-${pay.id}.png`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#EAE5DC] text-[#292929] hover:border-[#C5A46D]"
                          >
                            <Download className="w-3 h-3" /> Download
                          </a>
                        )}
                      </div>

                      {isEditingThis && (
                        <form
                          onSubmit={handleSaveEditPayment}
                          className="rounded-md bg-[#FAF9F6] border border-[#EAE5DC] p-2.5 flex flex-col gap-2 mt-1"
                        >
                          {editPayError && (
                            <span className="text-[12px] text-[#C45151]">{editPayError}</span>
                          )}
                          <input
                            type="number"
                            min="1"
                            required
                            placeholder="Amount (INR) *"
                            value={editPayForm.amount}
                            onChange={(e) =>
                              setEditPayForm({ ...editPayForm, amount: e.target.value })
                            }
                            className="rounded-md border-[#EAE5DC] bg-white text-[12px]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <select
                              value={editPayForm.method}
                              onChange={(e) =>
                                setEditPayForm({ ...editPayForm, method: e.target.value })
                              }
                              className="rounded-md border-[#EAE5DC] bg-white text-[12px]"
                            >
                              <option>UPI</option>
                              <option>Bank Transfer</option>
                              <option>Card</option>
                              <option>Cash</option>
                            </select>
                            <input
                              type="date"
                              value={editPayForm.date}
                              onChange={(e) =>
                                setEditPayForm({ ...editPayForm, date: e.target.value })
                              }
                              className="rounded-md border-[#EAE5DC] bg-white text-[12px]"
                            />
                          </div>
                          <input
                            type="text"
                            required
                            placeholder="Transaction Reference *"
                            value={editPayForm.reference}
                            onChange={(e) =>
                              setEditPayForm({ ...editPayForm, reference: e.target.value })
                            }
                            className="rounded-md border-[#EAE5DC] bg-white text-[12px]"
                          />
                          <input
                            type="text"
                            placeholder="Remarks (optional)"
                            value={editPayForm.remarks}
                            onChange={(e) =>
                              setEditPayForm({ ...editPayForm, remarks: e.target.value })
                            }
                            className="rounded-md border-[#EAE5DC] bg-white text-[12px]"
                          />
                          <label className="inline-flex items-center gap-1.5 text-[11px] text-[#292929] cursor-pointer px-2.5 py-1 rounded-full bg-white border border-[#EAE5DC] hover:border-[#C5A46D]">
                            <Upload className="w-3 h-3 text-[#C5A46D]" />
                            <span>
                              {editPayForm.proofName || 'Upload / Replace Screenshot (optional)'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleEditPayProofFileChange}
                            />
                          </label>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingPaymentId(null)}
                              className="px-3 py-1 rounded-full border border-[#EAE5DC] bg-white text-[11px]"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-3 py-1 rounded-full bg-[#176B42] text-white text-[11px] font-semibold"
                            >
                              Save Changes
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Audit History */}
          <section className="bg-white rounded-[14px] border border-[#EAE5DC] p-gutter-lg shadow-sm flex flex-col gap-2">
            <h3 className="text-[15px] font-semibold text-[#292929]">Audit History</h3>
            {(progressRecord.auditHistory || []).length === 0 ? (
              <p className="text-[13px] text-[#888888]">
                No manual stage updates recorded yet.
              </p>
            ) : (
              <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                {progressRecord.auditHistory.map((aud) => (
                  <div
                    key={aud.id}
                    className="p-2.5 rounded-md bg-[#FAF9F6] border border-[#EAE5DC] text-[12px]"
                  >
                    <div className="flex justify-between font-medium text-[#292929]">
                      <span>{aud.stageTitle}</span>
                      <span className="text-[#888888]">{aud.timestamp}</span>
                    </div>
                    <span className="text-[#218653] font-medium block">{aud.action}</span>
                    <span className="text-[#888888] block">
                      {aud.actor} ({aud.role}) — {aud.remarks}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Manual Stage Completion Confirmation Dialog */}
      {confirmStage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-stage-title"
          onClick={() => setConfirmStage(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleConfirmComplete}
            className="bg-white rounded-[14px] border border-[#EAE5DC] shadow-xl w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-start justify-between gap-2">
              <h3 id="confirm-stage-title" className="text-[17px] font-semibold text-[#292929]">
                Confirm Stage Completion
              </h3>
              <button
                type="button"
                onClick={() => setConfirmStage(null)}
                className="p-1 rounded-full text-[#888888] hover:bg-[#F8F9FA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[13px] text-[#6B7280]">
              {confirmStage.key === 'delivered' ? (
                <>
                  Please confirm that the <strong>photographs and album</strong> have been
                  successfully delivered to <strong>{booking.customer}</strong>.
                </>
              ) : (
                <>
                  Confirm that <strong>{confirmStage.title}</strong> has been manually
                  verified and completed for <strong>{booking.customer}</strong>?
                </>
              )}
            </p>

            <div>
              <label className="block text-[12px] font-medium text-[#292929] mb-1">
                {confirmStage.key === 'delivered'
                  ? 'Delivery Remarks (Optional)'
                  : 'Manager Remarks (Optional)'}
              </label>
              <textarea
                rows={3}
                value={stageRemarks}
                onChange={(e) => setStageRemarks(e.target.value)}
                placeholder={
                  confirmStage.key === 'delivered'
                    ? 'Handover notes, album box confirmed, gallery link shared...'
                    : 'Optional notes for audit trail...'
                }
                className="w-full rounded-md border-[#EAE5DC] text-[13px] focus:border-[#C5A46D] focus:ring-[#C5A46D]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#EAE5DC]">
              <button
                type="button"
                onClick={() => setConfirmStage(null)}
                className="px-4 py-1.5 rounded-full border border-[#EAE5DC] text-[13px] text-[#292929]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-1.5 rounded-full bg-[#F3E5D0] border border-[#C5A46D] text-[13px] font-semibold text-[#292929] hover:bg-[#EAE0CE]"
              >
                Confirm &amp; Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Revert / Correct Stage Dialog */}
      {revertStage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setRevertStage(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleConfirmRevert}
            className="bg-white rounded-[14px] border border-[#EAE5DC] shadow-xl w-full max-w-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h3 className="text-[17px] font-semibold text-[#292929]">
              Correct / Revert Stage
            </h3>
            <p className="text-[13px] text-[#6B7280]">
              Enter a reason for reverting <strong>{revertStage.title}</strong> back to
              pending. This change will be recorded in the audit history.
            </p>
            {revertError && <span className="text-[12px] text-[#C45151]">{revertError}</span>}
            <input
              type="text"
              required
              value={revertReason}
              onChange={(e) => setRevertReason(e.target.value)}
              placeholder="Reason for correction *"
              className="w-full rounded-md border-[#EAE5DC] text-[13px]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevertStage(null)}
                className="px-4 py-1.5 rounded-full border border-[#EAE5DC] text-[13px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-full bg-[#C45151] text-white text-[13px] font-semibold"
              >
                Confirm Revert
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payment Details Preview Modal */}
      {previewPayment && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewPayment(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[14px] border border-[#EAE5DC] shadow-2xl max-w-lg w-full overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-[#EAE5DC] bg-[#FAF9F6]">
              <div>
                <span className="text-[11px] font-semibold text-[#C5A46D] uppercase tracking-wider">
                  {previewPayment.id}
                </span>
                <h3 className="text-[16px] font-semibold text-[#292929]">
                  Payment Preview
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPayment(null)}
                aria-label="Close payment preview"
                className="p-1.5 rounded-full text-[#888888] hover:bg-[#EAE5DC]/40"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-gutter-lg flex flex-col gap-3 text-[13px]">
              <dl className="grid grid-cols-2 gap-3 rounded-lg bg-[#FAF9F6] border border-[#EAE5DC] p-3">
                <div>
                  <dt className="text-[11px] text-[#888888]">Amount</dt>
                  <dd className="font-semibold text-[#292929] tabular-nums">
                    {formatInr(previewPayment.amount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#888888]">Status</dt>
                  <dd className="font-semibold text-[#176B42]">
                    {previewPayment.verified ? 'Verified' : 'Pending Verification'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#888888]">Method</dt>
                  <dd className="text-[#292929]">{previewPayment.method}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#888888]">Date</dt>
                  <dd className="text-[#292929] tabular-nums">{previewPayment.date}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-[11px] text-[#888888]">Transaction Reference</dt>
                  <dd className="text-[#292929] font-medium">{previewPayment.reference}</dd>
                </div>
                {previewPayment.remarks && (
                  <div className="col-span-2">
                    <dt className="text-[11px] text-[#888888]">Remarks</dt>
                    <dd className="text-[#292929]">{previewPayment.remarks}</dd>
                  </div>
                )}
                {previewPayment.verifiedBy && (
                  <div className="col-span-2">
                    <dt className="text-[11px] text-[#888888]">Verified By</dt>
                    <dd className="text-[#292929]">
                      {previewPayment.verifiedBy}
                      {previewPayment.verifiedAt ? ` · ${previewPayment.verifiedAt}` : ''}
                    </dd>
                  </div>
                )}
              </dl>

              {previewPayment.proofDataUrl ? (
                <div className="rounded-lg border border-[#EAE5DC] p-2 bg-[#FAF9F6] flex flex-col gap-2">
                  <img
                    src={previewPayment.proofDataUrl}
                    alt="Payment proof"
                    className="w-full max-h-[300px] object-contain rounded"
                  />
                  <div className="flex justify-end">
                    <a
                      href={previewPayment.proofDataUrl}
                      download={previewPayment.proofName || `payment-${previewPayment.id}.png`}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#EAE5DC] text-[12px] text-[#292929]"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Screenshot
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-[12px] text-[#888888]">No payment screenshot uploaded.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Remaining Payment Proof Lightbox */}
      {previewProofUrl && (
        <div
          className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewProofUrl('')}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-white rounded-lg p-3"
          >
            <button
              type="button"
              onClick={() => setPreviewProofUrl('')}
              aria-label="Close enlarged preview"
              className="absolute top-3 right-3 p-1.5 rounded-full bg-[#252525] text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={previewProofUrl}
              alt="Remaining payment proof"
              className="w-full max-h-[82vh] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
