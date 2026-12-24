import { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock, Download, Eye, Shield } from 'lucide-react';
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

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedLog, setSelectedLog] = useState(null);

  const loadLogs = useCallback(async () => {
    try {
      const res = await apiFetch('/api/admin/activity-logs');
      setLogs(res?.logs || []);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const roles = useMemo(() => ['All', 'admin', 'rm', 'pm', 'customer', 'system'], []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return logs.filter((l) => {
      const matchesQuery =
        !query ||
        (l.actorName || '').toLowerCase().includes(query) ||
        (l.action || '').toLowerCase().includes(query) ||
        (l.table_name || '').toLowerCase().includes(query);
      const matchesRole = roleFilter === 'All' || l.actor_role === roleFilter;
      return matchesQuery && matchesRole;
    });
  }, [logs, q, roleFilter]);

  const exportCsv = () => {
    const cols = ['Timestamp', 'Actor', 'Role', 'Action', 'Table', 'Record ID'];
    const rows = filtered.map((l) => ({
      Timestamp: l.created_at || '',
      Actor: l.actorName || 'System',
      Role: l.actor_role || '',
      Action: l.action || '',
      Table: l.table_name || '',
      'Record ID': l.record_id || '',
    }));
    downloadCsv('audit-activity-logs', toCsv(cols, rows));
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Activity Logs</h1>
          <p className="mt-1 text-muted">Append-only audit trail of staff provisioning, assignments, and platform mutations.</p>
        </div>
        <button className="btn" onClick={exportCsv}>
          <Download size={15} />
          Export CSV
        </button>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchBar
          className="min-w-[220px] flex-1"
          value={q}
          onChange={setQ}
          placeholder="Search actor, action, or table…"
        />
        <FilterDropdown
          value={roleFilter === 'All' ? 'All roles' : roleFilter}
          options={roles}
          onChange={setRoleFilter}
        />
      </div>

      {loading ? (
        <div className="card p-10 text-center text-muted">Loading activity logs...</div>
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center text-muted">No audit activity recorded yet.</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-cardBorder bg-beige/60 text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Actor</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Resource</th>
                <th className="px-4 py-3 font-medium text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cardBorder">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-beige/30">
                  <td className="px-4 py-3 text-xs text-muted whitespace-nowrap">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} />
                      {l.created_at ? new Date(l.created_at).toLocaleString('en-IN') : ''}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-ink">{l.actorName}</td>
                  <td className="px-4 py-3"><StatusBadge status={l.actor_role || 'system'} /></td>
                  <td className="px-4 py-3 font-mono text-xs text-ink">{l.action}</td>
                  <td className="px-4 py-3 text-xs text-muted">{l.table_name}</td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" className="btn btn-sm" onClick={() => setSelectedLog(l)}>
                      <Eye size={13} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(selectedLog)}
        title={selectedLog ? `Audit Event — ${selectedLog.action}` : 'Audit Event'}
        onClose={() => setSelectedLog(null)}
        footer={<button className="btn btn-primary" onClick={() => setSelectedLog(null)}>Close</button>}
      >
        {selectedLog && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2 text-muted">
              <Shield size={14} className="text-gold" />
              <span>Actor: <strong className="text-ink">{selectedLog.actorName}</strong> ({selectedLog.actor_role})</span>
            </div>
            <p className="text-muted">Table: <strong className="text-ink">{selectedLog.table_name}</strong> · Record: <span className="font-mono">{selectedLog.record_id || '—'}</span></p>
            <pre className="max-h-60 overflow-auto rounded-lg bg-beige p-3 font-mono text-[11px] text-ink">
              {JSON.stringify(selectedLog.new_data || {}, null, 2)}
            </pre>
          </div>
        )}
      </Modal>
    </div>
  );
}
