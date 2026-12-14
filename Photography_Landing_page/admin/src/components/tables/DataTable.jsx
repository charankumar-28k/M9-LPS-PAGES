import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import StatusBadge from '../common/StatusBadge.jsx';

const BADGE_COLUMN = /Status|Priority/;

export default function DataTable({ columns, rows, renderActions, pageSize = 6 }) {
  const [sort, setSort] = useState({ key: null, dir: 1 });
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    if (!sort.key) return rows;
    return [...rows].sort((a, b) =>
      String(a[sort.key]).localeCompare(String(b[sort.key]), undefined, { numeric: true }) * sort.dir);
  }, [rows, sort]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = sorted.slice(current * pageSize, current * pageSize + pageSize);

  const toggleSort = (key) => setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }));

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c} onClick={() => toggleSort(c)} className="cursor-pointer select-none whitespace-nowrap border-b border-cardBorder px-3 py-2.5 text-xs font-medium text-muted">
                  <span className="inline-flex items-center gap-1">
                    {c}
                    {sort.key === c && (sort.dir > 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                  </span>
                </th>
              ))}
              {renderActions && <th className="border-b border-cardBorder px-3 py-2.5 text-xs font-medium text-muted">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="hover:bg-beige">
                {columns.map((c) => (
                  <td key={c} className="whitespace-nowrap border-b border-cardBorder/60 px-3 py-3">
                    {BADGE_COLUMN.test(c) ? <StatusBadge status={row[c]} /> : row[c]}
                  </td>
                ))}
                {renderActions && <td className="whitespace-nowrap border-b border-cardBorder/60 px-3 py-3"><div className="flex gap-1.5">{renderActions(row)}</div></td>}
              </tr>
            ))}
            {!visible.length && (
              <tr><td colSpan={columns.length + 1} className="px-3 py-10 text-center text-muted">No records match your filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <span>Showing {sorted.length ? current * pageSize + 1 : 0}–{Math.min(sorted.length, current * pageSize + pageSize)} of {sorted.length}</span>
        <div className="flex items-center gap-2">
          <button className="btn btn-sm" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
          <span>Page {current + 1} of {pages}</span>
          <button className="btn btn-sm" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
        </div>
      </div>
    </>
  );
}
