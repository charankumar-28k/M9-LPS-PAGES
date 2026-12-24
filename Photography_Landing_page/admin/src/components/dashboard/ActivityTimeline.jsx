import { motion } from 'framer-motion';
import StatusBadge from '../common/StatusBadge.jsx';

export default function ActivityTimeline({ items }) {
  if (!items?.length) {
    return <p className="py-6 text-center text-sm text-muted">No recent activity recorded yet.</p>;
  }
  return (
    <ol className="ml-1.5 border-l-2 border-cardBorder">
      {items.map((a, i) => (
        <motion.li
          key={`${a.title}-${i}`} className="relative pb-5 pl-5 last:pb-0"
          initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.1 }}
        >
          <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-white" style={{ background: a.color }} />
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium">{a.title}</p>
            <StatusBadge status={a.status} />
          </div>
          <p className="text-xs text-muted">{a.detail} · {a.time}</p>
        </motion.li>
      ))}
    </ol>
  );
}
