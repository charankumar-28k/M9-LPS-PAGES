import { useMemo, useState } from 'react';
import { CreditCard, Download, Eye, Image, IndianRupee, Receipt } from 'lucide-react';
import { INITIAL_ORDERS } from '../../data/orders.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';

function normalizePaymentOrder(order) {
  const p = order.payment || {};
  const totalAmount = p.totalAmount || order.budget || '₹0';
  const advancePaid = p.advancePaid || '₹0';
  const balanceReceived = Boolean(p.balanceReceived);
  const hasAdvance = advancePaid !== '₹0' && p.paymentStatus !== 'Pending';
  const displayStatus = balanceReceived ? 'Completed' : hasAdvance ? 'Advance Paid' : 'Pending';

  return {
    ...order,
    payment: {
      totalAmount,
      advancePaid,
      balanceDue: p.balanceDue || totalAmount,
      balanceReceivedAmount: p.balanceReceivedAmount || '₹0',
      balanceReceived,
      method: p.method || 'UPI',
      transactionId: p.transactionId || `TXN-${order.orderId.replace('ORD-', '')}`,
      paymentStatus: p.paymentStatus || 'Pending',
    },
    displayStatus,
    screenshots: order.screenshots || [
      { id: `ss-${order.id}`, title: 'Payment Receipt Screenshot', uploadedAt: order.eventDate, type: 'Payment Proof' },
    ],
  };
}

export default function PaymentsPage() {
  const [orders] = useLocalStorage('m9_user_orders', INITIAL_ORDERS);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const paymentRecords = useMemo(() => orders.map(normalizePaymentOrder), [orders]);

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
              <div className="space-y-2">
                {selectedOrder.screenshots
                  .filter((s) => s.type === 'Payment Proof' || selectedOrder.screenshots.length > 0)
                  .slice(0, 2)
                  .map((ss) => (
                    <div key={ss.id} className="rounded-xl border border-cardBorder bg-beige/60 p-3">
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
