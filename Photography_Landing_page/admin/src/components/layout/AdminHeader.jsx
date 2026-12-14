import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, Search } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { NAV_ITEMS } from '../../data/navigation.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useClickOutside from '../../hooks/useClickOutside.js';
import NotificationPanel from './NotificationPanel.jsx';
import Modal from '../common/Modal.jsx';

export default function AdminHeader({ onMenu }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);
  const [signOut, setSignOut] = useState(false);
  const ref = useRef(null);
  useClickOutside(ref, () => setMenu(false));

  const current = NAV_ITEMS.find((n) => n.path === pathname) || NAV_ITEMS[0];
  const searchable = ['/', '/settings'].includes(pathname) ? '/users' : pathname;

  const submit = (e) => {
    e.preventDefault();
    navigate(`${searchable}?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-headerBorder bg-white px-4 sm:px-8">
      <button className="rounded-full p-2 hover:bg-beige lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs text-muted">Admin / {current.label}</p>
        <h2 className="truncate text-[15px] font-semibold">{current.label}</h2>
      </div>
      <form onSubmit={submit} className="hidden items-center gap-2 rounded-full border border-cardBorder bg-beige px-3.5 py-2 text-muted focus-within:border-gold md:flex">
        <Search size={16} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search records…" className="w-44 bg-transparent text-sm text-ink outline-none" />
      </form>
      <NotificationPanel />
      <div ref={ref} className="relative">
        <button className="flex items-center gap-2.5 text-left" onClick={() => setMenu((m) => !m)}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gold text-xs font-semibold text-white">AD</span>
          <span className="hidden sm:block"><span className="block font-medium leading-tight">{user?.name || 'Admin User'}</span><span className="block text-xs text-muted">{user?.role || 'Super Admin'}</span></span>
          <ChevronDown size={14} className="hidden text-muted sm:block" />
        </button>
        <AnimatePresence>
          {menu && (
            <motion.div
              initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}
              className="absolute right-0 z-40 mt-2 w-48 rounded-card border border-cardBorder bg-white p-1.5 shadow-lg"
            >
              {[['My Profile', () => navigate('/settings')], ['Account Settings', () => navigate('/settings')], ['Sign Out', () => setSignOut(true)]].map(([label, fn]) => (
                <button key={label} className="w-full rounded-lg px-3 py-2 text-left hover:bg-beige" onClick={() => { setMenu(false); fn(); }}>{label}</button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Modal
        open={signOut}
        title="Sign out"
        onClose={() => setSignOut(false)}
        footer={
          <>
            <button className="btn" onClick={() => setSignOut(false)}>Cancel</button>
            <button
              className="btn btn-primary"
              onClick={() => {
                setSignOut(false);
                logout();
                navigate('/login', { replace: true });
              }}
            >
              Sign out
            </button>
          </>
        }
      >
        <p className="text-muted">Are you sure you want to sign out of the admin dashboard?</p>
      </Modal>
    </header>
  );
}
