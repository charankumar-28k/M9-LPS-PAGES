import { validateUploadFile } from './fileValidation.js';

/**
 * 2-phase direct browser-to-Supabase upload lifecycle:
 * 1. Validate file locally.
 * 2. Request signed upload token from /api/media/authorize-upload.
 * 3. Upload binary directly to Supabase Storage (bypasses Vercel payload limits).
 * 4. Finalize metadata in PostgreSQL `media_assets` via /api/media/finalize.
 */
export async function uploadPrivateMedia({
  supabase,
  apiFetch,
  file,
  purpose,
  entityId,
  customerId = null,
  paymentId = null,
}) {
  if (!supabase || !apiFetch) {
    throw new Error('Supabase client and authenticated API client are required.');
  }

  const check = await validateUploadFile(file, purpose);
  if (!check.valid) {
    throw new Error(check.error);
  }

  const authRes = await apiFetch('/api/media/authorize-upload', {
    method: 'POST',
    body: JSON.stringify({
      purpose,
      entityId,
      customerId,
      paymentId,
      fileName: check.safeFileName,
      mimeType: check.mimeType,
      byteSize: check.byteSize,
      ext: check.ext,
    }),
  });

  const { bucket, path, token } = authRes || {};
  if (!bucket || !path || !token) {
    throw new Error('Failed to obtain upload authorization.');
  }

  const { error: uploadErr } = await supabase.storage
    .from(bucket)
    .uploadToSignedUrl(path, token, file, {
      contentType: check.mimeType,
      upsert: false,
    });

  if (uploadErr) {
    throw new Error(uploadErr.message || 'Direct Storage upload failed.');
  }

  const finalRes = await apiFetch('/api/media/finalize', {
    method: 'POST',
    body: JSON.stringify({
      purpose,
      entityId,
      bucket,
      storagePath: path,
      fileName: check.safeFileName,
      mimeType: check.mimeType,
      byteSize: check.byteSize,
    }),
  });

  return finalRes?.asset || null;
}

export async function fetchAuthorizedSignedUrl(apiFetch, mediaAssetId) {
  if (!apiFetch || !mediaAssetId) return null;
  const res = await apiFetch('/api/media/signed-url', {
    method: 'POST',
    body: JSON.stringify({ mediaAssetId }),
  });
  return res?.signedUrl || null;
}
