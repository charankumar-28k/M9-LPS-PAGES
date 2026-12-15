import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, IndianRupee, Mail, Package, Shield, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_PRODUCT_MANAGERS } from '../data/pmData';

export function PmNotificationsPage() {
  const {
    pmNotifications,
    pmUnreadCount,
    markPmNotificationRead,
    markAllPmNotificationsRead,
  } = useApp();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {pmUnreadCount} unread product notification{pmUnreadCount === 1 ? '' : 's'}
        </span>
        {pmUnreadCount > 0 && (
          <button
            type="button"
            onClick={markAllPmNotificationsRead}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-md hover:bg-champagne-gold/30"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-light-surface-container rounded-lg border border-light-outline divide-y divide-light-outline shadow-sm">
        {pmNotifications.map((notif) => (
          <button
            key={notif.id}
            type="button"
            onClick={() => {
              markPmNotificationRead(notif.id);
              navigate(notif.route || '/pm-orders');
            }}
            className={`w-full text-left p-gutter-lg flex items-start gap-gutter-md hover:bg-light-surface-container-high transition-colors ${
              notif.read ? 'opacity-75' : 'bg-champagne-gold-tint/20'
            }`}
          >
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-champagne-gold-tint text-champagne-gold-deep shrink-0">
              <Bell className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-title text-title-md text-light-on-surface">
                  {notif.title}
                </h2>
                <span className="font-body text-body-sm text-secondary-text">
                  {notif.time}
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
                {notif.message}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function PmProfilePage() {
  const { user } = useAuth();
  const { pmOrders } = useApp();

  let pmList = DEFAULT_PRODUCT_MANAGERS;
  try {
    const raw = localStorage.getItem('m9_product_managers');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) pmList = parsed;
    }
  } catch {
    pmList = DEFAULT_PRODUCT_MANAGERS;
  }

  const pmRecord =
    pmList.find(
      (p) =>
        (p.email && p.email.toLowerCase() === (user?.email || '').toLowerCase()) ||
        (p.name && p.name.toLowerCase() === (user?.name || '').toLowerCase())
    ) || pmList[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
      <section className="lg:col-span-5 bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <span className="w-16 h-16 rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-headline text-headline-md flex items-center justify-center shrink-0">
            {(user?.name || 'PM')
              .split(' ')
              .map((p) => p[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </span>
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {user?.name || pmRecord?.name}
            </h2>
            <p className="font-label text-label-md text-champagne-gold-deep">
              {user?.title || 'Product Manager'} · {pmRecord?.userId || 'PM-201'}
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-light-outline flex flex-col gap-2.5 text-body-sm text-light-on-surface-variant">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-champagne-gold-deep" />
            <span>{user?.email || pmRecord?.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-champagne-gold-deep" />
            <span>Role: Product Fulfillment &amp; Studio QC</span>
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-md bg-light-surface-container-high border border-light-outline">
          <span className="text-label-sm text-light-on-surface-variant flex items-center gap-1">
            <Package className="w-4 h-4 text-champagne-gold-deep" />
            Active Queue
          </span>
          <p className="font-headline text-headline-md text-light-on-surface mt-2 tabular-nums">
            {pmOrders.length}
          </p>
        </div>
        <div className="p-4 rounded-md bg-light-surface-container-high border border-light-outline">
          <span className="text-label-sm text-light-on-surface-variant">Delivered This Month</span>
          <p className="font-headline text-headline-md text-light-on-surface mt-2 tabular-nums">
            {pmRecord?.deliveredThisMonth || 0}
          </p>
        </div>
        <div className="p-4 rounded-md bg-light-surface-container-high border border-light-outline">
          <span className="text-label-sm text-light-on-surface-variant flex items-center gap-1">
            <IndianRupee className="w-4 h-4 text-champagne-gold-deep" />
            Total Revenue
          </span>
          <p className="font-headline text-headline-md text-light-on-surface mt-2 tabular-nums">
            {pmRecord?.totalRevenue || '₹4,85,000'}
          </p>
        </div>
      </section>
    </div>
  );
}

export function PmSettingsPage() {
  return (
    <div className="bg-light-surface-container rounded-lg border border-light-outline p-gutter-lg shadow-sm flex flex-col gap-4 max-w-2xl">
      <div className="flex items-center gap-2.5">
        <Shield className="w-5 h-5 text-champagne-gold-deep" />
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Product Manager Workspace Settings
        </h2>
      </div>
      <p className="font-body text-body-md text-light-on-surface-variant">
        You are signed in to the isolated Product Manager portal. Relationship Manager tools,
        event enquiries, and studio event bookings are completely hidden from this workspace.
      </p>
    </div>
  );
}
