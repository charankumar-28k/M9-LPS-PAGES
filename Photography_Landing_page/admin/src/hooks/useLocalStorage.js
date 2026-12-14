import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SYNC_EVENT,
  dispatchLocalSyncEvent,
  ensureAdminSyncStarted,
  queueAdminSync,
} from '../services/syncClient.js';

export default function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  const skipNextPushRef = useRef(false);

  useEffect(() => {
    ensureAdminSyncStarted();

    const handleSyncEvent = (e) => {
      if (e.detail?.key !== key) return;
      skipNextPushRef.current = true;
      setValue(e.detail.value);
    };

    window.addEventListener(SYNC_EVENT, handleSyncEvent);
    return () => window.removeEventListener(SYNC_EVENT, handleSyncEvent);
  }, [key]);

  const setSyncedValue = useCallback(
    (updater) => {
      setValue((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* storage unavailable */
        }
        skipNextPushRef.current = false;
        dispatchLocalSyncEvent(key, next);
        queueAdminSync(key, next);
        return next;
      });
    },
    [key]
  );

  useEffect(() => {
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }
    try {
      const existing = localStorage.getItem(key);
      if (!existing && value !== undefined) {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch {
      /* storage unavailable */
    }
  }, [key, value]);

  return [value, setSyncedValue];
}
