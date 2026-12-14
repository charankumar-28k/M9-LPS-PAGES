import CountUp from 'react-countup';
import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { fadeUp } from '../../utils/motion.js';
import { inr, num } from '../../utils/format.js';

const ACCENTS = {
  blue: { card: '!bg-info/10 border-info/25 border-t-[3px] border-t-info', icon: 'border-info/30 bg-white/80 text-info' },
  orange: { card: '!bg-warning/10 border-warning/25 border-t-[3px] border-t-warning', icon: 'border-warning/30 bg-white/80 text-warning' },
  green: { card: '!bg-success/10 border-success/25 border-t-[3px] border-t-success', icon: 'border-success/30 bg-white/80 text-success' },
  default: { card: '', icon: 'border-cardBorder bg-beige text-gold' },
};

export default function StatCard({ title, value, growth, icon: Icon, currency = false, accent = 'default', comparison = 'vs previous period' }) {
  const up = growth >= 0;
  const theme = ACCENTS[accent] || ACCENTS.default;
  return (
    <motion.div variants={fadeUp} whileHover={{ y: -3 }} className={`card group flex items-start gap-4 p-5 ${theme.card}`}>
      <div className={`grid h-11 w-11 flex-none place-items-center rounded-full border transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${theme.icon}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-muted">{title}</p>
        <p className="my-0.5 text-2xl font-semibold">
          <CountUp end={Math.round(value)} duration={1.4} formattingFn={currency ? inr : num} preserveValue />
        </p>
        <p className={`flex items-center gap-1 text-xs font-medium ${up ? 'text-success' : 'text-danger'}`}>
          {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {up ? '+' : ''}{growth}% <span className="font-normal text-muted">{comparison}</span>
        </p>
      </div>
    </motion.div>
  );
}
