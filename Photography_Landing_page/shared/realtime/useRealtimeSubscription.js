import { useEffect, useRef, useState } from 'react';
import { createSubscriptionManager } from './subscriptionManager.js';

const managers = new WeakMap();

function getManagerForClient(supabase) {
  if (!supabase) return null;
  if (!managers.has(supabase)) {
    managers.set(supabase, createSubscriptionManager(supabase));
  }
  return managers.get(supabase);
}

/**
 * Reusable React hook for authenticated, role-scoped Supabase Realtime subscriptions.
 * Automatically updates Realtime auth on token refresh and tears down on logout/unmount.
 */
export function useRealtimeSubscription({
  supabase,
  channelKey,
  scope,
  subscriptions = [],
  enabled = true,
  onInvalidate,
}) {
  const [status, setStatus] = useState('IDLE');
  const onInvalidateRef = useRef(onInvalidate);
  onInvalidateRef.current = onInvalidate;

  const subsSignature = JSON.stringify(subscriptions);

  useEffect(() => {
    if (!supabase || !enabled || !channelKey) {
      setStatus('IDLE');
      return undefined;
    }

    const manager = getManagerForClient(supabase);
    let active = true;
    let cleanupCurrent = null;

    const startWithSession = (session) => {
      if (!active) return;
      if (cleanupCurrent) {
        cleanupCurrent();
        cleanupCurrent = null;
      }
      if (!session?.access_token) {
        setStatus('IDLE');
        return;
      }

      const parsedSubs = JSON.parse(subsSignature);
      cleanupCurrent = manager.subscribe({
        channelKey: `${channelKey}:${session.user?.id?.slice(0, 8) || 'anon'}`,
        scope,
        subscriptions: parsedSubs,
        accessToken: session.access_token,
        onInvalidate: (payload) => onInvalidateRef.current?.(payload),
        onStatusChange: (s) => {
          if (active) setStatus(s);
        },
      });
    };

    supabase.auth.getSession().then(({ data }) => startWithSession(data?.session || null));

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        if (cleanupCurrent) {
          cleanupCurrent();
          cleanupCurrent = null;
        }
        if (active) setStatus('IDLE');
        return;
      }
      if (event === 'TOKEN_REFRESHED' && session?.access_token) {
        try {
          supabase.realtime.setAuth(session.access_token);
        } catch {
          // Ignore
        }
        onInvalidateRef.current?.({ event: 'TOKEN_REFRESHED' });
        return;
      }
      if (event === 'SIGNED_IN') {
        startWithSession(session || null);
      }
    });

    return () => {
      active = false;
      authListener?.subscription?.unsubscribe();
      if (cleanupCurrent) cleanupCurrent();
    };
  }, [supabase, channelKey, scope, subsSignature, enabled]);

  return { status };
}
