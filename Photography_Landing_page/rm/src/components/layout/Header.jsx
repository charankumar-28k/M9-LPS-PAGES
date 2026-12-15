import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDashboardPathForRole, useAuth } from '../../context/AuthContext';

const PAGE_META = {
  '/admin-dashboard': {
    breadcrumb: 'Admin Dashboard',
    title: 'Welcome back, Studio Admin!',
    subtitle: 'Oversee studio enquiries, team performance, bookings, and client relationships.',
  },
  '/rm-dashboard': {
    breadcrumb: 'Dashboard Overview',
    title: 'Welcome back, Relationship Manager!',
  },
  '/pm-dashboard': {
    breadcrumb: 'PM Dashboard',
    title: 'Welcome back, Product Manager!',
  },
  '/pm-orders': {
    breadcrumb: 'Product Orders',
    title: 'Product Order Fulfillment',
    subtitle: 'Manage keepsake personalization, stage progress, and courier tracking.',
  },
  '/pm-production': {
    breadcrumb: 'Production & QC',
    title: 'Studio Production & Quality Check',
    subtitle: 'Verify colour calibration, binding, and protective packaging.',
  },
  '/pm-deliveries': {
    breadcrumb: 'Deliveries & Dispatch',
    title: 'Deliveries & Dispatch Ledger',
    subtitle: 'Track shipped photo keepsakes and completed deliveries.',
  },
  '/pm-catalog': {
    breadcrumb: 'Add Services & Product',
    title: 'Add Services & Product',
    subtitle: 'Manage studio services and handcrafted photo products synced with Admin.',
  },
  '/pm-analytics': {
    breadcrumb: 'Analytics & Reports',
    title: 'Analytics & Reports',
    subtitle: 'Product fulfillment metrics, revenue breakdown, and downloadable reports.',
  },
  '/': {
    breadcrumb: 'Dashboard Overview',
    title: 'Welcome back, Relationship Manager!',

  },
  '/enquiries': {
    breadcrumb: 'Assigned Enquiries',
    title: 'Assigned Enquiries',
    subtitle: 'Track and manage enquiries assigned to you by Admin.',
  },
  '/my-enquiries': {
    breadcrumb: 'Assigned Enquiries',
    title: 'Assigned Enquiries',
    subtitle: 'Track and manage enquiries assigned to you by Admin.',
  },
  '/customers': {
    breadcrumb: 'All Customers',
    title: 'Customer Directory',
    subtitle: 'View client profiles, lifetime value, and booking history.',
  },
  '/follow-ups': {
    breadcrumb: 'Customer Management',
    title: 'Customer Management',
    subtitle: 'Stay on top of scheduled calls, WhatsApp check-ins, and emails.',
  },
  '/quotations': {
    breadcrumb: 'Quotations',
    title: 'Quotations & Proposals',
    subtitle: 'Manage photography packages and track client approvals.',
  },
  '/bookings': {
    breadcrumb: 'Booking Management',
    title: 'Booking Management',
    subtitle: 'Events locked with advance payment and assigned crew.',
  },
  '/booking-calendar': {
    breadcrumb: 'Booking Management',
    title: 'Booking Management',
    subtitle: 'Upcoming event schedule across all studio teams.',
  },
  '/communications': {
    breadcrumb: 'Communication History',
    title: 'Communication History',
    subtitle: 'Chronological log of calls, WhatsApp chats, and emails.',
  },
  '/tasks': {
    breadcrumb: 'Tasks & Reminders',
    title: 'Tasks & Reminders',
    subtitle: 'Your daily action items and studio preparation checklists.',
  },
  '/notifications': {
    breadcrumb: 'Notifications',
    title: 'Notifications',
    subtitle: 'Real-time updates on leads, quotations, and bookings.',
  },
  '/reports': {
    breadcrumb: 'Reports & Analytics',
    title: 'Reports & Analytics',
    subtitle: 'Pipeline conversion metrics and studio revenue insights.',
  },
  '/profile': {
    breadcrumb: 'My Profile',
    title: 'Relationship Manager Profile',
    subtitle: 'Manage your personal details and studio branch information.',
  },
  '/settings': {
    breadcrumb: 'Settings',
    title: 'Workspace Settings',
    subtitle: 'Customize notifications, preferences, and workflow defaults.',
  },
};

