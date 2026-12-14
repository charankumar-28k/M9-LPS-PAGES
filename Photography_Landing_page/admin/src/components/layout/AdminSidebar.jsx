import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, X } from 'lucide-react';
import { NAV_ITEMS } from '../../data/navigation.js';
import { useAuth } from '../../context/AuthContext.jsx';
import logo from '../../assets/logo.png';

export default function AdminSidebar({ open, onClose }) {
  const groups = [...new Set(NAV_ITEMS.map((n) => n.group))];
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/25 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col justify-between overflow-y-auto border-r border-headerBorder bg-white p-4 transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div>
          <div className="mb-2 flex items-center justify-between px-2 pb-3 pt-1">
            <img
              src={logo}
              alt="Memories 9"
              className="h-10 w-auto max-w-[180px] object-contain"
            />
            <button className="rounded-full p-1 hover:bg-beige lg:hidden" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
          </div>
          {groups.map((g) => (
            <div key={g} className="mb-2">
              <p className="px-3 pb-1.5 pt-4 text-xs font-medium tracking-wide text-muted">{g}</p>
              <nav className="space-y-0.5">
                {NAV_ITEMS.filter((n) => n.group === g).map(({ path, label, icon: Icon }) => (
                  <NavLink
                    key={path} to={path} end={path === '/'}
                    className={({ isActive }) => `relative flex items-center gap-3 rounded-full px-3 py-2.5 transition-colors ${isActive ? 'font-medium text-[#252525]' : 'text-muted hover:bg-beige hover:text-ink'}`}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-activeNav" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />}
                        <Icon size={18} className="relative z-10 flex-none" />
                        <span className="relative z-10">{label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-headerBorder pt-3">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-sm font-medium text-danger transition-colors hover:bg-danger/10"
          >
            <LogOut size={18} className="flex-none" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
