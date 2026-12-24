import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, CheckCircle2, CheckSquare, CreditCard, Download,
  Eye, FileText, IndianRupee, MapPin, MessageSquare, Star, UserCheck,
} from 'lucide-react';
import { DEFAULT_CHECKLIST } from '../../data/orders.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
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

export default function BookingsPage() {
  const [confirmedBookings, setConfirmedBookings] = useState([]);
  const [rmList, setRmList] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [rmFilter, setRmFilter] = useState('All');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [ebillBusy, setEbillBusy] = useState('');

  const handleAdminEBill = useCallback(async (booking, inline = false) => {
    if (!booking?.id) return;
    setEbillBusy(inline ? 'view' : 'download');
    try {
      const token = supabase ? (await supabase.auth.getSession())?.data?.session?.access_token : null;
      const res = await fetch(`/api/admin/event-bookings/${booking.id}/ebill${inline ? '?inline=1' : ''}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Unable to load Invoice PDF.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (inline) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        const link = document.createElement('a');
        link.href = url;
        link.download = `INVOICE-${booking.orderId || booking.id}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
      }
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch {
      // ignore
    } finally {
      setEbillBusy('');
    }
  }, []);

  const loadBookings = useCallback(() => {
    Promise.all([
      apiFetch('/api/admin/event-bookings').catch(async () => {
        if (!supabase) return { bookings: [] };
        const { data } = await supabase
          .from('event_bookings')
          .select('*, booking_progress(*), payment_transactions(*)')
          .order('created_at', { ascending: false });
        return { bookings: data || [] };
      }),
      apiFetch('/api/admin/rms').catch(async () => {
        if (!supabase) return { rms: [] };
        const { data } = await supabase.from('profiles').select('id, full_name, email, employee_id, region');
        return { rms: data || [] };
      }),
    ]).then(([bkgRes, rmRes]) => {
      const rmMap = new Map((rmRes?.rms || []).map((r) => [r.id, r]));
      setRmList(rmRes?.rms || []);
      const mapped = (bkgRes?.bookings || []).map((b) => {
        const rm = rmMap.get(b.assigned_rm_id);
        const progress = Array.isArray(b.booking_progress) ? b.booking_progress : [];
        const completedStages = progress.filter((p) => p.completed).length;
        const stage =
          b.status === 'Completed'
            ? 'Completed'
            : completedStages > 1 || b.status === 'In Progress'
              ? 'In Progress'
              : 'Assigned';
        const total = Number(b.total_package_amount || 0);
        const txns = Array.isArray(b.payment_transactions)
          ? [...b.payment_transactions].sort((a, c) => String(c.created_at || '').localeCompare(String(a.created_at || '')))
          : [];
        const verifiedTxns = txns.filter((t) => t.verification_status === 'Verified' || t.status === 'Captured');
        const latestAdv = verifiedTxns.find((t) => t.payment_type !== 'final' && t.payment_type !== 'partial');
        const latestBal = verifiedTxns.find((t) => t.payment_type === 'final' || t.payment_type === 'partial');
        const rawAdv = latestAdv ? Number(latestAdv.amount || 0) : Number(b.advance_amount || 0);
        const adv = total > 0 ? Math.min(total, rawAdv) : rawAdv;
        const balPaid = latestBal ? Number(latestBal.amount || 0) : 0;
        const totalPaid = total > 0 ? Math.min(total, adv + balPaid) : adv + balPaid;
        const bal = b.status === 'Completed' ? 0 : Math.max(total - totalPaid, 0);
        const effectivePaid = b.status === 'Completed' && total > 0 ? total : totalPaid;
        const advPaid = b.verification_status === 'Payment Verified' || b.verification_status === 'Confirmed Booking' || adv > 0;
        const latestVerified = verifiedTxns[0] || txns[0] || null;
        return {
          id: b.id,
          orderId: b.booking_number || b.id,
          customerName: b.title || b.event_type || 'Event Booking',
          email: '',
          phone: '',
          eventType: b.event_type || 'Event Booking',
          eventDate: b.event_date || '',
          city: b.venue_name || '',
          budget: `₹${total.toLocaleString('en-IN')}`,
          assignedRm: { name: rm?.full_name || rm?.email || 'Assigned RM' },
          checklist: progress.length > 0
            ? progress.sort((x, y) => x.stage_order - y.stage_order).map((p) => ({ id: p.stage_key, label: p.stage_label, done: Boolean(p.completed) }))
            : DEFAULT_CHECKLIST,
          stage,
          customerRating: Number(b.customer_rating || 0),
          customerReview: b.customer_review || '',
          reviewedAt: b.reviewed_at || null,
          payment: {
            totalAmount: `₹${total.toLocaleString('en-IN')}`,
            advancePaid: advPaid ? `₹${adv.toLocaleString('en-IN')}` : '₹0',
            balanceDue: `₹${bal.toLocaleString('en-IN')}`,
            balanceReceivedAmount: advPaid || effectivePaid > 0 ? `₹${effectivePaid.toLocaleString('en-IN')}` : '₹0',
            balanceReceived: bal === 0 && total > 0,
            method: latestVerified?.method || 'Manual / Studio',
            transactionId: latestVerified?.transaction_ref || 'Pending',
            paymentStatus: latestVerified?.verification_status || b.verification_status || 'Pending',
          },
        };
      });
      setConfirmedBookings(mapped);
      setSelectedBooking((prev) => (prev ? mapped.find((m) => m.id === prev.id) || prev : null));
    });
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'admin-bookings-page',
    scope: 'admin',
    subscriptions: [
      { table: REALTIME_TABLES.EVENT_BOOKINGS },
      { table: REALTIME_TABLES.BOOKING_PROGRESS },
      { table: REALTIME_TABLES.PAYMENT_TRANSACTIONS },
    ],
    onInvalidate: loadBookings,
  });

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return confirmedBookings.filter((b) => {
      const matchesQuery =
        !query ||
        b.customerName.toLowerCase().includes(query) ||
        b.orderId.toLowerCase().includes(query) ||
        b.eventType.toLowerCase().includes(query) ||
        b.assignedRm.name.toLowerCase().includes(query) ||
        b.city.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || b.stage === statusFilter;
      const matchesRm = rmFilter === 'All' || b.assignedRm.name === rmFilter;
      return matchesQuery && matchesStatus && matchesRm;
    });
  }, [confirmedBookings, q, statusFilter, rmFilter]);

  const exportBookings = () => {
    const cols = ['Booking ID', 'Customer', 'Service / Event', 'Date', 'Assigned RM', 'Checklist', 'Total Budget', 'Advance Paid', 'Balance Received', 'Status'];
    const rows = filtered.map((b) => {
      const doneCount = b.checklist.filter((c) => c.done).length;
      return {
        'Booking ID': b.orderId,
        Customer: b.customerName,
        'Service / Event': b.eventType,
        Date: b.eventDate,
        'Assigned RM': b.assignedRm.name,
        Checklist: `${doneCount}/${b.checklist.length}`,
        'Total Budget': b.payment.totalAmount,
        'Advance Paid': b.payment.advancePaid,
        'Balance Received': b.payment.balanceReceived ? (b.payment.balanceReceivedAmount || 'Received') : 'Pending',
        Status: b.stage,
      };
    });
    downloadCsv('confirmed-bookings', toCsv(cols, rows));
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Bookings Management</h1>
          <p className="mt-1 text-muted">Confirmed service bookings synced with RM Dashboard checklists, balance payments, and completion status.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/rm-dashboard" className="btn">
            <UserCheck size={15} />
            Assigned RM Task
          </Link>
          <button type="button" className="btn btn-primary" onClick={exportBookings}>
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <div className="card p-5">
          <p className="text-xs text-muted">Confirmed Bookings</p>
          <p className="mt-1 text-2xl font-semibold">{confirmedBookings.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">In Progress</p>
          <p className="mt-1 text-2xl font-semibold">{confirmedBookings.filter((b) => b.stage === 'In Progress').length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">Completed</p>
          <p className="mt-1 text-2xl font-semibold text-success">{confirmedBookings.filter((b) => b.stage === 'Completed').length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">Balance Received</p>
          <p className="mt-1 text-2xl font-semibold">{confirmedBookings.filter((b) => b.payment.balanceReceived).length}</p>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBar
          className="min-w-[220px] flex-1"
          value={q}
          onChange={setQ}
          placeholder="Search customer, booking ID, service, city or RM…"
        />
        <FilterDropdown
          value={statusFilter === 'All' ? 'All statuses' : statusFilter}
          options={['All', ...STAGES]}
          onChange={setStatusFilter}
        />
        <FilterDropdown
          value={rmFilter === 'All' ? 'All RMs' : rmFilter}
          options={['All', ...rmList.map((r) => r.name)]}
          onChange={setRmFilter}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">
          No confirmed bookings yet. Assign a service order to an RM in <Link to="/orders" className="font-medium text-ink underline">Orders</Link> to see it here.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((booking) => {
            const doneCount = booking.checklist.filter((c) => c.done).length;
            const pct = Math.round((doneCount / booking.checklist.length) * 100);
            const isCompleted = booking.stage === 'Completed';

            return (
              <div
                key={booking.id}
                className={`card flex flex-col justify-between p-5 ${
                  isCompleted ? '!bg-[#EEF8F2] !border-[#B7E4C7] hover:!border-[#218653]' : ''
                }`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-muted">{booking.orderId}</span>
                      <h3 className="text-base font-semibold text-ink">{booking.customerName}</h3>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-semibold text-success">
                          <CheckCircle2 size={12} />
                          Completed
                        </span>
                      ) : (
                        <StatusBadge status={booking.stage} />
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-muted">
                    <p className="flex items-center gap-2">
                      <UserCheck size={13} className="flex-none text-gold" />
                      <span className="font-medium text-ink">RM: {booking.assignedRm.name}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar size={13} className="flex-none" />
                      <span>{booking.eventType} · {booking.eventDate}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin size={13} className="flex-none" />
                      <span>{[booking.venue, booking.city].filter(Boolean).join(', ') || '—'}</span>
                    </p>
                  </div>

                  {/* Checklist Progress from RM Dashboard */}
                  <div className={`mt-3 rounded-xl p-3 ${isCompleted ? 'bg-white/80' : 'bg-beige'}`}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">RM Checklist</span>
                      <span className="text-muted">{doneCount}/{booking.checklist.length} ({pct}%)</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-cardBorder">
                      <div
                        className={`h-full rounded-full transition-all ${isCompleted ? 'bg-[#218653]' : 'bg-gold'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Balance & Payment Summary */}
                  <div className="mt-3 space-y-1 rounded-xl border border-cardBorder/80 p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted">Total Amount</span>
                      <span className="font-medium text-ink">{booking.payment.totalAmount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Advance Paid</span>
                      <span className="font-medium text-ink">{booking.payment.advancePaid}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Balance Received</span>
                      <span className={`font-semibold ${booking.payment.balanceReceived ? 'text-success' : 'text-warning'}`}>
                        {booking.payment.balanceReceived
                          ? `${booking.payment.balanceReceivedAmount || 'Received'} ✓`
                          : `Pending (${booking.payment.balanceDue})`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-cardBorder/60 pt-3">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm w-full justify-center"
                    onClick={() => setSelectedBooking(booking)}
                  >
                    <Eye size={14} />
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Details Modal (Synced with RM Dashboard) */}
      <Modal
        open={Boolean(selectedBooking)}
        title={selectedBooking ? `${selectedBooking.customerName} (${selectedBooking.orderId})` : 'Booking Details'}
        onClose={() => setSelectedBooking(null)}
        maxWidth="max-w-3xl"
        footer={<button className="btn btn-primary" onClick={() => setSelectedBooking(null)}>Close</button>}
      >
        {selectedBooking && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-beige p-3.5">
              <div>
                <p className="text-xs text-muted">Managed by Relationship Manager</p>
                <p className="font-semibold text-ink">{selectedBooking.assignedRm.name}</p>
              </div>
              <StatusBadge status={selectedBooking.stage} />
            </div>

            <div className="rounded-xl border border-cardBorder p-4">
              <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                <CheckSquare size={16} className="text-gold" />
                Checklist (Updated by RM)
              </h4>
              <div className="space-y-2">
                {selectedBooking.checklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg bg-beige/60 px-3 py-2 text-xs"
                  >
                    <span className={item.done ? 'text-muted line-through' : 'font-medium text-ink'}>
                      {item.label}
                    </span>
                    <span className={`font-semibold ${item.done ? 'text-success' : 'text-warning'}`}>
                      {item.done ? 'Done ✓' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-cardBorder p-4">
              <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                <MessageSquare size={16} className="text-gold" />
                Customer Rating &amp; Comments
              </h4>
              {selectedBooking.customerRating > 0 ? (
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          size={15}
                          className={n <= selectedBooking.customerRating ? 'fill-amber-400 text-amber-500' : 'text-gray-300'}
                        />
                      ))}
                      <span className="ml-1.5 font-semibold text-ink">{selectedBooking.customerRating}/5</span>
                    </div>
                    {selectedBooking.reviewedAt && (
                      <span className="text-muted">
                        {new Date(selectedBooking.reviewedAt).toLocaleDateString('en-IN')}
                      </span>
                    )}
                  </div>
                  <p className="rounded-lg bg-beige/60 px-3 py-2 text-ink">
                    {selectedBooking.customerReview || 'No comment provided.'}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-muted">No rating or comment submitted by the customer yet.</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cardBorder p-4">
              <div>
                <h4 className="flex items-center gap-2 font-semibold text-ink">
                  <FileText size={16} className="text-gold" />
                  Event Invoice
                </h4>
                <p className="mt-0.5 text-xs text-muted">
                  Official Memories 9 Studio Invoice PDF for this booking.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={Boolean(ebillBusy)}
                  onClick={() => handleAdminEBill(selectedBooking, true)}
                  className="btn btn-secondary inline-flex items-center gap-1.5 text-xs"
                >
                  <Eye size={14} />
                  {ebillBusy === 'view' ? 'Opening...' : 'View Invoice'}
                </button>
                <button
                  type="button"
                  disabled={Boolean(ebillBusy)}
                  onClick={() => handleAdminEBill(selectedBooking, false)}
                  className="btn btn-primary inline-flex items-center gap-1.5 text-xs"
                >
                  <Download size={14} />
                  {ebillBusy === 'download' ? 'Downloading...' : 'Download Invoice'}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
