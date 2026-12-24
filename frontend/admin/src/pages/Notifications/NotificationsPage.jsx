import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { supabase } from '../../lib/supabaseClient.js';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient.js';
import { REALTIME_TABLES } from '../../../../../shared/realtime/realtimeConfig.js';
import { useRealtimeSubscription } from '../../../../../shared/realtime/useRealtimeSubscription.js';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    try {
      setError('');
      const res = await apiFetch('/api/admin/notifications');
      setItems(res?.notifications || []);
    } catch (err) {
      setError(err?.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'admin-notifications-page',
    scope: 'admin',
    subscriptions: [{ table: REALTIME_TABLES.NOTIFICATIONS }],
    onInvalidate: loadNotifications,
  });

  const markRead = async (id) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    await apiFetch(`/api/admin/notifications/${id}/read`, { method: 'PATCH' }).catch(() => {});
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="mt-1 text-muted">Live administrative alerts from enquiries, assignments, bookings, and orders.</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card p-10 text-center text-muted">Loading notifications...</div>
      ) : items.length === 0 ? (
        <div className="card p-10 text-center text-muted">No notifications yet.</div>
      ) : (
        <div className="card divide-y divide-cardBorder">
          {items.map((n) => (
            <div key={n.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex items-start gap-3">
                <Bell size={16} className={n.is_read ? 'text-muted mt-0.5' : 'text-gold mt-0.5'} />
                <div>
                  <p className="text-sm font-semibold text-ink">{n.title}</p>
                  <p className="text-xs text-muted mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-muted mt-1">
                    {n.created_at ? new Date(n.created_at).toLocaleString('en-IN') : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={n.is_read ? 'Read' : 'Unread'} />
                {!n.is_read && (
                  <button type="button" className="btn btn-sm" onClick={() => markRead(n.id)}>
                    <CheckCircle2 size={14} />
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
