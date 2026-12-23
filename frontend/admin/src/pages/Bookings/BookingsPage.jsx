import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, CheckCircle2, CheckSquare, CreditCard, Download,
  Eye, IndianRupee, MapPin, UserCheck,
} from 'lucide-react';
import { DEFAULT_CHECKLIST, INITIAL_ORDERS } from '../../data/orders.js';
import { RELATIONSHIP_MANAGERS } from '../../data/team.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';

const STAGES = ['Assigned', 'In Progress', 'Completed'];

function normalizeBooking(order) {
  const checklist = order.checklist || DEFAULT_CHECKLIST;
  const stage = STAGES.includes(order.status) ? order.status : 'Assigned';
  const payment = order.payment || {
    totalAmount: order.budget,
    advancePaid: '₹0',
    balanceDue: order.budget,
    balanceReceivedAmount: '₹0',
    balanceReceived: false,
    method: 'UPI',
    transactionId: 'Pending',
    paymentStatus: 'Pending',
  };
  return { ...order, checklist, stage, payment };
}

export default function BookingsPage() {
  const [orders] = useLocalStorage('m9_user_orders', INITIAL_ORDERS);
  const [rmList] = useLocalStorage('m9_relationship_managers', RELATIONSHIP_MANAGERS);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [rmFilter, setRmFilter] = useState('All');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const confirmedBookings = useMemo(
    () => orders.filter((o) => Boolean(o.assignedRm)).map(normalizeBooking),
    [orders]
  );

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
              <div key={booking.id} className="card flex flex-col justify-between p-5">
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
                      <span>{booking.venue}, {booking.city}</span>
                    </p>
                  </div>

                  {/* Checklist Progress from RM Dashboard */}
                  <div className="mt-3 rounded-xl bg-beige p-3">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">RM Checklist</span>
                      <span className="text-muted">{doneCount}/{booking.checklist.length} ({pct}%)</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-cardBorder">
                      <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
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
                <p className="font-semibold text-ink">{selectedBooking.assignedRm.name} ({selectedBooking.assignedRm.region})</p>
              </div>
              <StatusBadge status={selectedBooking.stage} />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-cardBorder p-4">
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                  <IndianRupee size={16} className="text-gold" />
                  Payment &amp; Balance Details
                </h4>
                <div className="space-y-2 text-xs">
                  {[
                    ['Total Budget', selectedBooking.payment.totalAmount],
                    ['Advance Paid', selectedBooking.payment.advancePaid],
                    ['Balance Received', selectedBooking.payment.balanceReceived ? (selectedBooking.payment.balanceReceivedAmount || 'Received') : 'Pending'],
                    ['Balance Due', selectedBooking.payment.balanceDue],
                    ['Method', selectedBooking.payment.method],
                    ['Transaction ID', selectedBooking.payment.transactionId],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between border-b border-cardBorder/60 py-1.5 last:border-0">
                      <span className="text-muted">{label}</span>
                      <span className="font-medium text-ink">{val}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-1">
                    <span className="text-muted">Payment Status</span>
                    <StatusBadge status={selectedBooking.payment.paymentStatus} />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-cardBorder p-4">
                <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                  <CreditCard size={16} className="text-gold" />
                  Service &amp; Event Info
                </h4>
                <div className="space-y-2 text-xs">
                  {[
                    ['Service / Event', selectedBooking.eventType],
                    ['Event Date', selectedBooking.eventDate],
                    ['Venue', selectedBooking.venue],
                    ['City', selectedBooking.city],
                    ['Guests', `${selectedBooking.guests} guests`],
                    ['Phone', selectedBooking.phone],
                    ['Email', selectedBooking.email],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between border-b border-cardBorder/60 py-1.5 last:border-0">
                      <span className="text-muted">{label}</span>
                      <span className="font-medium text-ink">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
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
          </div>
        )}
      </Modal>
    </div>
  );
}
