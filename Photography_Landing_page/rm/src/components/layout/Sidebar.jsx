import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CalendarCheck,
  CheckSquare,
  ClipboardCheck,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  PackagePlus,
  PhoneForwarded,
  Settings,
  Truck,
  User,
  Users,
  X,
} from 'lucide-react';
import logoImg from '../../assets/logo.png';
import { useApp } from '../../context/AppContext';
import { getDashboardPathForRole, useAuth } from '../../context/AuthContext';

const navLinkClass = ({ isActive }) =>
  `flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full transition-all duration-state-change ease-state-change ${isActive
    ? 'bg-[#F3E5D0] text-[#252525] font-semibold shadow-sm'
    : 'text-[#252525] hover:bg-[#F3E5D0] hover:translate-x-1'
  }`;

export default function Sidebar({ isOpen, onClose }) {
  const { unreadCount, pmUnreadCount, showToast } = useApp();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isPm = user?.role === 'PM';
  const dashboardPath = getDashboardPathForRole(user?.role);
  const badgeCount = isPm ? pmUnreadCount : unreadCount;

  const handleLogout = () => {
    onClose();
    logout();
    showToast('Signed out of Memories 9 CRM');
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 bg-dark-brown/40 z-30 lg:hidden"
        />
      )}

      {/* Fixed Left Sidebar */}
      <aside
        id="app-sidebar"
        className={`fixed lg:sticky top-0 left-0 z-40 w-64 shrink-0 h-screen overflow-y-auto self-start bg-white border-r-2 border-[#EAE5DC] flex flex-col justify-between p-gutter-md transform transition-transform duration-surface-enter ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
      >
        <div className="flex flex-col gap-gutter-lg">
          {/* Brand Header */}
          <div className="flex items-center justify-between px-gutter-sm pt-gutter-xs">
            <NavLink
              to={dashboardPath}
              onClick={onClose}
              className="flex items-center justify-center w-full py-1"
            >
              <img
                src={logoImg}
                alt="Memories 9"
                className="h-14 w-auto max-w-[180px] object-contain"
              />
            </NavLink>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="lg:hidden p-gutter-xs rounded-full text-dark-brown hover:bg-champagne-gold-tint"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Role-Isolated Navigation Menu (RM hides PM completely; PM hides RM completely) */}
          <nav aria-label="Primary Navigation" className="flex flex-col gap-gutter-xs">
            <NavLink to={dashboardPath} end onClick={onClose} className={navLinkClass}>
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span className="font-label text-label-md">
                {isPm ? 'PM Dashboard' : 'Dashboard Overview'}
              </span>
            </NavLink>

            {isPm ? (
              <>
                <NavLink to="/pm-orders" onClick={onClose} className={navLinkClass}>
                  <Package className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Product Orders</span>
                </NavLink>

                <NavLink to="/pm-production" onClick={onClose} className={navLinkClass}>
                  <ClipboardCheck className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Production &amp; QC</span>
                </NavLink>

                <NavLink to="/pm-deliveries" onClick={onClose} className={navLinkClass}>
                  <Truck className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Deliveries &amp; Dispatch</span>
                </NavLink>

                <NavLink to="/pm-catalog" onClick={onClose} className={navLinkClass}>
                  <PackagePlus className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Add Services &amp; Product</span>
                </NavLink>

                <NavLink to="/pm-analytics" onClick={onClose} className={navLinkClass}>
                  <BarChart3 className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Analytics &amp; Reports</span>
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/my-enquiries" onClick={onClose} className={navLinkClass}>
                  <Inbox className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Assigned Enquiries</span>
                </NavLink>

                <NavLink to="/quotations" onClick={onClose} className={navLinkClass}>
                  <FileText className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Quotations</span>
                </NavLink>

                <NavLink to="/follow-ups" onClick={onClose} className={navLinkClass}>
                  <PhoneForwarded className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Customer Management</span>
                </NavLink>

                <NavLink to="/bookings" onClick={onClose} className={navLinkClass}>
                  <CalendarCheck className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Booking Management</span>
                </NavLink>

                <NavLink to="/customers" onClick={onClose} className={navLinkClass}>
                  <Users className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">All Customers</span>
                </NavLink>

                <NavLink to="/communications" onClick={onClose} className={navLinkClass}>
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Communication History</span>
                </NavLink>

                <NavLink to="/tasks" onClick={onClose} className={navLinkClass}>
                  <CheckSquare className="w-4 h-4 shrink-0" />
                  <span className="font-label text-label-md">Tasks &amp; Reminders</span>
                </NavLink>
              </>
            )}

            <NavLink
              to="/notifications"
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded-full transition-all duration-state-change ${isActive
                  ? 'bg-[#F3E5D0] text-[#252525] font-semibold shadow-sm'
                  : 'text-[#252525] hover:bg-[#F3E5D0] hover:translate-x-1'
                }`
              }
            >
              <span className="flex items-center gap-gutter-sm">
                <Bell className="w-4 h-4 shrink-0" />
                <span className="font-label text-label-md">Notifications</span>
              </span>
              {badgeCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full bg-danger text-light-surface-container font-label text-label-sm tabular-nums">
                  {badgeCount}
                </span>
              )}
            </NavLink>

            {!isPm && (
              <NavLink to="/reports" onClick={onClose} className={navLinkClass}>
                <BarChart3 className="w-4 h-4 shrink-0" />
                <span className="font-label text-label-md">Reports &amp; Analytics</span>
              </NavLink>
            )}

            <div className="my-gutter-xs border-t border-[#EAE5DC]" />

            <NavLink to="/profile" onClick={onClose} className={navLinkClass}>
              <User className="w-4 h-4 shrink-0" />
              <span className="font-label text-label-md">My Profile</span>
            </NavLink>

            <NavLink to="/settings" onClick={onClose} className={navLinkClass}>
              <Settings className="w-4 h-4 shrink-0" />
              <span className="font-label text-label-md">Settings</span>
            </NavLink>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full text-on-danger-tint hover:bg-danger-tint transition-colors duration-state-change w-full text-left"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="font-label text-label-md">Logout</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-gutter-md mt-gutter-lg border-t border-[#EAE5DC] text-center">
          <p className="font-body text-body-sm text-[#6B7280]">
            Because every moment matters...
          </p>
        </div>
      </aside>
    </>
  );
}
