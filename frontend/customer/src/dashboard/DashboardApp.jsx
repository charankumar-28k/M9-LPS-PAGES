import React, { useCallback, useEffect, useState } from 'react';
import DashboardLayout from './DashboardLayout';
import OverviewPage from './pages/OverviewPage';
import { supabase } from '../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../shared/auth/apiClient';
import { useRealtimeSubscription } from '../../../../shared/realtime/useRealtimeSubscription';
import { REALTIME_TABLES } from '../../../../shared/realtime/realtimeConfig';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});
import ProfilePage from './pages/ProfilePage';
import EnquiriesPage from './pages/EnquiriesPage';
import BookingsPage from './pages/BookingsPage';
import OrdersPage from './pages/OrdersPage';
import MemoriesPage from './pages/MemoriesPage';
import LoyaltyPage from './pages/LoyaltyPage';
import AddressesPage from './pages/AddressesPage';
import NotificationsPage from './pages/NotificationsPage';
import SupportPage from './pages/SupportPage';

const PAGE_META = {
  overview: {
    title: 'User Dashboard',
    subtitle: 'Your bookings, product orders, memories, and loyalty rewards at a glance.',
  },
  profile: {
    title: 'My Profile',
    subtitle: 'Manage your personal details and relationship manager contact.',
  },
  enquiries: {
    title: 'My Enquiries',
    subtitle: 'Track event photography enquiries and quotations.',
  },
  bookings: {
    title: 'My Bookings',
    subtitle: 'View confirmed photography sessions and post-production progress.',
  },
  orders: {
    title: 'My Orders',
    subtitle: 'Track handcrafted albums, fine-art prints, and keepsakes.',
  },
  memories: {
    title: 'My Memories',
    subtitle: 'Browse and share your private high-resolution digital galleries.',
  },
  loyalty: {
    title: 'My Loyalty',
    subtitle: 'View your Gold Atelier points balance, tier perks, and referral code.',
  },
  addresses: {
    title: 'My Addresses',
    subtitle: 'Manage saved delivery addresses for your keepsake orders.',
  },
  notifications: {
    title: 'Notifications',
    subtitle: 'Stay updated on editing milestones, dispatches, and loyalty rewards.',
  },
  support: {
    title: 'Customer Support',
    subtitle: 'Connect directly with your dedicated Relationship Manager.',
  },
};

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    icon: 'auto_awesome',
    title: 'Udaipur Wedding photos moved to Colour Grading',
    detail: 'Booking BK-2026-0189 is now 65% complete in post-production.',
    time: '2 hours ago',
    unread: true,
  },
  {
    id: 'n-2',
    icon: 'local_shipping',
    title: 'Framed Fine-Art Print dispatched',
    detail: 'Order ORD-2026-0795 has been shipped via BlueDart Express.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: 'n-3',
    icon: 'stars',
    title: 'Earned +60 Loyalty Points',
    detail: 'Points credited for Heirloom Linen Photo Album (ORD-2026-0841).',
    time: '28 Nov 2026',
    unread: true,
  },
];

export default function DashboardApp({ journey, initialTab, onChangeExperience, onSignOut }) {
  const defaultTab = initialTab || (journey === 'products' ? 'orders' : 'overview');
  const [activeTab, setActiveTabState] = useState(defaultTab);
  const [selectedBookingTarget, setSelectedBookingTarget] = useState(null);

  const setActiveTab = useCallback((nextTab) => {
    setActiveTabState(nextTab);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('dashboard', nextTab);
      window.history.replaceState(null, '', url.toString());
    } catch {
      /* ignore URL update errors */
    }
  }, []);

  useEffect(() => {
    if (initialTab) {
      setActiveTabState(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('dashboard') !== activeTab) {
        url.searchParams.set('dashboard', activeTab);
        window.history.replaceState(null, '', url.toString());
      }
    } catch {
      /* ignore */
    }
  }, [activeTab]);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await apiFetch('/api/customer/notifications');
      setNotifications(
        (res?.notifications || []).map((n) => ({
          id: n.id,
          icon: n.entity_type === 'product_order' ? 'local_shipping' : 'auto_awesome',
          title: n.title,
          detail: n.message,
          time: n.created_at ? new Date(n.created_at).toLocaleDateString('en-IN') : '',
          unread: !n.is_read,
        }))
      );
    } catch {
      setNotifications([]);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'customer-notifications',
    scope: 'customer',
    subscriptions: [{ table: REALTIME_TABLES.NOTIFICATIONS }],
    onInvalidate: loadNotifications,
  });

  const unreadCount = notifications.filter((n) => n.unread).length;
  const meta = PAGE_META[activeTab] || PAGE_META.overview;

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => n.unread);
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    await Promise.all(
      unread.map((n) => apiFetch(`/api/customer/notifications/${n.id}/read`, { method: 'PATCH' }).catch(() => {}))
    );
  };

  const handleMarkRead = async (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
    await apiFetch(`/api/customer/notifications/${id}/read`, { method: 'PATCH' }).catch(() => {});
  };

  return (
    <DashboardLayout
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      unreadCount={unreadCount}
      notifications={notifications}
      onMarkAllRead={handleMarkAllRead}
      onMarkRead={handleMarkRead}
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      journey={journey}
      onChangeExperience={onChangeExperience}
      onSignOut={onSignOut}
    >
      {activeTab === 'overview' && <OverviewPage onNavigate={setActiveTab} />}
      {activeTab === 'profile' && <ProfilePage onNavigate={setActiveTab} />}
      {activeTab === 'enquiries' && (
        <EnquiriesPage
          onNavigate={setActiveTab}
          onTrackBooking={(target) => {
            setSelectedBookingTarget(target);
            setActiveTab('bookings');
          }}
        />
      )}
      {activeTab === 'bookings' && (
        <BookingsPage
          onNavigate={setActiveTab}
          initialBookingTarget={selectedBookingTarget}
          onClearInitialTarget={() => setSelectedBookingTarget(null)}
        />
      )}
      {activeTab === 'orders' && <OrdersPage />}
      {activeTab === 'memories' && <MemoriesPage />}
      {activeTab === 'loyalty' && <LoyaltyPage />}
      {activeTab === 'addresses' && <AddressesPage />}
      {activeTab === 'notifications' && (
        <NotificationsPage
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          onMarkRead={handleMarkRead}
        />
      )}
      {activeTab === 'support' && <SupportPage />}
    </DashboardLayout>
  );
}
