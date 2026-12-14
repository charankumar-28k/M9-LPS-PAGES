import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useClickOutside from '../../hooks/useClickOutside.js';

const INITIAL = [
  { id: 1, title: 'New business registered', meta: 'Bloom Events · 5 min ago', read: false },
  { id: 2, title: 'Payment received', meta: '₹24,500 · 22 min ago', read: false },
  { id: 3, title: 'Support ticket escalated', meta: 'TCK-1042 · 1 hr ago', read: true },
];

export default function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(INITIAL);
  const ref = useRef(null);
  const navigate = useNavigate();
  useClickOutside(ref, () => setOpen(false));
  const unread = items.filter((i) => !i.read).length;

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label="Notifications" className="relative rounded-full p-2 hover:bg-beige">
        <Bell size={20} />
        {unread > 0 && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-danger" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}
            className="absolute right-0 z-40 mt-2 w-72 rounded-card border border-cardBorder bg-white p-2 shadow-lg"
          >
            <div className="flex items-center justify-between px-2 py-1.5">
              <p className="font-semibold">Notifications</p>
              <button className="text-xs text-gold" onClick={() => setItems((l) => l.map((i) => ({ ...i, read: true })))}>Mark all read</button>
            </div>
            {items.map((n) => (
              <div key={n.id} className="flex gap-2 rounded-lg px-2 py-2 hover:bg-beige">
                <span className={`mt-1.5 h-2 w-2 flex-none rounded-full ${n.read ? 'bg-transparent' : 'bg-gold'}`} />
                <div><p className="font-medium">{n.title}</p><p className="text-xs text-muted">{n.meta}</p></div>
              </div>
            ))}
            <button className="mt-1 w-full rounded-lg py-2 text-center text-gold hover:bg-beige" onClick={() => { setOpen(false); navigate('/notifications'); }}>
              View all notifications
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
