import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Eye, IndianRupee, MapPin, Phone, UserCheck, UserPlus } from 'lucide-react';
import { INITIAL_ORDERS } from '../../data/orders.js';
import { PRODUCT_MANAGERS, RELATIONSHIP_MANAGERS } from '../../data/team.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';

export default function OrdersTab() {
  const [orders, setOrders] = useLocalStorage('m9_user_orders', INITIAL_ORDERS);
  const [rmList] = useLocalStorage('m9_relationship_managers', RELATIONSHIP_MANAGERS);
  const [pmList] = useLocalStorage('m9_product_managers', PRODUCT_MANAGERS);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('All');
  const [viewOrder, setViewOrder] = useState(null);
  const [assignOrder, setAssignOrder] = useState(null);
  const [selectedRmId, setSelectedRmId] = useState(rmList[0]?.id || '');
  const [assignNote, setAssignNote] = useState('');
  const [banner, setBanner] = useState('');

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesQuery =
        !query ||
        o.customerName.toLowerCase().includes(query) ||
        o.orderId.toLowerCase().includes(query) ||
        o.eventType.toLowerCase().includes(query) ||
        o.city.toLowerCase().includes(query);
      const matchesFilter =
        filter === 'All' ||
        (filter === 'Assigned' && Boolean(o.assignedRm || o.assignedPm)) ||
        (filter === 'Unassigned' && !o.assignedRm && !o.assignedPm);
      return matchesQuery && matchesFilter;
    });
  }, [orders, q, filter]);

  const isProductOrder = (order) =>
    order?.syncedFrom === 'products' ||
    order?.enquiryDetails?.source === 'Media to Products Store';

  const openAssign = (order) => {
    setAssignOrder(order);
    if (isProductOrder(order)) {
      setSelectedRmId(order.assignedPm?.id || pmList[0]?.id || '');
      setAssignNote(order.assignedPm?.note || '');
    } else {
      setSelectedRmId(order.assignedRm?.id || rmList[0]?.id || '');
      setAssignNote(order.assignedRm?.note || '');
    }
  };

  const confirmAssign = () => {
    if (!assignOrder) return;
    const productOrder = isProductOrder(assignOrder);
    const assignee = productOrder
      ? pmList.find((p) => p.id === selectedRmId)
      : rmList.find((r) => r.id === selectedRmId);
    if (!assignee) return;

    const assignedAt = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== assignOrder.id) return o;
        if (productOrder) {
          return {
            ...o,
            status: 'Assigned',
            assignedPm: {
              id: assignee.id,
              name: assignee.name,
              assignedAt,
              note: assignNote.trim(),
            },
          };
        }
        return {
          ...o,
          status: 'Assigned',
          assignedRm: {
            id: assignee.id,
            name: assignee.name,
            region: assignee.region || 'General',
            assignedAt,
            note: assignNote.trim(),
          },
        };
      })
    );

    setBanner(
      `Assigned ${assignOrder.customerName} (${assignOrder.orderId}) to ${assignee.name} (${
        productOrder ? 'PM' : 'RM'
      }).`
    );
    setAssignOrder(null);
    setAssignNote('');
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted">{orders.length} customer orders · view details and assign to a Relationship Manager.</p>
        <Link to="/rm-dashboard" className="btn">
          <UserCheck size={15} />
          Assigned RM Task
          <ArrowRight size={14} />
        </Link>
      </div>

      {banner && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-2.5 text-sm text-success">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={16} />
            {banner}
          </span>
          <Link to="/rm-dashboard" className="font-medium underline underline-offset-2">
            Go to Assigned RM Task
          </Link>
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBar
          className="min-w-[220px] flex-1"
          value={q}
          onChange={setQ}
          placeholder="Search customer, order ID, event type or city…"
        />
        <FilterDropdown
          value={filter === 'All' ? 'All orders' : filter}
          options={['All', 'Unassigned', 'Assigned']}
          onChange={setFilter}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">No orders match your current search or filter.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((order) => (
            <div key={order.id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-medium text-muted">{order.orderId}</span>
                    <h3 className="text-base font-semibold text-ink">{order.customerName}</h3>
                  </div>
                  <StatusBadge status={order.assignedRm || order.assignedPm ? 'Approved' : order.status} />
                </div>

                <div className="space-y-1.5 text-xs text-muted">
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
                    <span>Budget: {order.budget}</span>
                  </p>
                </div>

                <div className="mt-3 rounded-lg bg-beige px-3 py-2 text-xs">
                  {order.assignedRm ? (
                    <span className="font-medium text-ink">
                      Assigned RM: <span className="text-gold">{order.assignedRm.name}</span>
                    </span>
                  ) : order.assignedPm ? (
                    <span className="font-medium text-ink">
                      Assigned PM: <span className="text-gold">{order.assignedPm.name}</span>
                    </span>
                  ) : (
                    <span className="text-muted">
                      {isProductOrder(order) ? 'Not assigned to a PM yet' : 'Not assigned to an RM yet'}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-cardBorder/60 pt-3">
                <button type="button" className="btn btn-sm flex-1 justify-center" onClick={() => setViewOrder(order)}>
                  <Eye size={14} />
                  View Info
                </button>
                <button type="button" className="btn btn-primary btn-sm flex-1 justify-center" onClick={() => openAssign(order)}>
                  <UserPlus size={14} />
                  {order.assignedRm ? 'Reassign RM' : order.assignedPm ? 'Reassign PM' : 'Assign'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(viewOrder)}
        title={viewOrder ? `${viewOrder.customerName} (${viewOrder.orderId})` : 'Order Info'}
        onClose={() => setViewOrder(null)}
        footer={
          viewOrder && (
            <>
              <button className="btn" onClick={() => setViewOrder(null)}>Close</button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  const current = viewOrder;
                  setViewOrder(null);
                  openAssign(current);
                }}
              >
                <UserPlus size={15} />
                {viewOrder.assignedRm
                  ? 'Reassign RM'
                  : viewOrder.assignedPm
                  ? 'Reassign PM'
                  : isProductOrder(viewOrder)
                  ? 'Assign to PM'
                  : 'Assign to RM'}
              </button>
            </>
          )
        }
      >
        {viewOrder && (
          <div className="space-y-2.5 text-sm">
            {[
              ['Customer Name', viewOrder.customerName],
              ['Email', viewOrder.email],
              ['Phone', viewOrder.phone],
              ['City', viewOrder.city],
              ['Event Type', viewOrder.eventType],
              ['Event Date', viewOrder.eventDate],
              ['Budget', viewOrder.budget],
              ['Guest Count', `${viewOrder.guests} guests`],
              ['Venue', viewOrder.venue],
              ['Package', viewOrder.enquiryDetails?.packageType || 'Standard Event Plan'],
              ['Selected Services', Array.isArray(viewOrder.enquiryDetails?.selectedServices) && viewOrder.enquiryDetails.selectedServices.length > 0 ? viewOrder.enquiryDetails.selectedServices.join(', ') : '—'],
              ...(viewOrder.enquiryDetails?.preferredContactTime ? [['Preferred Contact Time', viewOrder.enquiryDetails.preferredContactTime]] : []),
              ...(viewOrder.enquiryDetails?.specialInstructions ? [['Special Instructions', viewOrder.enquiryDetails.specialInstructions]] : []),
              ['Booking Source', viewOrder.enquiryDetails?.source || 'Website'],
              ['Order Status', viewOrder.status],
              [
                isProductOrder(viewOrder) ? 'Assigned PM' : 'Assigned RM',
                viewOrder.assignedRm
                  ? `${viewOrder.assignedRm.name} (${viewOrder.assignedRm.region})`
                  : viewOrder.assignedPm
                  ? viewOrder.assignedPm.name
                  : 'Unassigned',
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-cardBorder/60 py-2 last:border-0">
                <span className="text-muted">{label}</span>
                <span className="text-right font-medium text-ink">{value}</span>
              </div>
            ))}
            <div className="rounded-xl bg-beige p-3 text-xs text-muted">
              <p className="mb-1 font-medium text-ink">Requirements / Notes</p>
              <p>{viewOrder.notes}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(assignOrder)}
        title={
          assignOrder
            ? `Assign ${assignOrder.customerName} to ${isProductOrder(assignOrder) ? 'PM' : 'RM'}`
            : 'Assign'
        }
        onClose={() => setAssignOrder(null)}
        footer={
          <>
            <button className="btn" onClick={() => setAssignOrder(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={confirmAssign}>
              <UserCheck size={15} />
              Confirm Assign
            </button>
          </>
        }
      >
        {assignOrder && (
          <div className="space-y-4">
            <div className="rounded-xl bg-beige p-3 text-xs text-muted">
              <p className="font-semibold text-ink">{assignOrder.orderId} · {assignOrder.eventType}</p>
              <p className="mt-0.5">{assignOrder.eventDate} · Budget {assignOrder.budget} · {assignOrder.city}</p>
            </div>

            <label className="block text-xs font-medium text-muted">
              {isProductOrder(assignOrder)
                ? 'Select Product Manager (PM)'
                : 'Select Relationship Manager (RM)'}
              <select
                className="input mt-1.5"
                value={selectedRmId}
                onChange={(e) => setSelectedRmId(e.target.value)}
              >
                {(isProductOrder(assignOrder) ? pmList : rmList).map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} — {member.region || member.userId || 'General'}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-medium text-muted">
              Handoff Note (optional)
              <textarea
                rows={3}
                className="input mt-1.5"
                value={assignNote}
                onChange={(e) => setAssignNote(e.target.value)}
                placeholder="Add instructions or priority notes for the RM…"
              />
            </label>
          </div>
        )}
      </Modal>
    </div>
  );
}
