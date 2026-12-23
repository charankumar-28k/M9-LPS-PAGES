import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar, CheckSquare, ClipboardList, CreditCard, Image,
  IndianRupee, MapPin, Phone, TrendingUp, UserCheck,
} from 'lucide-react';
import { DEFAULT_CHECKLIST, INITIAL_ORDERS } from '../../data/orders.js';
import { RELATIONSHIP_MANAGERS } from '../../data/team.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';

const STAGES = ['Assigned', 'In Progress', 'Completed'];

function normalizeOrder(order) {
  const checklist = order.checklist || DEFAULT_CHECKLIST;
  const stage = STAGES.includes(order.status) ? order.status : 'Assigned';
  const payment = order.payment || {
    totalAmount: order.budget,
    advancePaid: '₹0',
    balanceDue: order.budget,
    method: 'UPI',
    transactionId: 'Pending',
    paymentStatus: 'Pending',
  };
  const enquiryDetails = order.enquiryDetails || {
    source: 'Website',
    enquiryDate: order.eventDate,
    packageType: 'Signature Photography Package',
    specialRequests: order.notes,
  };
  const screenshots = order.screenshots || [
    { id: 'ss-default', title: 'Payment & Enquiry Attachment', uploadedAt: order.eventDate, type: 'Document' },
  ];
  return { ...order, checklist, stage, payment, enquiryDetails, screenshots };
}

export default function RmDashboardPage() {
  const [orders] = useLocalStorage('m9_user_orders', INITIAL_ORDERS);
  const [rmList] = useLocalStorage('m9_relationship_managers', RELATIONSHIP_MANAGERS);
  const [q, setQ] = useState('');
  const [rmFilter, setRmFilter] = useState('All');
  const [stageFilter, setStageFilter] = useState('All');
  const [activeOrderId, setActiveOrderId] = useState(null);

  const assignedOrders = useMemo(
    () => orders.filter((o) => Boolean(o.assignedRm)).map(normalizeOrder),
    [orders]
  );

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

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">
          No customers assigned to an RM yet. Go to <Link to="/orders" className="font-medium text-ink underline">Orders</Link> to assign a customer.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((order) => {
            const doneCount = order.checklist.filter((c) => c.done).length;
            const pct = Math.round((doneCount / order.checklist.length) * 100);
            const stageIdx = STAGES.indexOf(order.stage);

            return (
              <div key={order.id} className="card flex flex-col justify-between p-5">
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
                      <span>Budget: {order.budget} · Paid: {order.payment.advancePaid}</span>
                    </p>
                  </div>

                  {/* Progress displayed inside the box */}
                  <div className="mt-4 rounded-xl bg-beige p-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">Progress ({order.stage})</span>
                      <span className="text-muted">{doneCount}/{order.checklist.length} tasks ({pct}%)</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-cardBorder">
                      <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-1 text-[11px]">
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

            {/* Checklist (Read-only, filled by RM) */}
            <div className="rounded-xl border border-cardBorder p-4">
              <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                <CheckSquare size={16} className="text-gold" />
                Checklist
              </h4>
              <div className="space-y-2">
                {activeOrder.checklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-lg bg-beige/50 px-3 py-2 text-xs"
                  >
                    <span className={item.done ? 'text-muted line-through' : 'font-medium text-ink'}>
                      {item.label}
                    </span>
                    <span className={`flex-none font-semibold ${item.done ? 'text-success' : 'text-warning'}`}>
                      {item.done ? 'Done ✓' : 'Pending'}
                    </span>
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
                    ['Total Budget', activeOrder.payment.totalAmount],
                    ['Advance Paid', activeOrder.payment.advancePaid],
                    ['Balance Received', activeOrder.payment.balanceReceived ? (activeOrder.payment.balanceReceivedAmount || 'Received') : 'Pending'],
                    ['Balance Due', activeOrder.payment.balanceDue],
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
                  Enquiry &amp; Event Details
                </h4>
                <div className="space-y-2 text-xs">
                  {[
                    ['Event Type', activeOrder.eventType],
                    ['Event Date', activeOrder.eventDate],
                    ['Venue', activeOrder.venue],
                    ['Guests', `${activeOrder.guests} guests`],
                    ['Enquiry Source', activeOrder.enquiryDetails.source],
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
                Screenshots &amp; Enquiry Attachments
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {activeOrder.screenshots.map((ss) => (
                  <div key={ss.id} className="flex items-center gap-3 rounded-xl border border-cardBorder bg-beige/50 p-3">
                    <div className="grid h-12 w-12 flex-none place-items-center rounded-lg bg-activeNav text-ink">
                      <Image size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink">{ss.title}</p>
                      <p className="text-[11px] text-muted">{ss.type} · {ss.uploadedAt}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-xl bg-beige p-3 text-xs text-muted">
                <span className="font-medium text-ink">Customer Notes: </span>
                {activeOrder.enquiryDetails.specialRequests || activeOrder.notes}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
