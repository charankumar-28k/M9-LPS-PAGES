import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import useClickOutside from '../../hooks/useClickOutside.js';

export default function FilterDropdown({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useClickOutside(ref, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button className="btn" onClick={() => setOpen((o) => !o)}>
        {value}
        <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-30 mt-2 min-w-[180px] rounded-card border border-cardBorder bg-white p-1.5 shadow-lg"
          >
            {options.map((o) => (
              <li key={o}>
                <button
                  onClick={() => { onChange(o); setOpen(false); }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-beige"
                >
                  {o}{o === value && <Check size={14} className="text-gold" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
