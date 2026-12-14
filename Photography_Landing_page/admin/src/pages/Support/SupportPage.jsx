import { useMemo, useState } from 'react';
import { Download, Eye, LifeBuoy, Plus, Trash2, User } from 'lucide-react';
import { MODULES, STATUS_FLIP } from '../../data/modules.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';

export default function SupportPage() {
  const cfg = MODULES.support;
  const [rows, setRows] = useLocalStorage('m9_support', cfg.rows);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modal, setModal] = useState(null); // { type: 'add' | 'view' | 'delete', row? }
  const [form, setForm] = useState({ Ticket: '', Subject: '', Priority: 'Medium', 'Assigned To': '', Status: 'Open' });

  const statuses = useMemo(() => ['All', ...new Set(rows.map((r) => r.Status))], [rows]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesQuery =
        !query ||
        cfg.columns.some((c) => String(r[c] || '').toLowerCase().includes(query));
      const matchesStatus = statusFilter === 'All' || r.Status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [rows, q, statusFilter, cfg.columns]);

  const close = () => setModal(null);

  const openAdd = () => {
    setForm({
      Ticket: `TCK-${1030 + rows.length}`,
      Subject: '',
      Priority: 'Medium',
      'Assigned To': '',
      Status: 'Open',
    });
    setModal({ type: 'add' });
  };

  const saveTicket = (e) => {
    e.preventDefault();
    if (!form.Subject.trim()) return;
    setRows((prev) => [
      {
        id: `support-${Date.now()}`,
        Ticket: form.Ticket.trim() || `TCK-${Date.now()}`,
        Subject: form.Subject.trim(),
        Priority: form.Priority,
        'Assigned To': form['Assigned To'].trim() || 'Unassigned',
        Status: form.Status,
      },
      ...prev,
    ]);
    close();
  };

  const toggleStatus = (id) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, Status: STATUS_FLIP[r.Status] || r.Status } : r))
    );
  };

  const removeTicket = (id) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
    close();
  };

  const exportReport = () => {
    downloadCsv('support-complaints', toCsv(cfg.columns, filtered));
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{cfg.title}</h1>
          <p className="mt-1 text-muted">{rows.length} tickets · search, filter and manage in box view.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} />
          {cfg.add}
        </button>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBar
          className="min-w-[220px] flex-1"
          value={q}
          onChange={setQ}
          placeholder="Search ticket, subject, priority or assignee…"
        />
        <FilterDropdown
          value={statusFilter === 'All' ? 'All statuses' : statusFilter}
          options={statuses}
          onChange={setStatusFilter}
        />
        <button type="button" className="btn" onClick={exportReport}>
          <Download size={15} />
          Export report
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">No support tickets match your search or filter.</div>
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

                <div className="mt-3 flex items-center gap-2 rounded-xl bg-beige px-3 py-2 text-xs text-muted">
                  <User size={13} className="flex-none" />
                  <span>Assigned To: <strong className="font-medium text-ink">{row['Assigned To']}</strong></span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-1.5 border-t border-cardBorder/60 pt-3">
                <button type="button" className="btn btn-sm flex-1 justify-center" onClick={() => setModal({ type: 'view', row })}>
                  <Eye size={13} />
                  View
                </button>
                <button type="button" className="btn btn-sm flex-1 justify-center" onClick={() => toggleStatus(row.id)}>
                  Toggle status
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${row.Ticket}`}
                  className="btn btn-sm text-danger"
                  onClick={() => setModal({ type: 'delete', row })}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Ticket Modal */}
      <Modal
        open={modal?.type === 'add'}
        title={cfg.add}
        onClose={close}
        footer={
          <>
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <button type="submit" form="new-ticket-form" className="btn btn-primary">Save Ticket</button>
          </>
        }
      >
        <form id="new-ticket-form" onSubmit={saveTicket} className="space-y-3">
          <label className="block text-xs font-medium text-muted">
            Ticket ID
            <input
              className="input mt-1"
              value={form.Ticket}
              onChange={(e) => setForm({ ...form, Ticket: e.target.value })}
            />
          </label>
          <label className="block text-xs font-medium text-muted">
            Subject
            <input
              required
              className="input mt-1"
              value={form.Subject}
              onChange={(e) => setForm({ ...form, Subject: e.target.value })}
              placeholder="Enter issue or complaint subject"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-muted">
              Priority
              <select
                className="input mt-1"
                value={form.Priority}
                onChange={(e) => setForm({ ...form, Priority: e.target.value })}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </label>
            <label className="block text-xs font-medium text-muted">
              Status
              <select
                className="input mt-1"
                value={form.Status}
                onChange={(e) => setForm({ ...form, Status: e.target.value })}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </label>
          </div>
          <label className="block text-xs font-medium text-muted">
            Assigned To
            <input
              className="input mt-1"
              value={form['Assigned To']}
              onChange={(e) => setForm({ ...form, 'Assigned To': e.target.value })}
              placeholder="Assignee name"
            />
          </label>
        </form>
      </Modal>

      {/* View Ticket Modal */}
      <Modal
        open={modal?.type === 'view'}
        title={modal?.row ? `${modal.row.Ticket} — Ticket Details` : 'Ticket Details'}
        onClose={close}
        footer={<button type="button" className="btn btn-primary" onClick={close}>Close</button>}
      >
        {modal?.row && (
          <div className="space-y-2">
            {cfg.columns.map((c) => (
              <div key={c} className="flex justify-between border-b border-cardBorder/60 py-2.5 text-sm last:border-0">
                <span className="text-muted">{c}</span>
                <b className="font-medium text-ink">{modal.row[c]}</b>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Delete Ticket Modal */}
      <Modal
        open={modal?.type === 'delete'}
        title="Delete ticket?"
        onClose={close}
        footer={
          <>
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={() => removeTicket(modal.row.id)}>Delete</button>
          </>
        }
      >
        <p className="text-muted">
          Are you sure you want to delete ticket <b>{modal?.row?.Ticket}</b>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
