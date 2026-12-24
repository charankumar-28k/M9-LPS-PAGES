import { useCallback, useEffect, useRef, useState } from 'react';
import { uploadPrivateMedia } from './mediaService.js';

export function useFileUpload({ supabase, apiFetch, purpose, entityId }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadedAssets, setUploadedAssets] = useState([]);
  const previewUrlsRef = useRef([]);

  useEffect(() => {
    return () => {
      for (const url of previewUrlsRef.current) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore
        }
      }
      previewUrlsRef.current = [];
    };
  }, []);

  const uploadFile = useCallback(
    async (file) => {
      setError('');
      setUploading(true);
      const previewUrl = typeof URL !== 'undefined' && file ? URL.createObjectURL(file) : null;
      if (previewUrl) previewUrlsRef.current.push(previewUrl);

      try {
        const asset = await uploadPrivateMedia({ supabase, apiFetch, file, purpose, entityId });
        const enriched = { ...asset, previewUrl };
        setUploadedAssets((prev) => [...prev, enriched]);
        return enriched;
      } catch (err) {
        setError(err?.message || 'Upload failed.');
        if (previewUrl) {
          try {
            URL.revokeObjectURL(previewUrl);
          } catch {
            // Ignore
          }
        }
        return null;
      } finally {
        setUploading(false);
      }
    },
    [supabase, apiFetch, purpose, entityId]
  );

  return { uploading, error, uploadedAssets, uploadFile, setError };
}
