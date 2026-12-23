import React, { useEffect, useRef, useState } from 'react';
import { useSharedCustomerProfile } from '../shared/customerProfileStore';
import CustomerAvatar from './components/CustomerAvatar';

export const USER_AVATAR = '';

export const NAV_ITEMS = [
  { id: 'overview', label: 'User Dashboard', shortLabel: 'Dashboard', icon: 'space_dashboard' },
  { id: 'profile', label: 'My Profile', shortLabel: 'Profile', icon: 'person' },
  { id: 'enquiries', label: 'My Enquiries', shortLabel: 'Enquiries', icon: 'mail' },
  { id: 'bookings', label: 'My Bookings', shortLabel: 'Bookings', icon: 'event_available' },
  { id: 'orders', label: 'My Orders', shortLabel: 'Orders', icon: 'inventory_2' },
  { id: 'memories', label: 'My Memories', shortLabel: 'Memories', icon: 'photo_library' },
  { id: 'loyalty', label: 'My Loyalty', shortLabel: 'Loyalty', icon: 'stars' },
  { id: 'addresses', label: 'My Addresses', shortLabel: 'Addresses', icon: 'location_on' },
  { id: 'support', label: 'Support', shortLabel: 'Support', icon: 'support_agent' },
];

const MOBILE_BOTTOM_TABS = ['overview', 'bookings', 'orders', 'profile'];

