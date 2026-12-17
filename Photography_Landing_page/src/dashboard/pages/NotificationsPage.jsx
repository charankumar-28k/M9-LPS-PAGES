import React from 'react';

export default function NotificationsPage({ notifications, onMarkAllRead, onMarkRead }) {
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body-md text-secondary-text">
          You have <span className="font-semibold text-heading tabular-nums">{unreadCount}</span> unread notifications.
        </p>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 transition-colors duration-state-change cursor-pointer shrink-0"
          >
            Mark All as Read
          </button>
        )}
      </div>

      <div className="bg-surface border border-border-beige rounded-md divide-y divide-border-beige">
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => onMarkRead(n.id)}
            className={`p-5 flex items-start justify-between gap-4 cursor-pointer transition-colors ${
              n.unread ? 'bg-accent-tint/25' : 'bg-surface'
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`material-symbols-outlined text-title-lg mt-0.5 ${
                  n.unread ? 'text-accent' : 'text-secondary-text'
                }`}
                aria-hidden="true"
              >
                {n.icon}
              </span>
              <div>
                <p className={`text-body-md ${n.unread ? 'font-semibold text-heading' : 'text-heading'}`}>
                  {n.title}
                </p>
                <p className="text-body-sm text-secondary-text mt-0.5">{n.detail}</p>
                <p className="text-label-sm text-secondary-text mt-1">{n.time}</p>
              </div>
            </div>
            {n.unread && (
              <span className="w-2.5 h-2.5 rounded-full bg-accent shrink-0 mt-2" aria-label="Unread" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
