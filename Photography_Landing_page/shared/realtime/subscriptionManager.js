import {
  REALTIME_BASE_RETRY_MS,
  REALTIME_DEBOUNCE_MS,
  REALTIME_MAX_RETRIES,
} from './realtimeConfig.js';
import { isTableAllowedForScope } from './realtimeEvents.js';

/**
 * Shared Supabase Realtime subscription manager.
 * - Reuses the existing authenticated Supabase client instance.
 * - Prevents duplicate channels under React StrictMode.
 * - Debounces invalidations and bounds reconnection retries.
 */
export function createSubscriptionManager(supabase) {
  const activeChannels = new Map();

  function subscribe({
    channelKey,
    scope,
    subscriptions = [],
    accessToken = '',
    onInvalidate,
    onStatusChange,
  }) {
    if (!supabase || !channelKey || !accessToken) {
      return () => {};
    }

    const existing = activeChannels.get(channelKey);
    if (existing) {
      existing.refCount += 1;
      existing.listeners.add(onInvalidate);
      return () => unsubscribe(channelKey, onInvalidate);
    }

    try {
      supabase.realtime.setAuth(accessToken);
    } catch {
      // Ignore setAuth errors on older mocks
    }

    let debounceTimer = null;
    let retryTimer = null;
    let retryCount = 0;
    let disposed = false;

    const entry = {
      refCount: 1,
      listeners: new Set([onInvalidate]),
      channel: null,
      cleanup: () => {
        disposed = true;
        if (debounceTimer) clearTimeout(debounceTimer);
        if (retryTimer) clearTimeout(retryTimer);
        if (entry.channel) {
          try {
            supabase.removeChannel(entry.channel);
          } catch {
            // Ignore removal errors
          }
          entry.channel = null;
        }
      },
    };
    activeChannels.set(channelKey, entry);

    const triggerInvalidate = (payload) => {
      if (disposed) return;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (disposed) return;
        for (const fn of entry.listeners) {
          if (typeof fn === 'function') {
            try {
              fn(payload);
            } catch {
              // Isolate listener errors
            }
          }
        }
      }, REALTIME_DEBOUNCE_MS);
    };

    const connect = () => {
      if (disposed) return;
      const ch = supabase.channel(channelKey);
      for (const sub of subscriptions) {
        if (!sub?.table || !isTableAllowedForScope(scope, sub.table)) continue;
        ch.on(
          'postgres_changes',
          {
            event: sub.event || '*',
            schema: 'public',
            table: sub.table,
            ...(sub.filter ? { filter: sub.filter } : {}),
          },
          (payload) => triggerInvalidate(payload)
        );
      }

      entry.channel = ch.subscribe((status) => {
        if (disposed) return;
        if (typeof onStatusChange === 'function') {
          onStatusChange(status);
        }
        if (status === 'SUBSCRIBED') {
          retryCount = 0;
        } else if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') && retryCount < REALTIME_MAX_RETRIES) {
          const delay = REALTIME_BASE_RETRY_MS * Math.pow(2, retryCount);
          retryCount += 1;
          if (retryTimer) clearTimeout(retryTimer);
          retryTimer = setTimeout(() => {
            if (disposed) return;
            if (entry.channel) {
              try {
                supabase.removeChannel(entry.channel);
              } catch {
                // Ignore
              }
            }
            connect();
          }, delay);
        }
      });
    };

    connect();

    return () => unsubscribe(channelKey, onInvalidate);
  }

  function unsubscribe(channelKey, listener) {
    const entry = activeChannels.get(channelKey);
    if (!entry) return;
    if (listener) entry.listeners.delete(listener);
    entry.refCount -= 1;
    if (entry.refCount <= 0) {
      entry.cleanup();
      activeChannels.delete(channelKey);
    }
  }

  function removeAll() {
    for (const entry of activeChannels.values()) {
      entry.cleanup();
    }
    activeChannels.clear();
  }

  function getActiveChannelCount() {
    return activeChannels.size;
  }

  return {
    subscribe,
    removeAll,
    getActiveChannelCount,
  };
}