export default function DashboardLayout({
  activeTab,
  onSelectTab,
  unreadCount,
  notifications = [],
  onMarkAllRead,
  onMarkRead,
  pageTitle,
  pageSubtitle,
  searchQuery,
  onSearchChange,
  journey,
  onChangeExperience,
  onSignOut,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const notifRef = useRef(null);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (!notifOpen && !profileMenuOpen) return;
    const handlePointerDown = (e) => {
      if (notifOpen && notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileMenuOpen && profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifOpen, profileMenuOpen]);
  const { profile } = useSharedCustomerProfile();
  const firstName = (profile.fullName || 'Customer').trim().split(/\s+/)[0];

  const handleNav = (id) => {
    onSelectTab(id);
    setDrawerOpen(false);
    setProfileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas-bg text-on-surface font-body overflow-x-clip">
      {/* Desktop Persistent Left Sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 bg-sidebar-bg border-r border-[rgba(28,25,23,0.08)] min-h-screen flex-col justify-between sticky top-0 h-screen overflow-y-auto transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-20 p-3 pb-8' : 'lg:w-[248px] p-5 pb-10'
        }`}
      >
        <div className="flex flex-col gap-gutter-lg">
          <div className="px-gutter-xs pt-gutter-xs pb-gutter-md border-b border-border-beige flex items-center justify-between gap-2">
            {!sidebarCollapsed && (
              <button
                type="button"
                onClick={() => (onChangeExperience ? onChangeExperience() : window.location.assign('/?home=1'))}
                aria-label="Memories 9 Home"
                className="min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
              >
                <span className="font-brand text-brand-wordmark text-antique-ochre-gold block leading-tight whitespace-nowrap">Memories 9</span>
                <span className="text-[11px] font-medium text-secondary-text uppercase tracking-wider block mt-0.5 whitespace-nowrap">
                  Customer Atelier
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="w-8 h-8 rounded-lg border border-border-beige bg-surface hover:bg-accent-tint/40 text-secondary-text hover:text-primary flex items-center justify-center transition-colors duration-200 shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {sidebarCollapsed ? 'chevron_right' : 'chevron_left'}
              </span>
            </button>
          </div>

          {onChangeExperience && !sidebarCollapsed && (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onChangeExperience}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded bg-accent-tint/50 border border-border-beige text-left hover:bg-accent-tint transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md text-on-accent-tint shrink-0" aria-hidden="true">
                  home
                </span>
                <span className="text-label-md text-primary font-medium truncate">
                  Home
                </span>
              </button>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFECE6]/80 border border-black/[0.06]">
                <a
                  href="/m9/"
                  className="px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-primary text-center hover:bg-[#FCFBF9] hover:shadow-xs transition-all whitespace-nowrap"
                >
                  Events App
                </a>
                <a
                  href="/products/"
                  className="px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-primary text-center hover:bg-[#FCFBF9] hover:shadow-xs transition-all whitespace-nowrap"
                >
                  Products App
                </a>
              </div>
            </div>
          )}

          <nav aria-label="Account navigation" className="flex flex-col gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`group w-full flex items-center ${sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3'} gap-3 py-2 rounded-lg font-body text-[14px] leading-5 transition-all duration-200 cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#F5EFE6] text-heading font-semibold border-l-2 border-accent'
                      : 'text-primary font-medium hover:bg-[#F5EFE6]/60 hover:translate-x-0.5'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={`material-symbols-outlined text-title-lg shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                        isActive ? 'text-gold-deep' : 'text-secondary-text'
                      }`}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    {!sidebarCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
                  </span>
                  {!sidebarCollapsed && item.id === 'notifications' && unreadCount > 0 && (
                    <span className="dash-badge-pulse inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500 text-white text-[11px] font-medium tabular-nums shrink-0">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Account & Logout */}
        <div className="mt-8 pt-5 pb-6 border-t border-border-beige flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => handleNav('profile')}
            title={sidebarCollapsed ? profile.fullName : undefined}
            className={`flex items-center ${sidebarCollapsed ? 'justify-center px-1' : 'gap-3 px-2'} py-1.5 rounded-lg hover:bg-accent-tint/30 text-left transition-colors duration-200 cursor-pointer`}
          >
            <CustomerAvatar src={USER_AVATAR} name={profile.fullName} sizeClass="w-10 h-10" />
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="text-[14px] leading-5 font-semibold text-primary truncate">{profile.fullName}</p>
                <p className="text-[12px] leading-4 font-normal text-secondary-text tabular-nums">ID: {profile.customerId}</p>
              </div>
            )}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            title={sidebarCollapsed ? 'Log Out' : undefined}
            className={`flex items-center ${sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3'} py-2 rounded-lg text-secondary-text hover:text-primary hover:bg-accent-tint/30 font-body text-[13px] font-medium transition-colors duration-200 cursor-pointer`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              logout
            </span>
            {!sidebarCollapsed && <span>Log Out</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#F7F6F3]/75 backdrop-blur-md border-b border-white/60 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-surface border border-black/[0.08] text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              menu
            </span>
          </button>
          <button
            type="button"
            onClick={() => (onChangeExperience ? onChangeExperience() : window.location.assign('/?home=1'))}
            aria-label="Memories 9 Home"
            className="min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            <span className="font-brand text-2xl text-antique-ochre-gold block leading-none">Memories 9</span>
            <span className="text-label-sm text-secondary-text truncate block">{pageTitle}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label={`Notifications (${unreadCount} unread)`}
            onClick={() => handleNav('notifications')}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-border-beige text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              notifications
            </span>
            {unreadCount > 0 && (
              <span className="dash-badge-pulse absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-label-sm flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            aria-label="My Profile"
            onClick={() => handleNav('profile')}
            className="rounded-full cursor-pointer transition-transform active:scale-95"
          >
            <CustomerAvatar src={USER_AVATAR} name={profile.fullName} sizeClass="w-10 h-10" textSizeClass="text-[13px]" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="dash-backdrop-enter fixed inset-0 bg-heading/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="dash-drawer-enter relative w-72 max-w-[85vw] bg-sidebar-bg border-r border-border-beige min-h-full flex flex-col justify-between p-5 z-10 overflow-y-auto">
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between pb-4 border-b border-border-beige">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    if (onChangeExperience) {
                      onChangeExperience();
                    } else {
                      window.location.assign('/?home=1');
                    }
                  }}
                  aria-label="Memories 9 Home"
                  className="text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                >
                  <span className="font-brand text-brand-wordmark text-antique-ochre-gold block">Memories 9</span>
                  <span className="text-label-sm text-secondary-text uppercase tracking-wider">
                    Customer Atelier
                  </span>
                </button>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface border border-border-beige text-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <nav aria-label="Mobile account navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg font-body text-[14px] leading-5 text-left cursor-pointer ${
                        isActive
                          ? 'bg-accent text-on-accent font-semibold'
                          : 'text-primary font-medium hover:bg-surface/60'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'notifications' && unreadCount > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-rose-500 text-white text-label-sm tabular-nums">
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-border-beige flex flex-col gap-1">
              {onChangeExperience && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onChangeExperience();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded bg-accent-tint/50 border border-border-beige text-primary font-body text-label-md cursor-pointer mb-1"
                  >
                    <span className="material-symbols-outlined text-title-md text-on-accent-tint" aria-hidden="true">
                      home
                    </span>
                    <span className="font-medium">Home</span>
                  </button>
                  <div className="grid grid-cols-2 gap-1.5 mb-2">
                    <a
                      href="/m9/"
                      className="px-2.5 py-2 rounded border border-border-beige bg-surface text-label-sm text-primary text-center hover:bg-accent-tint/40 transition-colors"
                    >
                      Events App
                    </a>
                    <a
                      href="/products/"
                      className="px-2.5 py-2 rounded border border-border-beige bg-surface text-label-sm text-primary text-center hover:bg-accent-tint/40 transition-colors"
                    >
                      Products App
                    </a>
                  </div>
                </>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-secondary-text hover:text-primary hover:bg-surface/60 font-body text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  logout
                </span>
                <span>Log Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-8">
        {/* Desktop Top Header */}
        <header className="hidden lg:flex sticky top-0 z-30 bg-[#F7F6F3]/75 backdrop-blur-md border-b border-white/60 px-gutter-xl py-4 items-center justify-between gap-gutter-lg">
          <div>
            <h1 className="font-headline text-[28px] leading-[36px] font-semibold text-heading tracking-[-0.2px]">{pageTitle}</h1>
            <p className="text-[13px] leading-5 font-normal text-secondary-text mt-0.5">{pageSubtitle}</p>
          </div>

          <div className="flex items-center gap-gutter-md">
            <label className="relative flex items-center w-72">
              <span
                className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search bookings, orders, or IDs"
                className="w-full pl-10 pr-4 py-2 rounded bg-surface border border-border-beige text-body-sm text-heading placeholder:text-secondary-text focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
              />
            </label>

            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg bg-surface text-primary border border-border-beige hover:bg-accent-tint/30 transition-colors duration-200 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  notifications
                </span>
                {unreadCount > 0 && (
                  <span className="dash-badge-pulse absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-label-sm flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  role="region"
                  aria-label="Recent notifications"
                  className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-surface border border-border-beige shadow-lg z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-border-beige flex items-center justify-between">
                    <span className="text-title-sm text-heading">Notifications</span>
                    {unreadCount > 0 && onMarkAllRead && (
                      <button
                        type="button"
                        onClick={onMarkAllRead}
                        className="text-label-sm text-gold-deep hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-border-beige">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-body-sm text-secondary-text text-center">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (n.unread && onMarkRead) onMarkRead(n.id);
                          }}
                          className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors duration-150 hover:bg-accent-tint/20 cursor-pointer ${
                            n.unread ? 'bg-accent-tint/15' : 'bg-surface'
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-title-md text-gold-deep mt-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            {n.icon || 'notifications'}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className={`text-body-sm text-heading truncate ${n.unread ? 'font-semibold' : ''}`}>
                                {n.title}
                              </p>
                              {n.unread && (
                                <span className="w-2 h-2 rounded-full bg-accent shrink-0" aria-label="Unread" />
                              )}
                            </div>
                            <p className="text-label-sm text-secondary-text line-clamp-2 mt-0.5">
                              {n.detail}
                            </p>
                            <p className="text-[11px] text-secondary-text/80 mt-1">{n.time}</p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-2.5 border-t border-border-beige bg-sidebar-bg text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        handleNav('notifications');
                      }}
                      className="text-label-md text-primary hover:text-gold-deep font-medium cursor-pointer"
                    >
                      View all notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-label="Account profile menu"
                aria-expanded={profileMenuOpen}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-lg bg-surface border border-border-beige hover:bg-sidebar-bg transition-colors duration-state-change cursor-pointer"
              >
                <CustomerAvatar src={USER_AVATAR} name={profile.fullName} sizeClass="w-7 h-7" textSizeClass="text-[11px]" />
                <span className="text-[13px] font-medium text-primary">{firstName}</span>
                <span
                  className={`material-symbols-outlined text-title-sm text-secondary-text transition-transform duration-200 ${
                    profileMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {profileMenuOpen && (
                <div className="dash-pop-enter absolute right-0 mt-2 w-48 bg-surface border border-border-beige rounded-md shadow-lg py-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => handleNav('overview')}
                    className="w-full px-4 py-2 text-left text-body-sm text-heading hover:bg-sidebar-bg flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md text-antique-ochre-gold" aria-hidden="true">
                      space_dashboard
                    </span>
                    <span>User Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('profile')}
                    className="w-full px-4 py-2 text-left text-body-sm text-heading hover:bg-sidebar-bg flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      person
                    </span>
                    <span>My Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('loyalty')}
                    className="w-full px-4 py-2 text-left text-body-sm text-heading hover:bg-sidebar-bg flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      stars
                    </span>
                    <span>My Loyalty (245 pts)</span>
                  </button>
                  <div className="my-1 border-t border-border-beige" />
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="w-full px-4 py-2 text-left text-body-sm text-error hover:bg-error-tint flex items-center gap-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      logout
                    </span>
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Search Bar */}
        <div className="lg:hidden px-4 pt-3">
          <label className="relative flex items-center w-full">
            <span
              className="material-symbols-outlined text-title-md text-secondary-text absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search bookings, orders, or IDs"
              className="w-full pl-10 pr-4 py-2 rounded bg-surface border border-border-beige text-body-sm text-heading placeholder:text-secondary-text focus:border-accent focus:ring-1 focus:ring-accent focus:outline-none"
            />
          </label>
        </div>

        {/* Main Content */}
        <main className="p-4 sm:p-6 lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-7xl w-full mx-auto">
          <div key={activeTab} className="dash-page-enter flex flex-col gap-gutter-lg">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border-beige px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {MOBILE_BOTTOM_TABS.map((tabId) => {
          const item = NAV_ITEMS.find((n) => n.id === tabId);
          const isActive = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => handleNav(tabId)}
              className={`flex flex-col items-center justify-center py-1 px-0.5 min-w-0 rounded text-[11px] leading-tight cursor-pointer transition-all duration-150 ${
                isActive ? 'text-primary font-semibold bg-accent-tint/60' : 'text-secondary-text'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-lg transition-transform duration-150 ${
                  isActive ? 'scale-110' : ''
                }`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="font-medium whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center justify-center py-1 px-0.5 min-w-0 rounded text-[11px] leading-tight text-secondary-text cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            apps
          </span>
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
