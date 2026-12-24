import { motion } from 'framer-motion';
import { inr, num } from '../../utils/format.js';

export default function BusinessPerformance({ items }) {
  if (!items?.length) {
    return <p className="py-6 text-center text-sm text-muted">No service category data recorded yet.</p>;
  }
  return (
    <ul className="divide-y divide-cardBorder/60">
      {items.map((b, i) => (
        <li key={b.name} className="py-3 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <p className="font-medium">{b.name}</p>
            <p className="text-xs text-muted">{num(b.bookings)} bookings · {inr(b.revenue)}</p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-beige">
            <motion.div
              className="h-full rounded-full bg-gold"
              initial={{ width: 0 }} animate={{ width: `${b.performance}%` }}
              transition={{ duration: 1.1, delay: 0.5 + i * 0.1, ease: 'easeOut' }}
            />
          </div>
          <p className="mt-1 text-xs text-muted">{b.performance}% performance</p>
        </li>
      ))}
    </ul>
  );
}
