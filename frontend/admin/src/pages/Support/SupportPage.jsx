import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, Eye, LifeBuoy, User } from 'lucide-react';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import { supabase } from '../../lib/supabaseClient.js';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient.js';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

const SUPPORT_COLUMNS = ['Ticket', 'Customer', 'Subject', 'Priority', 'Assigned To', 'Status'];

export default function SupportPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modal, setModal] = useState(null);

  const loadTickets = useCallback(async () => {
    try {
      const res = await apiFetch('/api/admin/support-tickets');
      const mapped = (res?.tickets || []).map((t) => ({
        id: t.id,
        Ticket: t.ticket_number || t.id,
        Customer: t.customerName || 'Customer',
        Subject: t.subject,
        Message: t.message,
        Priority: t.priority,
        'Assigned To': t.assignedToName || 'Unassigned',
        Status: t.status,
      }));
      setRows(mapped);
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const statuses = useMemo(() => ['All', 'Open', 'In Progress', 'Resolved', 'Closed'], []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesQuery =
        !query ||
        SUPPORT_COLUMNS.some((c) => String(r[c] || '').toLowerCase().includes(query));
      const matchesStatus = statusFilter === 'All' || r.Status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [rows, q, statusFilter]);

  const close = () => setModal(null);

  const updateTicketStatus = async (id, nextStatus) => {
    await apiFetch(`/api/admin/support-tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    }).catch(() => {});
    await loadTickets();
  };

  const exportReport = () => {
    downloadCsv('support-complaints', toCsv(SUPPORT_COLUMNS, filtered));
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Support &amp; Complaints</h1>
          <p className="mt-1 text-muted">{rows.length} tickets · search, filter and manage customer support requests.</p>
        </div>
        <button type="button" className="btn" onClick={exportReport}>
          <Download size={15} />
          Export report
        </button>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBar
          className="min-w-[220px] flex-1"
          value={q}
          onChange={setQ}
          placeholder="Search ticket, customer, subject, or priority…"
        />
        <FilterDropdown
          value={statusFilter === 'All' ? 'All statuses' : statusFilter}
          options={statuses}
          onChange={setStatusFilter}
        />
      </div>

      {loading ? (
        <div className="card p-10 text-center text-muted">Loading support tickets...</div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">No support tickets found.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((row) => (
            <div key={row.id} className="card flex flex-col justify-between p-5">
              <div>
                <div className="mb-3 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted">
                    <LifeBuoy size={14} className="text-gold" />
                    <span>{row.Ticket}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={row.Priority} />
                    <StatusBadge status={row.Status} />
                  </div>
                </div>

                <h3 className="text-base font-semibold text-ink">{row.Subject}</h3>
                <p className="mt-1 text-xs text-muted line-clamp-2">{row.Message}</p>

                <div className="mt-3 flex items-center gap-2 rounded-xl bg-beige px-3 py-2 text-xs text-muted">
                  <User size={13} className="flex-none" />
                  <span>{row.Customer} · {row['Assigned To']}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-cardBorder/60 pt-3">
                <button type="button" className="btn btn-sm" onClick={() => setModal({ type: 'view', row })}>
                  <Eye size={13} />
                  View
                </button>
                {row.Status !== 'Resolved' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => updateTicketStatus(row.id, row.Status === 'Open' ? 'In Progress' : 'Resolved')}
                  >
                    {row.Status === 'Open' ? 'Mark In Progress' : 'Resolve'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modal?.type === 'view'}
        title={modal?.row ? `${modal.row.Ticket} — ${modal.row.Subject}` : 'Ticket Details'}
        onClose={close}
        footer={<button className="btn btn-primary" onClick={close}>Close</button>}
      >
        {modal?.row && (
          <div className="space-y-3 text-xs">
            <p><strong className="text-ink">Customer:</strong> {modal.row.Customer}</p>
            <p><strong className="text-ink">Priority:</strong> {modal.row.Priority} · <strong className="text-ink">Status:</strong> {modal.row.Status}</p>
            <div className="rounded-lg bg-beige p-3 text-ink">{modal.row.Message}</div>
          </div>
        )}
      </Modal>
    </div>
  );
}
