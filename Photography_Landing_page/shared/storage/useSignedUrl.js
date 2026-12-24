import { useCallback, useEffect, useState } from 'react';
import { fetchAuthorizedSignedUrl } from './mediaService.js';

export function useSignedUrl(apiFetch, mediaAssetId) {
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!apiFetch || !mediaAssetId) {
      setUrl(null);
      return;
    }
    setLoading(true);
    try {
      const signed = await fetchAuthorizedSignedUrl(apiFetch, mediaAssetId);
      setUrl(signed);
    } catch {
      setUrl(null);
    } finally {
      setLoading(false);
    }
  }, [apiFetch, mediaAssetId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { url, loading, refresh };
}
