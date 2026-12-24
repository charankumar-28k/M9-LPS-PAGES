import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, CheckSquare, ClipboardList, CreditCard, Eye, Image,
  IndianRupee, MapPin, Phone, TrendingUp, UserCheck,
} from 'lucide-react';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import { supabase } from '../../lib/supabaseClient.js';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient.js';
import { REALTIME_TABLES } from '../../../../../shared/realtime/realtimeConfig.js';
import { useRealtimeSubscription } from '../../../../../shared/realtime/useRealtimeSubscription.js';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

const STAGES = ['Assigned', 'In Progress', 'Completed'];

export default function RmDashboardPage() {
  const [assignedOrders, setAssignedOrders] = useState([]);
  const [rmList, setRmList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [q, setQ] = useState('');
  const [rmFilter, setRmFilter] = useState('All');
  const [stageFilter, setStageFilter] = useState('All');
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [previewAttachment, setPreviewAttachment] = useState(null);

  const loadAssignments = useCallback(async () => {
    try {
      setLoadError('');
      let assignRes;
      let taskRes;
      let rmRes;
      try {
        [assignRes, taskRes, rmRes] = await Promise.all([
          apiFetch('/api/admin/rm-assignments'),
          apiFetch('/api/admin/rm-tasks').catch(() => ({ tasks: [] })),
          apiFetch('/api/admin/rms').catch(() => ({ rms: [] })),
        ]);
      } catch (apiErr) {
        const isOffline =
          apiErr?.status === 503 ||
          /backend service is unavailable|failed to fetch|networkerror/i.test(apiErr?.message || '');
        if (!isOffline || !supabase) throw apiErr;

        const [{ data: rows }, { data: tasks }, { data: roleRows }] = await Promise.all([
          supabase
            .from('rm_assignments')
            .select(`
              id, enquiry_id, rm_user_id, assigned_by, region, admin_note, is_active, assigned_at,
              event_enquiries!inner(id, enquiry_number, customer_name, email, phone, city, event_type, event_date, venue_name, guest_count, package_type, budget_tier, budget_amount, special_requirements, source, status, created_at)
            `)
            .eq('is_active', true)
            .order('assigned_at', { ascending: false }),
          supabase.from('rm_tasks').select('id, enquiry_id, title, is_completed').order('created_at', { ascending: false }),
          supabase.from('user_roles').select('user_id').eq('role', 'rm').eq('is_active', true),
        ]);

        const rmIds = [...new Set([...(rows || []).map((r) => r.rm_user_id), ...(roleRows || []).map((r) => r.user_id)].filter(Boolean))];
        const enqIds = [...new Set((rows || []).map((r) => r.enquiry_id).filter(Boolean))];

        const [{ data: profs }, { data: qtns }, { data: bkgs }, { data: pays }] = await Promise.all([
          rmIds.length ? supabase.from('profiles').select('id, full_name, email, employee_id, region').in('id', rmIds) : Promise.resolve({ data: [] }),
          enqIds.length ? supabase.from('quotations').select('id, enquiry_id, title, total_amount, status').in('enquiry_id', enqIds).order('created_at', { ascending: false }) : Promise.resolve({ data: [] }),
          enqIds.length ? supabase.from('event_bookings').select('id, booking_number, enquiry_id, total_package_amount, advance_amount, verification_status, status, booking_progress(stage_key, stage_label, stage_order, completed)').in('enquiry_id', enqIds) : Promise.resolve({ data: [] }),
          enqIds.length ? supabase.from('payment_transactions').select('id, enquiry_id, proof_media_id, transaction_ref, amount, method, payment_type, payment_purpose, payment_date, status, verification_status, metadata, created_at').in('enquiry_id', enqIds).order('created_at', { ascending: false }) : Promise.resolve({ data: [] }),
        ]);

        const profMap = Object.fromEntries((profs || []).map((p) => [p.id, p]));
        const qtnMap = new Map();
        for (const q of qtns || []) if (!qtnMap.has(q.enquiry_id)) qtnMap.set(q.enquiry_id, q);
        const bkgMap = new Map((bkgs || []).map((b) => [b.enquiry_id, b]));
        const payMap = new Map();
        for (const p of pays || []) {
          const arr = payMap.get(p.enquiry_id) || [];
          arr.push(p);
          payMap.set(p.enquiry_id, arr);
        }
        const proofMediaIds = [...new Set((pays || []).map((p) => p.proof_media_id).filter(Boolean))];
        const proofSignedMap = new Map();
        if (proofMediaIds.length > 0) {
          const { data: mediaRows } = await supabase
            .from('media_assets')
            .select('id, bucket_name, storage_path, file_name')
            .in('id', proofMediaIds);
          await Promise.all(
            (mediaRows || []).map(async (m) => {
              const { data: signed } = await supabase.storage.from(m.bucket_name).createSignedUrl(m.storage_path, 120);
              if (signed?.signedUrl) {
                proofSignedMap.set(m.id, { url: signed.signedUrl, fileName: m.file_name });
              }
            })
          );
        }

        assignRes = {
          assignments: (rows || []).map((r) => {
            const enq = r.event_enquiries || {};
            const rm = profMap[r.rm_user_id] || null;
            const quote = qtnMap.get(r.enquiry_id) || null;
            const booking = bkgMap.get(r.enquiry_id) || null;
            const txns = payMap.get(r.enquiry_id) || [];
            const totalNum = Number(booking?.total_package_amount) || Number(quote?.total_amount) || Number(txns[0]?.metadata?.totalPackageAmount) || Number(enq.budget_amount) || 0;
            const verifiedTxns = txns.filter((t) => t.verification_status === 'Verified' || t.status === 'Captured');
            const advanceTxns = verifiedTxns.filter((t) => t.payment_type !== 'final' && t.payment_purpose !== 'booking_balance');
            const balanceTxns = txns.filter((t) => t.payment_type === 'final' || t.payment_type === 'partial' || t.payment_purpose === 'booking_balance');
            const verifiedBalanceTxns = balanceTxns.filter((t) => t.verification_status === 'Verified' || t.status === 'Captured');
            const advNum = advanceTxns.reduce((s, t) => s + Number(t.amount || 0), 0) || Number(booking?.advance_amount || 0);
            const balancePaidNum = verifiedBalanceTxns.reduce((s, t) => s + Number(t.amount || 0), 0);
            const totalPaidNum = verifiedTxns.reduce((s, t) => s + Number(t.amount || 0), 0) || advNum;
            const balNum = totalNum > 0 ? Math.max(totalNum - totalPaidNum, 0) : 0;
            const latestTxn = verifiedTxns[0] || txns[0] || null;
            const progressRows = Array.isArray(booking?.booking_progress) ? [...booking.booking_progress].sort((a, b) => a.stage_order - b.stage_order) : [];
            const allStagesDone = booking?.status === 'Completed' || (progressRows.length > 0 && progressRows.every((s) => Boolean(s.completed)));
            const balancePayments = balanceTxns.map((t) => {
              const media = t.proof_media_id ? proofSignedMap.get(t.proof_media_id) : null;
              return {
                id: t.id,
                amount: `₹${Number(t.amount || 0).toLocaleString('en-IN')}`,
                method: t.method || 'UPI',
                transactionRef: t.transaction_ref || '—',
                paymentDate: t.payment_date || (t.created_at ? t.created_at.slice(0, 10) : '—'),
                status: t.verification_status || t.status || 'Pending',
                proofName: media?.fileName || t.metadata?.proofName || 'balance-proof.png',
                proofSignedUrl: media?.url || t.metadata?.proofDataUrl || '',
              };
            });
            return {
              id: r.id,
              enquiryId: r.enquiry_id,
              orderId: enq.enquiry_number || r.enquiry_id,
              customerName: enq.customer_name || 'Customer',
              email: enq.email || '',
              phone: enq.phone || '',
              city: enq.city || '',
              guests: enq.guest_count ?? null,
              source: enq.source || 'Website',
              eventType: enq.event_type || 'Event',
              eventDate: enq.event_date || '',
              venue: enq.venue_name || '',
              packageType: quote?.title || enq.package_type || '',
              budget: totalNum > 0 ? `₹${totalNum.toLocaleString('en-IN')}` : enq.budget_tier || 'Pending',
              notes: enq.special_requirements || '',
              enquiryStatus: enq.status || 'New',
              isCompleted: allStagesDone,
              bookingProgress: progressRows.map((p) => ({ id: p.stage_key, label: p.stage_label, done: Boolean(p.completed) })),
              balancePayments,
              payment: {
                totalAmount: totalNum > 0 ? `₹${totalNum.toLocaleString('en-IN')}` : enq.budget_tier || 'Pending',
                advancePaid: `₹${advNum.toLocaleString('en-IN')}`,
                totalPaid: `₹${(allStagesDone && totalNum > 0 ? totalNum : totalPaidNum).toLocaleString('en-IN')}`,
                balanceReceived: balNum === 0 && totalPaidNum > 0,
                balanceReceivedAmount: balancePaidNum > 0 ? `₹${balancePaidNum.toLocaleString('en-IN')}` : '₹0',
                balanceDue: allStagesDone ? '₹0' : totalNum > 0 ? `₹${balNum.toLocaleString('en-IN')}` : enq.budget_tier || 'Pending',
                method: latestTxn?.method || 'Manual / Studio',
                transactionId: latestTxn?.transaction_ref || 'Pending',
                paymentStatus: latestTxn?.verification_status || booking?.verification_status || 'Pending',
              },
              screenshots: txns
                .filter((t) => t.proof_media_id || t.metadata?.proofDataUrl || t.metadata?.proofName)
                .map((t) => {
                  const media = t.proof_media_id ? proofSignedMap.get(t.proof_media_id) : null;
                  return {
                    id: t.id,
                    title: media?.fileName || t.metadata?.proofName || `Payment Proof (${t.transaction_ref})`,
                    type: `${(t.payment_type || 'advance').toUpperCase()} · ${t.verification_status || t.status}`,
                    uploadedAt: t.payment_date || (t.created_at ? t.created_at.slice(0, 10) : ''),
                    dataUrl: media?.url || t.metadata?.proofDataUrl || '',
                  };
                }),
              assignedRm: {
                id: r.rm_user_id,
                name: rm?.full_name || rm?.email || 'Assigned RM',
                email: rm?.email || '',
                region: r.region || rm?.region || 'General',
              },
            };
          }),
        };
        taskRes = { tasks: tasks || [] };
        rmRes = { rms: profs || [] };
      }

      const tasksByEnquiry = new Map();
      for (const t of taskRes?.tasks || []) {
        if (!t.enquiry_id) continue;
        const arr = tasksByEnquiry.get(t.enquiry_id) || [];
        arr.push({ id: t.id, label: t.title, done: Boolean(t.is_completed) });
        tasksByEnquiry.set(t.enquiry_id, arr);
      }

      const mapped = (assignRes?.assignments || []).map((a) => {
        const bookingChecklist = Array.isArray(a.bookingProgress) && a.bookingProgress.length > 0
          ? a.bookingProgress
          : [];
        const checklist = tasksByEnquiry.get(a.enquiryId) || [];
        const hasActivity =
          ['Contacted', 'Follow-up Required', 'Quotation Sent', 'Negotiation', 'Confirmed'].includes(a.enquiryStatus) ||
          bookingChecklist.some((c) => c.done) ||
          (a.screenshots && a.screenshots.length > 0) ||
          (a.payment?.paymentStatus && a.payment.paymentStatus !== 'Pending');
        const stage = a.isCompleted
          ? 'Completed'
          : hasActivity
            ? 'In Progress'
            : 'Assigned';
        return {
          ...a,
          checklist,
          stage,
          payment: a.payment || {
            totalAmount: a.budget,
            advancePaid: '₹0',
            balanceDue: a.budget,
            method: 'Manual / Studio',
            transactionId: 'Pending',
            paymentStatus: 'Pending',
          },
          enquiryDetails: {
            source: a.source || 'Website',
            enquiryDate: a.eventDate || '',
            packageType: a.packageType || 'Custom Package',
            specialRequests: a.notes || '',
          },
          screenshots: Array.isArray(a.screenshots) ? a.screenshots : [],
        };
      });

      setAssignedOrders(mapped);
      setRmList((rmRes?.rms || []).map((r) => ({ id: r.id, name: r.full_name || r.email })));
    } catch (err) {
      setLoadError(err?.message || 'Failed to load assigned RM tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'admin-rm-assignments-page',
    scope: 'admin',
    subscriptions: [
      { table: REALTIME_TABLES.RM_ASSIGNMENTS },
      { table: REALTIME_TABLES.EVENT_ENQUIRIES },
      { table: REALTIME_TABLES.QUOTATIONS },
      { table: REALTIME_TABLES.PAYMENT_TRANSACTIONS },
      { table: REALTIME_TABLES.EVENT_BOOKINGS },
      { table: REALTIME_TABLES.BOOKING_PROGRESS },
    ],
    onInvalidate: loadAssignments,
  });

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return assignedOrders.filter((o) => {
      const matchesQuery =
        !query ||
        o.customerName.toLowerCase().includes(query) ||
        o.orderId.toLowerCase().includes(query) ||
        o.eventType.toLowerCase().includes(query) ||
        o.assignedRm.name.toLowerCase().includes(query);
      const matchesRm = rmFilter === 'All' || o.assignedRm.name === rmFilter;
      const matchesStage = stageFilter === 'All' || o.stage === stageFilter;
      return matchesQuery && matchesRm && matchesStage;
    });
  }, [assignedOrders, q, rmFilter, stageFilter]);

  const activeOrder = useMemo(
    () => assignedOrders.find((o) => o.id === activeOrderId) || null,
    [assignedOrders, activeOrderId]
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Assigned RM Task</h1>
          <p className="mt-1 text-muted">Track customers assigned to Relationship Managers, checklists, payments, and event details.</p>
        </div>
        <Link to="/orders" className="btn">
          <ClipboardList size={15} />
          Back to Orders
        </Link>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <div className="card p-5">
          <p className="text-xs text-muted">Total Assigned</p>
          <p className="mt-1 text-2xl font-semibold">{assignedOrders.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">Assigned Stage</p>
          <p className="mt-1 text-2xl font-semibold">{assignedOrders.filter((o) => o.stage === 'Assigned').length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">In Progress</p>
          <p className="mt-1 text-2xl font-semibold">{assignedOrders.filter((o) => o.stage === 'In Progress').length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">Completed</p>
          <p className="mt-1 text-2xl font-semibold">{assignedOrders.filter((o) => o.stage === 'Completed').length}</p>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBar
          className="min-w-[220px] flex-1"
          value={q}
          onChange={setQ}
          placeholder="Search customer, order ID, event or RM…"
        />
        <FilterDropdown
          value={rmFilter === 'All' ? 'All RMs' : rmFilter}
          options={['All', ...rmList.map((r) => r.name)]}
          onChange={setRmFilter}
        />
        <FilterDropdown
          value={stageFilter === 'All' ? 'All stages' : stageFilter}
          options={['All', ...STAGES]}
          onChange={setStageFilter}
        />
      </div>

      {loadError && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {loadError}
        </div>
      )}

      {loading ? (
        <div className="card p-10 text-center text-muted">Loading assigned RM tasks...</div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">
          No customers assigned to an RM yet. Go to <Link to="/orders" className="font-medium text-ink underline">Orders</Link> to assign a customer.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((order) => {
            const doneCount = order.checklist.filter((c) => c.done).length;
            const pct = order.checklist.length > 0 ? Math.round((doneCount / order.checklist.length) * 100) : 0;
            const stageIdx = STAGES.indexOf(order.stage);
            const isCompleted = order.stage === 'Completed';

            return (
              <div
                key={order.id}
                className={`card flex flex-col justify-between p-5 ${
                  isCompleted ? '!bg-[#EEF8F2] !border-[#B7E4C7] hover:!border-[#218653]' : ''
                }`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-muted">{order.orderId}</span>
                      <h3 className="text-base font-semibold text-ink">{order.customerName}</h3>
                    </div>
                    <StatusBadge status={order.stage} />
                  </div>

                  <div className="space-y-1.5 text-xs text-muted">
                    <p className="flex items-center gap-2">
                      <UserCheck size={13} className="flex-none text-gold" />
                      <span className="font-medium text-ink">RM: {order.assignedRm.name}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone size={13} className="flex-none" />
                      <span>{order.phone} · {order.email}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin size={13} className="flex-none" />
                      <span>{order.city}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar size={13} className="flex-none" />
                      <span>{order.eventType} · {order.eventDate}</span>
                    </p>
                    <p className="flex items-center gap-2 font-medium text-ink">
                      <IndianRupee size={13} className="flex-none text-muted" />
                      <span>
                        Budget: {order.budget} · Total Paid:{' '}
                        {order.payment.totalPaid ||
                          (order.stage === 'Completed' && order.payment.totalAmount
                            ? order.payment.totalAmount
                            : order.payment.advancePaid)}{' '}
                        · Balance: {order.stage === 'Completed' ? '₹0' : order.payment.balanceDue || '₹0'}
                      </span>
                    </p>
                  </div>

                  {/* Progress displayed inside the box */}
                  <div className="mt-4 rounded-xl bg-beige p-3">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">Progress</span>
                      <span className="font-semibold text-ink">{order.stage}</span>
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[11px]">
                      {STAGES.map((st, idx) => (
                        <span
                          key={st}
                          className={`rounded-full px-2 py-0.5 font-medium ${
                            idx <= stageIdx ? 'bg-activeNav text-ink' : 'text-muted'
                          }`}
                        >
                          {st}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-cardBorder/60 pt-3">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm w-full justify-center"
                    onClick={() => setActiveOrderId(order.id)}
                  >
                    <TrendingUp size={14} />
                    Show Progress
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Show Progress Full Details Modal */}
      <Modal
        open={Boolean(activeOrder)}
        title={activeOrder ? `${activeOrder.customerName} (${activeOrder.orderId}) — Progress & Details` : 'Progress Details'}
        onClose={() => setActiveOrderId(null)}
        maxWidth="max-w-3xl"
        footer={<button className="btn btn-primary" onClick={() => setActiveOrderId(null)}>Close</button>}
      >
        {activeOrder && (
          <div className="space-y-5 text-sm">
            {/* Progress Stage (Read-only, updated by RM) */}
            <div className="rounded-xl border border-cardBorder bg-beige/60 p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-ink">Current Progress Stage</span>
                <StatusBadge status={activeOrder.stage} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {STAGES.map((stage) => (
                  <div
                    key={stage}
                    className={`rounded-xl border px-3 py-2 text-center text-xs font-medium ${
                      activeOrder.stage === stage
                        ? 'border-gold bg-gold text-white'
                        : 'border-cardBorder bg-white text-muted'
                    }`}
                  >
                    {stage}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {/* Payment Details */}
              <div className="rounded-xl border border-cardBorder p-4">
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                  <CreditCard size={16} className="text-gold" />
                  Payment Details
                </h4>
                <div className="space-y-2 text-xs">
                  {[
                    ['Total Amount', activeOrder.payment.totalAmount],
                    ['Advance Paid', activeOrder.payment.advancePaid],
                    ['Balance Due', activeOrder.payment.balanceDue],
                    ['Balance Paid', activeOrder.payment.balanceReceivedAmount || '₹0'],
                    ['Method', activeOrder.payment.method],
                    ['Transaction ID', activeOrder.payment.transactionId],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between border-b border-cardBorder/60 py-1.5 last:border-0">
                      <span className="text-muted">{label}</span>
                      <span className="font-medium text-ink">{val}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-muted">Payment Status</span>
                    <StatusBadge status={activeOrder.payment.paymentStatus} />
                  </div>
                </div>
              </div>

              {/* Enquiry & Event Details */}
              <div className="rounded-xl border border-cardBorder p-4">
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                  <Calendar size={16} className="text-gold" />
                  Customer &amp; Event Details
                </h4>
                <div className="space-y-2 text-xs">
                  {[
                    ['Customer', activeOrder.customerName],
                    ['Phone', activeOrder.phone || '—'],
                    ['Email', activeOrder.email || '—'],
                    ['City', activeOrder.city || '—'],
                    ['Event Type', activeOrder.eventType],
                    ['Event Date', activeOrder.eventDate || '—'],
                    ['Venue', activeOrder.venue || '—'],
                    ['Package', activeOrder.enquiryDetails.packageType],
                    ['Assigned RM', activeOrder.assignedRm.name],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between border-b border-cardBorder/60 py-1.5 last:border-0">
                      <span className="text-muted">{label}</span>
                      <span className="font-medium text-ink">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Screenshots / Attachments */}
            <div className="rounded-xl border border-cardBorder p-4">
              <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                <Image size={16} className="text-gold" />
                Payment Proof &amp; Attachments
              </h4>
              {activeOrder.screenshots.length === 0 ? (
                <p className="text-xs text-muted">No payment proof uploaded yet.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {activeOrder.screenshots.map((ss) => (
                    <div key={ss.id} className="flex flex-col gap-2 rounded-xl border border-cardBorder bg-beige/50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-activeNav text-ink">
                            <Image size={18} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-ink">{ss.title}</p>
                            <p className="text-[11px] text-muted">{ss.type} · {ss.uploadedAt}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewAttachment(ss)}
                          className="btn btn-sm flex-none"
                        >
                          <Eye size={13} />
                          View
                        </button>
                      </div>
                      {ss.dataUrl && (
                        <img
                          src={ss.dataUrl}
                          alt={ss.title}
                          className="max-h-40 w-full rounded-lg border border-cardBorder bg-white object-contain"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-3 rounded-xl bg-beige p-3 text-xs text-muted">
                <span className="font-medium text-ink">Customer Notes: </span>
                {activeOrder.enquiryDetails.specialRequests || activeOrder.notes}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(previewAttachment)}
        title={previewAttachment?.title || 'Payment Proof Details'}
        onClose={() => setPreviewAttachment(null)}
        maxWidth="max-w-3xl"
        footer={<button className="btn btn-primary" onClick={() => setPreviewAttachment(null)}>Close</button>}
      >
        {previewAttachment && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-beige p-3">
              <span className="font-semibold text-ink">{previewAttachment.type}</span>
              <span className="text-muted">Uploaded: {previewAttachment.uploadedAt || '—'}</span>
            </div>
            {previewAttachment.dataUrl ? (
              <img
                src={previewAttachment.dataUrl}
                alt={previewAttachment.title}
                className="max-h-[70vh] w-full rounded-xl border border-cardBorder bg-white object-contain"
              />
            ) : (
              <p className="text-center text-muted py-6">No image preview available.</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
