import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function NotificationsPage() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
        </span>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-champagne-gold-tint text-champagne-gold-deep font-label text-label-md hover:bg-champagne-gold/30"
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="bg-light-surface-container rounded-lg border border-light-outline divide-y divide-light-outline shadow-sm">
        {notifications.length === 0 ? (
          <div className="p-gutter-lg text-center text-body-sm text-light-on-surface-variant">
            No notifications yet. New enquiry assignments from Admin will appear here.
          </div>
        ) : (
          notifications.map((notif) => (
            <button
              key={notif.id}
              type="button"
              onClick={() => {
                markNotificationRead(notif.id);
                navigate(notif.route || '/enquiries');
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
          ))
        )}
      </div>
    </div>
  );
}