export default function Header({ onOpenSidebar }) {
  const {
    profile,
    searchQuery,
    setSearchQuery,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    pmNotifications,
    pmUnreadCount,
    markPmNotificationRead,
    markAllPmNotificationsRead,
    showToast,
  } = useApp();
  const { user, logout } = useAuth();
  const isPm = user?.role === 'PM';
  const activeNotifications = isPm ? pmNotifications : notifications;
  const activeUnreadCount = isPm ? pmUnreadCount : unreadCount;
  const handleMarkOneRead = isPm ? markPmNotificationRead : markNotificationRead;
  const handleMarkAllRead = isPm ? markAllPmNotificationsRead : markAllNotificationsRead;
  const displayName = isPm ? user?.name || 'Product Manager' : profile.name || user?.name;
  const displayTitle = isPm ? user?.title || 'Product Manager' : profile.role || user?.title;
  const dashboardPath = getDashboardPathForRole(user?.role);

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [profile.avatarUrl]);
  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const meta =
    PAGE_META[location.pathname] ||
    (location.pathname.startsWith('/bookings/') && location.pathname.endsWith('/track')
      ? {
        breadcrumb: 'Track Booking Progress',
        title: `Booking Progress — ${location.pathname.split('/')[2]}`,
        subtitle: 'Manual stage-by-stage studio delivery verification.',
      }
      : location.pathname.startsWith('/enquiries/')
      ? {
        breadcrumb: 'Enquiry Details',
        title: `Enquiry ${location.pathname.split('/')[2]}`,
        subtitle: 'Complete brief, status controls, and client communication actions.',
      }
      : PAGE_META['/']);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
    showToast('Signed out of Memories 9 CRM');
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 bg-white/95 border-b border-[#E5E7EB] px-gutter-md lg:px-page-margin py-3 sm:py-gutter-md flex flex-wrap items-center justify-between gap-2 sm:gap-gutter-md">
      <div className="flex items-center gap-3 sm:gap-gutter-md min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
          className="lg:hidden shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container border border-light-outline text-light-on-surface hover:bg-champagne-gold-tint"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="hidden sm:flex items-center gap-gutter-xs text-light-on-surface-variant mb-0.5 sm:mb-gutter-xs truncate"
          >
            <Link to={dashboardPath} className="font-body text-[12px] sm:text-body-sm hover:text-champagne-gold-deep shrink-0">
              Memories 9
            </Link>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <span className="font-body text-[12px] sm:text-body-sm text-[#252525] font-medium truncate">
              {meta.breadcrumb}
            </span>
          </nav>
          <h1 className="font-headline text-[18px] leading-snug sm:text-headline-md text-light-on-surface text-balance">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-gutter-md shrink-0">
        {/* Global Search */}
        <div className="relative hidden md:block w-64">
          <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isPm ? 'Search product orders, customers...' : 'Search enquiries, customers...'}
            aria-label={isPm ? 'Search product orders or customers' : 'Search enquiries or customers'}
            className="w-full pl-10 pr-4 py-gutter-sm rounded-full bg-light-surface-container border border-light-outline text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-champagne-gold focus:ring-1 focus:ring-champagne-gold"
          />
        </div>

        {/* Notification Bell & Dropdown (Desktop/Tablet Only) */}
        <div ref={notifRef} className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => setNotifMenuOpen((prev) => !prev)}
            aria-label={`Notifications (${activeUnreadCount} unread)`}
            aria-expanded={notifMenuOpen}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container border border-light-outline text-light-on-surface hover:bg-champagne-gold-tint transition-colors duration-state-change"
          >
            <Bell className="w-5 h-5" />
            {activeUnreadCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full bg-danger text-light-surface-container font-label text-label-sm tabular-nums"
              >
                {activeUnreadCount}
              </span>
            )}
          </button>

          {notifMenuOpen && (
            <div className="absolute right-0 mt-gutter-sm w-[min(20rem,calc(100vw-2rem))] bg-light-surface-container rounded-md border border-light-outline shadow-lg z-30 overflow-hidden">
              <div className="flex items-center justify-between px-gutter-md py-gutter-sm border-b border-light-outline bg-light-surface-container-high">
                <span className="font-title text-title-md text-light-on-surface">
                  Notifications
                </span>
                {activeUnreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-gutter-xs text-body-sm text-champagne-gold-deep hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-light-outline">
                {activeNotifications.slice(0, 4).map((notif) => (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => {
                      handleMarkOneRead(notif.id);
                      setNotifMenuOpen(false);
                      navigate(notif.route);
                    }}
                    className={`w-full text-left px-gutter-md py-gutter-sm hover:bg-champagne-gold-tint/50 transition-colors ${notif.read ? 'opacity-70' : 'bg-champagne-gold-tint/20'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-title text-title-md text-light-on-surface">
                        {notif.title}
                      </span>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-champagne-gold shrink-0" />
                      )}
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2 mt-0.5">
                      {notif.message}
                    </p>
                    <span className="font-body text-label-sm text-secondary-text block mt-1">
                      {notif.time}
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setNotifMenuOpen(false);
                  navigate('/notifications');
                }}
                className="w-full py-gutter-sm text-center font-label text-label-md text-champagne-gold-deep border-t border-light-outline hover:bg-champagne-gold-tint transition-colors"
              >
                View All Notifications
              </button>
            </div>
          )}
        </div>

        {/* RM Profile Dropdown Trigger */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            aria-expanded={profileMenuOpen}
            className="flex items-center gap-gutter-sm pl-gutter-xs pr-gutter-sm py-gutter-xs rounded-full bg-light-surface-container border border-light-outline hover:border-light-outline-variant transition-colors duration-state-change"
          >
            {!isPm && profile.avatarUrl && !avatarError ? (
              <img
                src={profile.avatarUrl}
                alt={displayName}
                onError={() => setAvatarError(true)}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
            ) : (
              <span className="w-8 h-8 rounded-full bg-[#F3E5D0] text-[#292929] text-[12px] font-semibold inline-flex items-center justify-center shrink-0">
                {(displayName || (isPm ? 'PM' : 'RM'))
                  .split(' ')
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </span>
            )}
            <div className="hidden sm:block text-left">
              <span className="font-label text-label-md text-light-on-surface block leading-tight">
                {displayName}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant block leading-tight">
                {displayTitle}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-light-on-surface-variant" />
          </button>

          {profileMenuOpen && (
            <div className="absolute right-0 mt-gutter-sm w-48 bg-light-surface-container rounded-md border border-light-outline shadow-md py-gutter-xs z-30">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  navigate('/profile');
                }}
                className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-light-on-surface hover:bg-champagne-gold-tint text-left"
              >
                <User className="w-4 h-4" />
                <span>My Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-light-on-surface hover:bg-champagne-gold-tint text-left"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
              <div className="my-gutter-xs border-t border-light-outline" />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-danger hover:bg-danger-tint text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
