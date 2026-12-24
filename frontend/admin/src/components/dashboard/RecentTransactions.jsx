import { useNavigate } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge.jsx';

export default function RecentTransactions({ rows }) {
  const navigate = useNavigate();
  const heads = ['Transaction ID', 'Customer', 'Business', 'Amount', 'Method', 'Date', 'Status', ''];
  if (!rows?.length) {
    return <p className="py-6 text-center text-sm text-muted">No recent transactions recorded yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr>{heads.map((h) => <th key={h} className="border-b border-cardBorder px-3 py-2.5 text-xs font-medium text-muted">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id} className="hover:bg-beige">
              <td className="border-b border-cardBorder/60 px-3 py-3">{t.id}</td>
              <td className="border-b border-cardBorder/60 px-3 py-3">{t.customer}</td>
              <td className="border-b border-cardBorder/60 px-3 py-3">{t.business}</td>
              <td className="border-b border-cardBorder/60 px-3 py-3 font-medium">{t.amount}</td>
              <td className="border-b border-cardBorder/60 px-3 py-3">{t.method}</td>
              <td className="border-b border-cardBorder/60 px-3 py-3">{t.date}</td>
              <td className="border-b border-cardBorder/60 px-3 py-3"><StatusBadge status={t.status} /></td>
              <td className="border-b border-cardBorder/60 px-3 py-3"><button className="btn btn-sm" onClick={() => navigate('/payments')}>View</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
