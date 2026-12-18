import React, { useEffect, useState } from 'react';
import DashboardLayout from './DashboardLayout';
import { useSyncedDashboardData } from './syncedStore';
import OverviewPage from './pages/OverviewPage';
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
  const defaultTab = initialTab || (journey === 'products' ? 'orders' : 'bookings');
  const [activeTab, setActiveTab] = useState(defaultTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const { quotations: syncedQuotations = [] } = useSyncedDashboardData();

  useEffect(() => {
    const sentQuotes = syncedQuotations.filter((q) => q && q.sentToDashboard);
    if (sentQuotes.length === 0) return;

    setNotifications((prev) => {
      const existingIds = new Set(prev.map((n) => n.id));
      const newNotifs = [];
      for (const q of sentQuotes) {
        const notifId = `qtn-${q.id}`;
        if (existingIds.has(notifId)) continue;
        const amt =
          typeof q.finalPayable === 'number' && q.finalPayable > 0
            ? `₹${q.finalPayable.toLocaleString('en-IN')}`
            : q.amount || '';
        newNotifs.push({
          id: notifId,
          icon: 'description',
          title: `New Quotation Received (${q.id})`,
          detail: `${q.packageName || 'Photography Package'}${amt ? ` · ${amt}` : ''} sent by ${q.sentBy || 'your Relationship Manager'}.`,
          time: q.sentDate || 'Just now',
          unread: true,
        });
      }
      return newNotifs.length > 0 ? [...newNotifs, ...prev] : prev;
    });
  }, [syncedQuotations]);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const meta = PAGE_META[activeTab] || PAGE_META.overview;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleMarkRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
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
      {activeTab === 'enquiries' && <EnquiriesPage onNavigate={setActiveTab} />}
      {activeTab === 'bookings' && <BookingsPage onNavigate={setActiveTab} />}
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
