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
      <aside className={`fixed inset-y-0 left-0 z-40 flex h-dvh w-64 flex-col justify-between overflow-hidden border-r border-headerBorder bg-white p-3 lg:p-4 transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="min-h-0 flex-1 overflow-y-auto lg:overflow-visible">
          <div className="mb-1 flex items-center justify-between px-2 pb-2 pt-0.5 lg:mb-2 lg:pb-3 lg:pt-1">
            <img
              src={logo}
              alt="Memories 9"
              className="h-8 w-auto max-w-[160px] object-contain lg:h-10 lg:max-w-[180px]"
            />
            <button className="rounded-full p-1 hover:bg-beige lg:hidden" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
          </div>
          {groups.map((g) => (
            <div key={g} className="mb-1 lg:mb-2">
              <p className="px-3 pb-1 pt-2 text-[11px] font-medium tracking-wide text-muted lg:pb-1.5 lg:pt-4 lg:text-xs">{g}</p>
              <nav className="space-y-0.5">
                {NAV_ITEMS.filter((n) => n.group === g).map(({ path, label, icon: Icon }) => (
                  <NavLink
                    key={path} to={path} end={path === '/'}
                    onClick={() => onClose?.()}
                    className={({ isActive }) => `relative flex items-center gap-2.5 rounded-full px-3 py-1.5 text-[13px] leading-[18px] tracking-normal transition-colors lg:gap-3 lg:px-4 lg:py-2 ${isActive ? 'font-semibold text-[#252525]' : 'font-medium text-[#252525] hover:bg-[#F3E5D0]/70'}`}
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-[#F3E5D0] shadow-sm" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />}
                        <Icon size={16} className="relative z-10 flex-none text-[#252525]" />
                        <span className="relative z-10">{label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>

        <div className="mt-2 shrink-0 border-t border-headerBorder pt-2 lg:mt-4 lg:pt-3">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-[13px] font-medium text-danger transition-colors hover:bg-danger/10 lg:gap-3 lg:py-2.5 lg:text-sm"
          >
            <LogOut size={17} className="flex-none" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
