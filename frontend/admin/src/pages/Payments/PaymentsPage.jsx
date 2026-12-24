import { useCallback, useEffect, useMemo, useState } from 'react';
import { CreditCard, Download, Eye, Image, IndianRupee, Receipt } from 'lucide-react';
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

export default function PaymentsPage() {
  const [paymentRecords, setPaymentRecords] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadPayments = useCallback(() => {
    Promise.all([
      apiFetch('/api/admin/payment-transactions').catch(async () => {
        if (!supabase) return { transactions: [] };
        const { data } = await supabase
          .from('payment_transactions')
          .select('*')
          .order('created_at', { ascending: false });
        return { transactions: data || [] };
      }),
      apiFetch('/api/admin/product-orders').catch(() => ({ orders: [] })),
      apiFetch('/api/admin/event-bookings').catch(async () => {
        if (!supabase) return { bookings: [] };
        const { data } = await supabase
          .from('event_bookings')
          .select('*')
          .order('created_at', { ascending: false });
        return { bookings: data || [] };
      }),
    ]).then(([txRes, ordRes, bkgRes]) => {
      const bookingsList = bkgRes?.bookings || [];
      const bookingById = new Map();
      const bookingByEnq = new Map();
      for (const b of bookingsList) {
        if (b.id) bookingById.set(b.id, b);
        if (b.enquiry_id) bookingByEnq.set(b.enquiry_id, b);
      }

      const txns = [...(txRes?.transactions || [])].sort((a, b) =>
        String(b.created_at || '').localeCompare(String(a.created_at || ''))
      );

      // Group transactions per booking / enquiry so each customer booking appears once with accurate totals
      const groups = new Map();
      for (const tx of txns) {
        const matchedBooking =
          (tx.booking_id && bookingById.get(tx.booking_id)) ||
          (tx.enquiry_id && bookingByEnq.get(tx.enquiry_id)) ||
          null;
        const groupKey =
          matchedBooking?.id ||
          tx.booking_id ||
          tx.enquiry_id ||
          tx.bookingNumber ||
          tx.enquiryNumber ||
          tx.order_id ||
          tx.id;
        const arr = groups.get(groupKey) || { booking: matchedBooking, txns: [] };
        if (!arr.booking && matchedBooking) arr.booking = matchedBooking;
        arr.txns.push(tx);
        groups.set(groupKey, arr);
      }

      const consolidatedRows = [];
      for (const [groupKey, { booking, txns: list }] of groups.entries()) {
        const primaryTx = list[0] || {};
        const verified = list.filter(
          (t) => t.verification_status === 'Verified' || t.status === 'Captured' || t.status === 'Paid'
        );
        const latestAdv = verified.find(
          (t) => t.payment_type !== 'final' && t.payment_type !== 'partial' && t.payment_purpose !== 'booking_balance'
        );
        const latestBal = verified.find(
          (t) => t.payment_type === 'final' || t.payment_type === 'partial' || t.payment_purpose === 'booking_balance'
        );

        const totalPkg =
          Number(booking?.total_package_amount) ||
          Number(primaryTx.totalPackageAmount) ||
          Number(primaryTx.metadata?.totalPackageAmount) ||
          Number(primaryTx.amount || 0);
        const rawAdv = latestAdv ? Number(latestAdv.amount || 0) : Number(booking?.advance_amount || 0);
        const advAmt = totalPkg > 0 ? Math.min(totalPkg, rawAdv) : rawAdv;
        const balPaidAmt = latestBal ? Number(latestBal.amount || 0) : 0;
        const rawPaid = advAmt + balPaidAmt;
        const totalPaid =
          booking?.status === 'Completed' && totalPkg > 0
            ? totalPkg
            : totalPkg > 0
              ? Math.min(totalPkg, rawPaid)
              : rawPaid;
        const balanceDue = booking?.status === 'Completed' ? 0 : Math.max(totalPkg - totalPaid, 0);

        const hasRejected =
          verified.length === 0 &&
          list.some((t) => t.verification_status === 'Rejected' || t.status === 'Failed');
        const isCompleted =
          booking?.status === 'Completed' || (totalPkg > 0 && balanceDue === 0 && totalPaid > 0);
        const isAdvancePaid = !isCompleted && advAmt > 0;

        const displayStatus = isCompleted
          ? 'Completed'
          : isAdvancePaid
            ? 'Advance Paid'
            : hasRejected
              ? 'Rejected'
              : 'Pending';

        const screenshots = [];
        const seenMedia = new Set();
        for (const t of list) {
          if (!t.proofSignedUrl && !t.proof_media_id) continue;
          const mediaKey = t.proof_media_id || t.id;
          if (seenMedia.has(mediaKey)) continue;
          seenMedia.add(mediaKey);
          screenshots.push({
            id: mediaKey,
            type: t.payment_type === 'final' || t.payment_type === 'partial' ? 'Balance Proof' : 'Advance Proof',
            title: t.proofFileName || t.metadata?.proofName || 'payment-proof.png',
            signedUrl: t.proofSignedUrl || '',
            uploadedAt: t.payment_date || (t.created_at ? t.created_at.slice(0, 10) : ''),
          });
        }

        const latestRefTx = verified[0] || primaryTx;
        consolidatedRows.push({
          id: groupKey,
          orderId:
            booking?.booking_number ||
            primaryTx.bookingNumber ||
            primaryTx.enquiryNumber ||
            primaryTx.provider_order_id ||
            primaryTx.order_id ||
            groupKey,
          customerName: primaryTx.customerName || booking?.title || 'Customer',
          eventType: primaryTx.eventType || booking?.event_type || 'Event Booking',
          eventDate: latestRefTx.payment_date
            ? new Date(latestRefTx.payment_date).toLocaleDateString('en-IN')
            : latestRefTx.created_at
              ? new Date(latestRefTx.created_at).toLocaleDateString('en-IN')
              : '',
          payment: {
            totalAmount: `₹${totalPkg.toLocaleString('en-IN')}`,
            advancePaid: totalPaid > 0 ? `₹${advAmt.toLocaleString('en-IN')}` : '₹0',
            balanceDue: `₹${balanceDue.toLocaleString('en-IN')}`,
            balanceReceivedAmount: totalPaid > 0 ? `₹${totalPaid.toLocaleString('en-IN')}` : '₹0',
            balanceReceived: isCompleted,
            method: latestRefTx.method || latestRefTx.provider || 'Manual / Studio',
            transactionId: latestRefTx.transaction_ref || latestRefTx.provider_payment_id || 'Pending',
            paymentStatus: isCompleted
              ? 'Fully Paid'
              : isAdvancePaid
                ? 'Advance Verified'
                : hasRejected
                  ? 'Rejected'
                  : 'Pending Verification',
          },
          displayStatus,
          screenshots,
        });
      }

      if (consolidatedRows.length > 0) {
        setPaymentRecords(consolidatedRows);
        return;
      }
      const prodRows = (ordRes?.orders || []).map((o) => {
        const total = Number(o.total_amount || 0);
        return {
          id: o.id,
          orderId: o.order_number || o.id,
          customerName: o.customer_name || 'Customer',
          eventType: 'Product Order (Unpaid)',
          eventDate: o.placed_at ? new Date(o.placed_at).toLocaleDateString('en-IN') : '',
          payment: {
            totalAmount: `₹${total.toLocaleString('en-IN')}`,
            advancePaid: '₹0',
            balanceDue: `₹${total.toLocaleString('en-IN')}`,
            balanceReceivedAmount: '₹0',
            balanceReceived: false,
            method: 'Deferred Gateway',
            transactionId: 'Pending Gateway',
            paymentStatus: o.payment_status || 'Pending',
          },
          displayStatus: o.payment_status === 'Paid' ? 'Completed' : 'Pending',
          screenshots: [],
        };
      });
      const eventRows = (bkgRes?.bookings || []).map((b) => {
        const total = Number(b.total_amount || 0);
        const adv = Number(b.advance_amount || 0);
        const verified = Boolean(b.advance_verified);
        return {
          id: b.id,
          orderId: b.booking_number || b.id,
          customerName: b.customer_name || 'Customer',
          eventType: b.event_name || 'Event Booking',
          eventDate: b.event_date || '',
          payment: {
            totalAmount: `₹${total.toLocaleString('en-IN')}`,
            advancePaid: verified ? `₹${adv.toLocaleString('en-IN')}` : '₹0',
            balanceDue: `₹${Math.max(total - (verified ? adv : 0), 0).toLocaleString('en-IN')}`,
            balanceReceivedAmount: '₹0',
            balanceReceived: false,
            method: 'Studio Verification',
            transactionId: 'Manual / Deferred',
            paymentStatus: verified ? 'Advance Paid' : 'Pending',
          },
          displayStatus: verified ? 'Advance Paid' : 'Pending',
          screenshots: [],
        };
      });
      setPaymentRecords([...prodRows, ...eventRows]);
    });
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'admin-payments-page',
    scope: 'admin',
    subscriptions: [
      { table: REALTIME_TABLES.PRODUCT_ORDERS },
      { table: REALTIME_TABLES.EVENT_BOOKINGS },
      { table: REALTIME_TABLES.PAYMENT_TRANSACTIONS },
    ],
    onInvalidate: loadPayments,
  });

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return paymentRecords.filter((rec) => {
      const matchesQuery =
        !query ||
        rec.customerName.toLowerCase().includes(query) ||
        rec.orderId.toLowerCase().includes(query) ||
        rec.payment.transactionId.toLowerCase().includes(query) ||
        rec.payment.method.toLowerCase().includes(query);
      const matchesStatus = statusFilter === 'All' || rec.displayStatus === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [paymentRecords, q, statusFilter]);

  const exportCsv = () => {
    const cols = ['Order ID', 'Customer', 'Transaction ID', 'Mode of Payment', 'Total Amount', 'Advance Paid', 'Balance Due', 'Status'];
    const rows = filtered.map((r) => ({
      'Order ID': r.orderId,
      Customer: r.customerName,
      'Transaction ID': r.payment.transactionId,
      'Mode of Payment': r.payment.method,
      'Total Amount': r.payment.totalAmount,
      'Advance Paid': r.payment.advancePaid,
      'Balance Due': r.payment.balanceDue,
      Status: r.displayStatus,
    }));
    downloadCsv('payments-transactions', toCsv(cols, rows));
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Payments &amp; Transactions</h1>
          <p className="mt-1 text-muted">Customer advance and balance payments, payment modes, transaction IDs, and screenshots.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={exportCsv}>
          <Download size={15} />
          Export CSV
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs text-muted">Total Customers</p>
          <p className="mt-1 text-2xl font-semibold">{paymentRecords.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">Advance Paid</p>
          <p className="mt-1 text-2xl font-semibold text-info">
            {paymentRecords.filter((r) => r.displayStatus === 'Advance Paid').length}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-xs text-muted">Completed (Balance Paid)</p>
          <p className="mt-1 text-2xl font-semibold text-success">
            {paymentRecords.filter((r) => r.displayStatus === 'Completed').length}
          </p>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBar
          className="min-w-[220px] flex-1"
          value={q}
          onChange={setQ}
          placeholder="Search customer, order ID, transaction ID or payment mode…"
        />
        <FilterDropdown
          value={statusFilter === 'All' ? 'All statuses' : statusFilter}
          options={['All', 'Advance Paid', 'Completed', 'Pending']}
          onChange={setStatusFilter}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">No payment records match your search or filter.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((rec) => (
            <div key={rec.id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-medium text-muted">{rec.orderId} · {rec.eventType}</span>
                    <h3 className="text-base font-semibold text-ink">{rec.customerName}</h3>
                  </div>
                  <StatusBadge status={rec.displayStatus} />
                </div>

                <div className="mb-3 flex items-center gap-2 text-xs text-muted">
                  <CreditCard size={13} className="flex-none text-gold" />
                  <span>Mode of Payment: <strong className="font-medium text-ink">{rec.payment.method}</strong></span>
                </div>

                <div className="space-y-1.5 rounded-xl bg-beige p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted">Total Amount</span>
                    <span className="font-medium text-ink">{rec.payment.totalAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Advance Paid</span>
                    <span className="font-medium text-ink">{rec.payment.advancePaid}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Balance</span>
                    <span className={`font-semibold ${rec.payment.balanceReceived ? 'text-success' : 'text-ink'}`}>
                      {rec.payment.balanceReceived
                        ? `${rec.payment.balanceReceivedAmount} (Completed)`
                        : `${rec.payment.balanceDue} Due`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-cardBorder/60 pt-3">
                <button
                  type="button"
                  className="btn btn-primary btn-sm w-full justify-center"
                  onClick={() => setSelectedOrder(rec)}
                >
                  <Eye size={14} />
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Transaction ID, Mode of Payment & Screenshot Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        title={selectedOrder ? `${selectedOrder.customerName} — Payment Details` : 'Payment Details'}
        onClose={() => setSelectedOrder(null)}
        maxWidth="max-w-lg"
        footer={<button className="btn btn-primary" onClick={() => setSelectedOrder(null)}>Close</button>}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-beige p-3.5">
              <div className="flex items-center gap-2.5">
                <Receipt size={18} className="text-gold" />
                <div>
                  <p className="text-xs text-muted">Transaction ID</p>
                  <p className="font-mono text-sm font-semibold text-ink">{selectedOrder.payment.transactionId}</p>
                </div>
              </div>
              <StatusBadge status={selectedOrder.displayStatus} />
            </div>

            <div className="space-y-2 rounded-xl border border-cardBorder p-4 text-xs">
              {[
                ['Order ID', selectedOrder.orderId],
                ['Customer', selectedOrder.customerName],
                ['Service / Event', selectedOrder.eventType],
                ['Mode of Payment', selectedOrder.payment.method],
                ['Total Amount', selectedOrder.payment.totalAmount],
                ['Advance Paid', selectedOrder.payment.advancePaid],
                ['Balance Status', selectedOrder.payment.balanceReceived ? `Completed (${selectedOrder.payment.balanceReceivedAmount})` : `Pending (${selectedOrder.payment.balanceDue})`],
              ].map(([label, val]) => (
                <div key={label} className="flex justify-between border-b border-cardBorder/60 py-1.5 last:border-0">
                  <span className="text-muted">{label}</span>
                  <span className="font-medium text-ink">{val}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-cardBorder p-4">
              <h4 className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-ink">
                <Image size={15} className="text-gold" />
                Payment Screenshot
              </h4>
              {selectedOrder.screenshots.length === 0 ? (
                <p className="text-xs text-muted">No payment screenshot uploaded yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedOrder.screenshots
                    .slice(0, 2)
                    .map((ss) => (
                      <div key={ss.id} className="rounded-xl border border-cardBorder bg-beige/60 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <div className="grid h-10 w-10 place-items-center rounded-lg bg-activeNav text-ink">
                              <IndianRupee size={16} />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-ink">{ss.title}</p>
                              <p className="text-[11px] text-muted">
                                {selectedOrder.payment.transactionId} · {selectedOrder.payment.method} · {ss.uploadedAt}
                              </p>
                            </div>
                          </div>
                          <StatusBadge status={selectedOrder.displayStatus} />
                        </div>
                        {ss.signedUrl && (
                          <img
                            src={ss.signedUrl}
                            alt={ss.title}
                            className="max-h-64 w-full rounded-lg border border-cardBorder bg-white object-contain"
                          />
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
