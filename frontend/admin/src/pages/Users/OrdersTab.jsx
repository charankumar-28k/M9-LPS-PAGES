import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Eye, IndianRupee, MapPin, Phone, UserCheck, UserPlus } from 'lucide-react';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import { supabase } from '../../lib/supabaseClient.js';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient.js';
import { useRealtimeSubscription } from '../../../../../shared/realtime/useRealtimeSubscription.js';
import { REALTIME_TABLES } from '../../../../../shared/realtime/realtimeConfig.js';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

export default function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [rmList, setRmList] = useState([]);
  const [pmList] = useState([]);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('All');
  const [viewOrder, setViewOrder] = useState(null);
  const [assignOrder, setAssignOrder] = useState(null);
  const [selectedRmId, setSelectedRmId] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const [banner, setBanner] = useState('');

  const loadAdminEvents = useCallback(async () => {
    try {
      const [enqRes, rmRes, prodOrdRes] = await Promise.all([
        apiFetch('/api/admin/event-enquiries'),
        apiFetch('/api/admin/rms'),
        apiFetch('/api/admin/product-orders').catch(() => ({ orders: [] })),
      ]);
      const eventRows = (enqRes?.enquiries || []).map((e) => ({
        id: e.id,
        orderId: e.enquiry_number,
        customerName: e.customer_name,
        email: e.email,
        phone: e.phone,
        city: e.city || 'TBD',
        eventType: e.event_type,
        eventDate: e.event_date || 'Upcoming Date',
        budget: e.budget_amount ? `₹${Number(e.budget_amount).toLocaleString('en-IN')}` : e.budget_tier || 'Pending',
        venue: e.venue_name || 'Location TBD',
        notes: e.special_requirements || '',
        status: e.assignedRm ? 'Assigned' : e.status,
        assignedRm: e.assignedRm,
        syncedFrom: 'm9-booking',
        createdAt: e.created_at || '',
      }));
      const productRows = (prodOrdRes?.orders || []).map((o) => {
        const firstItem = (o.product_order_items || [])[0];
        return {
          id: o.id,
          orderId: o.order_number || o.id,
          customerName: o.customer_name || 'Customer',
          email: o.email || '',
          phone: o.phone || '',
          city: o.shipping_address?.city || 'TBD',
          eventType: firstItem?.product_name || 'Product Order',
          eventDate: o.placed_at ? new Date(o.placed_at).toLocaleDateString('en-IN') : 'Recent',
          budget: `₹${Number(o.total_amount || 0).toLocaleString('en-IN')}`,
          venue: o.payment_status === 'Paid' ? 'Paid · PM Queue' : 'Pending Payment',
          notes: firstItem?.specs || o.delivery_method || '',
          status: o.fulfilment_status || 'Order placed',
          assignedRm: null,
          assignedPm: o.payment_status === 'Paid' ? { name: 'PM Queue' } : null,
          syncedFrom: 'products',
          createdAt: o.created_at || o.placed_at || '',
        };
      });
      const merged = [...eventRows, ...productRows].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setOrders(merged);
      const rms = (rmRes?.rms || []).map((r) => ({
        id: r.id,
        name: r.full_name,
        email: r.email,
        region: r.region || 'General',
      }));
      setRmList(rms);
    } catch (err) {
      setBanner(err?.message || 'Unable to load event enquiries.');
    }
  }, []);

  useEffect(() => {
    loadAdminEvents();
  }, [loadAdminEvents]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'admin-orders-tab',
    scope: 'admin',
    subscriptions: [
      { table: REALTIME_TABLES.EVENT_ENQUIRIES },
      { table: REALTIME_TABLES.RM_ASSIGNMENTS },
      { table: REALTIME_TABLES.EVENT_BOOKINGS },
      { table: REALTIME_TABLES.PRODUCT_ORDERS },
    ],
    onInvalidate: loadAdminEvents,
  });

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

  const confirmAssign = async () => {
    if (!assignOrder) return;
    const productOrder = isProductOrder(assignOrder);
    if (productOrder) return;
    const assignee = rmList.find((r) => r.id === selectedRmId);
    if (!assignee) return;

    try {
      await apiFetch(`/api/admin/event-enquiries/${assignOrder.id}/assign-rm`, {
        method: 'POST',
        body: JSON.stringify({
          rmUserId: assignee.id,
          region: assignee.region || 'General',
          adminNote: assignNote.trim(),
        }),
      });
      setBanner(`Assigned ${assignOrder.customerName} (${assignOrder.orderId}) to ${assignee.name} (RM).`);
      setAssignOrder(null);
      setAssignNote('');
      await loadAdminEvents();
    } catch (err) {
      setBanner(err?.message || 'Failed to assign RM.');
    }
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
                  {(order.quotation || Array.isArray(order.checklist)) && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      {order.quotation && (
                        <span className="rounded-full bg-white px-2 py-0.5 font-medium text-ink border border-cardBorder">
                          Quote: {order.quotation.status}
                        </span>
                      )}
                      {Array.isArray(order.checklist) && order.checklist.length > 0 && (
                        <span className="rounded-full bg-white px-2 py-0.5 font-medium text-muted border border-cardBorder">
                          RM Progress: {order.checklist.filter((c) => c.done).length}/{order.checklist.length}
                        </span>
                      )}
                    </div>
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
        maxWidth="max-w-5xl"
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
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Customer & Contact Box */}
              <div className="rounded-xl border border-cardBorder bg-beige/40 p-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Customer &amp; Contact
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="block text-xs text-muted">Customer Name</span>
                    <strong className="text-[15px] text-ink">{viewOrder.customerName}</strong>
                  </div>
                  <div>
                    <span className="block text-xs text-muted">City</span>
                    <strong className="text-[15px] text-ink">{viewOrder.city || '—'}</strong>
                  </div>
                  <div>
                    <span className="block text-xs text-muted">Phone</span>
                    <strong className="text-[15px] text-ink">{viewOrder.phone || '—'}</strong>
                  </div>
                  <div>
                    <span className="block text-xs text-muted">Email</span>
                    <strong className="text-[15px] text-ink break-all">{viewOrder.email || '—'}</strong>
                  </div>
                </div>
              </div>

              {/* Assignment & Status Box */}
              <div className="rounded-xl border border-cardBorder bg-beige/40 p-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Assignment &amp; Status
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="block text-xs text-muted">Order Status</span>
                    <strong className="text-[15px] text-ink">{viewOrder.status}</strong>
                  </div>
                  <div>
                    <span className="block text-xs text-muted">Booking Source</span>
                    <strong className="text-[15px] text-ink">{viewOrder.enquiryDetails?.source || 'Website'}</strong>
                  </div>
                  <div className="col-span-2">
                    <span className="block text-xs text-muted">
                      {isProductOrder(viewOrder) ? 'Assigned PM' : 'Assigned RM'}
                    </span>
                    <strong className="text-[15px] text-ink">
                      {viewOrder.assignedRm
                        ? `${viewOrder.assignedRm.name} (${viewOrder.assignedRm.region})`
                        : viewOrder.assignedPm
                        ? viewOrder.assignedPm.name
                        : 'Unassigned'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Event & Photography Details Box */}
              <div className="rounded-xl border border-cardBorder bg-white p-4 space-y-2.5 sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Event &amp; Photography Services
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="block text-xs text-muted">Event Type</span>
                    <strong className="text-[15px] text-ink">{viewOrder.eventType}</strong>
                  </div>
                  <div>
                    <span className="block text-xs text-muted">Event Date</span>
                    <strong className="text-[15px] text-ink">{viewOrder.eventDate}</strong>
                  </div>
                  <div>
                    <span className="block text-xs text-muted">Budget</span>
                    <strong className="text-[15px] text-ink">{viewOrder.budget}</strong>
                  </div>
                  <div>
                    <span className="block text-xs text-muted">Guest Count</span>
                    <strong className="text-[15px] text-ink">{viewOrder.guests} guests</strong>
                  </div>
                  <div>
                    <span className="block text-xs text-muted">Venue</span>
                    <strong className="text-[15px] text-ink">{viewOrder.venue}</strong>
                  </div>
                  <div>
                    <span className="block text-xs text-muted">Package</span>
                    <strong className="text-[15px] text-ink">
                      {viewOrder.enquiryDetails?.packageType || 'Signature Photography Package'}
                    </strong>
                  </div>
                  {Array.isArray(viewOrder.enquiryDetails?.selectedServices) &&
                    viewOrder.enquiryDetails.selectedServices.length > 0 && (
                      <div className="col-span-2 sm:col-span-3">
                        <span className="block text-xs text-muted mb-1.5">Selected Services</span>
                        <div className="flex flex-wrap gap-2">
                          {viewOrder.enquiryDetails.selectedServices.map((srv) => (
                            <span
                              key={srv}
                              className="rounded-full bg-beige px-3 py-1 text-xs font-medium text-ink"
                            >
                              {srv}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-beige p-4 text-sm text-ink">
                <p className="mb-1.5 font-semibold text-ink">Requirements / Notes</p>
                <p className="leading-relaxed text-muted">{viewOrder.notes}</p>
              </div>

              {viewOrder.quotation && (
                <div className="rounded-xl border border-cardBorder bg-white p-4 text-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold text-ink">
                      RM Quotation · {viewOrder.quotation.id}
                    </span>
                    <span className="rounded-full bg-beige px-2.5 py-0.5 text-xs font-medium text-ink">
                      {viewOrder.quotation.status}
                    </span>
                  </div>
                  <p className="font-medium text-[15px] text-ink">{viewOrder.quotation.packageName}</p>
                  <p className="mt-1 text-muted">
                    Amount: <strong className="text-ink">{viewOrder.quotation.amount}</strong>
                    {viewOrder.quotation.sentDate ? ` · Sent ${viewOrder.quotation.sentDate}` : ''}
                  </p>
                </div>
              )}

              {viewOrder.payment && (
                <div className="rounded-xl border border-cardBorder bg-white p-4 text-sm">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold text-ink">Payment Progress</span>
                    <span className="rounded-full bg-beige px-2.5 py-0.5 text-xs font-medium text-ink">
                      {viewOrder.payment.paymentStatus || 'Pending'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-muted">
                    <div>
                      <span className="block text-xs">Total</span>
                      <strong className="text-[15px] text-ink">{viewOrder.payment.totalAmount || viewOrder.budget}</strong>
                    </div>
                    <div>
                      <span className="block text-xs">Advance</span>
                      <strong className="text-[15px] text-ink">{viewOrder.payment.advancePaid || '₹0'}</strong>
                    </div>
                    <div>
                      <span className="block text-xs">Balance Due</span>
                      <strong className="text-[15px] text-ink">{viewOrder.payment.balanceDue || '₹0'}</strong>
                    </div>
                  </div>
                </div>
              )}

              {Array.isArray(viewOrder.checklist) && viewOrder.checklist.length > 0 && (
                <div className="rounded-xl border border-cardBorder bg-white p-4 text-sm">
                  <p className="mb-2.5 font-semibold text-ink">
                    RM Handling Progress ({viewOrder.checklist.filter((c) => c.done).length}/{viewOrder.checklist.length} steps)
                  </p>
                  <ul className="space-y-1.5">
                    {viewOrder.checklist.map((step) => (
                      <li key={step.id} className="flex items-center gap-2.5">
                        <span
                          className={`inline-block h-2.5 w-2.5 rounded-full shrink-0 ${
                            step.done ? 'bg-emerald-600' : 'bg-stone-300'
                          }`}
                        />
                        <span className={step.done ? 'text-ink font-medium' : 'text-muted'}>
                          {step.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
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
