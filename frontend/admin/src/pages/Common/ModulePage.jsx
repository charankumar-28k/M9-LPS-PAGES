import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Plus } from 'lucide-react';
import { MODULES, STATUS_FLIP } from '../../data/modules.js';
import useLocalStorage from '../../hooks/useLocalStorage.js';
import { downloadCsv, toCsv } from '../../utils/csv.js';
import DataTable from '../../components/tables/DataTable.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import FilterDropdown from '../../components/common/FilterDropdown.jsx';
import Modal from '../../components/common/Modal.jsx';

// Generic CRUD page. Swap the localStorage hook for API calls (GET/POST/PATCH/DELETE) later.
export default function ModulePage({ moduleKey, hideTitle = false }) {
  const cfg = MODULES[moduleKey];
  const [rows, setRows] = useLocalStorage(cfg.storageKey || `m9_${moduleKey}`, cfg.rows);
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [filter, setFilter] = useState('All');
  const [modal, setModal] = useState(null); // { type: 'add' | 'view' | 'delete' | 'export', row? }
  const [form, setForm] = useState({});

  useEffect(() => { setQ(params.get('q') || ''); }, [params]);

  const statusKey = cfg.columns.find((c) => /Status/.test(c));
  const options = statusKey ? ['All', ...new Set(rows.map((r) => r[statusKey]))] : [];

  const filtered = useMemo(() => rows.filter((r) =>
    (!q || cfg.columns.some((c) => String(r[c]).toLowerCase().includes(q.toLowerCase()))) &&
    (filter === 'All' || r[statusKey] === filter)), [rows, q, filter, cfg, statusKey]);

  const close = () => setModal(null);
  const openAdd = () => { setForm(Object.fromEntries(cfg.columns.map((c) => [c, '']))); setModal({ type: 'add' }); };
  const save = () => {
    setRows([{ id: `${moduleKey}-${Date.now()}`, ...Object.fromEntries(cfg.columns.map((c) => [c, form[c]?.trim() || '-'])) }, ...rows]);
    close();
  };
  const remove = (id) => { setRows(rows.filter((r) => r.id !== id)); close(); };
  const flip = (id) => setRows(rows.map((r) => (r.id === id && statusKey ? { ...r, [statusKey]: STATUS_FLIP[r[statusKey]] || r[statusKey] } : r)));
  const csv = toCsv(cfg.columns, filtered);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        {!hideTitle ? (
          <div>
            <h1 className="text-2xl font-semibold">{cfg.title}</h1>
            <p className="mt-1 text-muted">{rows.length} records · search, filter, sort and manage.</p>
          </div>
        ) : (
          <p className="text-muted">{rows.length} {cfg.title.toLowerCase()} · search, filter, sort and manage.</p>
        )}
        {cfg.add && <button className="btn btn-primary" onClick={openAdd}><Plus size={16} />{cfg.add}</button>}
      </div>

      <div className="card p-5">
        <div className="mb-4 flex flex-wrap gap-3">
          <SearchBar className="min-w-[200px] flex-1" value={q} onChange={setQ} placeholder={`Search ${cfg.title.toLowerCase()}…`} />
          {statusKey && <FilterDropdown value={filter === 'All' ? 'All statuses' : filter} options={options} onChange={setFilter} />}
          <button className="btn" onClick={() => setModal({ type: 'export' })}><Download size={16} />Export report</button>
        </div>

        <DataTable
          key={`${q}-${filter}`}
          columns={cfg.columns}
          rows={filtered}
          renderActions={(row) => (
            <>
              <button className="btn btn-sm" onClick={() => setModal({ type: 'view', row })}>View</button>
              {cfg.download && <button className="btn btn-sm" onClick={() => downloadCsv(row.Report, toCsv(cfg.columns, [row]))}>Download</button>}
              {statusKey && !cfg.readOnly && <button className="btn btn-sm" onClick={() => flip(row.id)}>Toggle status</button>}
              {!cfg.readOnly && <button className="btn btn-sm text-danger" onClick={() => setModal({ type: 'delete', row })}>Delete</button>}
            </>
          )}
        />
      </div>

      <Modal
        open={modal?.type === 'add'} title={cfg.add || ''} onClose={close}
        footer={<><button className="btn" onClick={close}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></>}
      >
        <div className="space-y-3">
          {cfg.columns.map((c) => (
            <label key={c} className="block text-xs text-muted">{c}
              <input className="input mt-1" value={form[c] || ''} onChange={(e) => setForm({ ...form, [c]: e.target.value })} />
            </label>
          ))}
        </div>
      </Modal>

      <Modal open={modal?.type === 'view'} title="Details" onClose={close} footer={<button className="btn btn-primary" onClick={close}>Close</button>}>
        {modal?.row && cfg.columns.map((c) => (
          <div key={c} className="flex justify-between border-b border-cardBorder/60 py-2.5 last:border-0"><span className="text-muted">{c}</span><b className="font-medium">{modal.row[c]}</b></div>
        ))}
      </Modal>

      <Modal
        open={modal?.type === 'delete'} title="Delete record?" onClose={close}
        footer={<><button className="btn" onClick={close}>Cancel</button><button className="btn btn-danger" onClick={() => remove(modal.row.id)}>Delete</button></>}
      >
        <p className="text-muted">This removes the record from this demo. It cannot be undone.</p>
      </Modal>

      <Modal
        open={modal?.type === 'export'} title="Export report" onClose={close}
        footer={<><button className="btn" onClick={close}>Cancel</button><button className="btn btn-primary" onClick={() => { downloadCsv(moduleKey, csv); close(); }}><Download size={16} />Download CSV</button></>}
      >
        <p className="mb-3 text-muted">{filtered.length} rows match your current filters.</p>
        <textarea readOnly className="input h-36 text-xs" value={csv} />
      </Modal>
    </div>
  );
}
