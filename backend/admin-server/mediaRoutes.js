import crypto from 'node:crypto';
import express from 'express';
import { createSupabaseServiceClient } from '../shared/supabase.js';
import { requireAuth, requireRole } from '../shared/authMiddleware.js';
import { MEDIA_PURPOSE_CONFIG, SIGNED_URL_EXPIRY_SECONDS } from '../../shared/storage/storageConfig.js';
import { getSafeExtension, isPathTraversalAttempt, sanitizeFileName } from '../../shared/storage/fileValidation.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function createMediaRouter() {
  const router = express.Router();

  // 1. Authorize direct browser-to-Supabase upload (returns signed upload token + safe path)
  router.post('/api/media/authorize-upload', requireAuth, async (req, res) => {
    const { purpose, entityId, customerId, paymentId, fileName, mimeType, byteSize, ext } = req.body || {};
    const rules = MEDIA_PURPOSE_CONFIG[purpose];
    if (!rules) {
      res.status(400).json({ error: 'Unsupported media purpose.' });
      return;
    }

    const safeExt = String(ext || getSafeExtension(fileName)).toLowerCase();
    const safeMime = String(mimeType || '').toLowerCase();
    const size = Number(byteSize || 0);

    if (!safeExt || !rules.allowedExtensions.includes(safeExt)) {
      res.status(400).json({ error: `File extension .${safeExt || 'unknown'} is not allowed.` });
      return;
    }
    if (!safeMime || !rules.allowedMimeTypes.includes(safeMime)) {
      res.status(400).json({ error: 'Unsupported MIME type.' });
      return;
    }
    if (Number.isNaN(size) || size <= 0 || size > rules.maxBytes) {
      res.status(400).json({ error: 'Invalid or oversized file.' });
      return;
    }

    const safeEntityId = UUID_RE.test(String(entityId || '')) ? String(entityId) : req.user.id;
    const fileId = crypto.randomUUID();
    const roles = req.user.roles || [];
    const isAdmin = roles.includes('admin');
    const isRm = roles.includes('rm');
    const isPm = roles.includes('pm');

    let storagePath = '';
    if (purpose === 'profile_photo') {
      storagePath = `${req.user.id}/profile/${fileId}.${safeExt}`;
    } else if (purpose === 'product_upload') {
      storagePath = `${req.user.id}/personalisation/${safeEntityId}/${fileId}.${safeExt}`;
    } else if (purpose === 'event_gallery') {
      if (!isAdmin && !isRm) {
        res.status(403).json({ error: 'Only Admin or assigned RM may upload event galleries.' });
        return;
      }
      storagePath = `${safeEntityId}/${fileId}.${safeExt}`;
    } else if (purpose === 'quotation_doc') {
      if (!isAdmin && !isRm) {
        res.status(403).json({ error: 'Only Admin or assigned RM may upload quotation documents.' });
        return;
      }
      storagePath = `${safeEntityId}/${fileId}.${safeExt}`;
    } else if (purpose === 'product_customization' || purpose === 'order_bundle') {
      if (!isAdmin && !isPm) {
        res.status(403).json({ error: 'Only Admin or PM may upload order artifacts.' });
        return;
      }
      storagePath = `${safeEntityId}/${fileId}.${safeExt}`;
    } else if (purpose === 'delivery_proof') {
      if (!isAdmin && !isPm && !isRm) {
        res.status(403).json({ error: 'Staff role required to upload delivery files.' });
        return;
      }
      storagePath = `${safeEntityId}/${fileId}.${safeExt}`;
    } else if (purpose === 'payment_proof') {
      if (!isAdmin && !isRm) {
        res.status(403).json({ error: 'Only Admin or assigned RM may upload payment proofs.' });
        return;
      }
      if (!UUID_RE.test(String(customerId || ''))) {
        res.status(400).json({ error: 'Valid customerId UUID is required for payment proof upload.' });
        return;
      }
      const safePaymentId = UUID_RE.test(String(paymentId || ''))
        ? String(paymentId)
        : UUID_RE.test(String(entityId || ''))
        ? String(entityId)
        : crypto.randomUUID();
      const safeBaseName = sanitizeFileName(fileName);
      storagePath = `${String(customerId)}/${safePaymentId}/${fileId}-${safeBaseName}`;
    }

    if (!storagePath || isPathTraversalAttempt(storagePath)) {
      res.status(400).json({ error: 'Invalid storage path.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    if (!svc) {
      res.status(503).json({ error: 'Storage service client not configured.' });
      return;
    }

    const { data, error } = await svc.storage
      .from(rules.bucket)
      .createSignedUploadUrl(storagePath);

    if (error || !data?.token) {
      res.status(500).json({ error: error?.message || 'Unable to create upload authorization.' });
      return;
    }

    res.json({
      ok: true,
      bucket: rules.bucket,
      path: storagePath,
      token: data.token,
      safeFileName: sanitizeFileName(fileName),
    });
  });

  // 2. Finalize upload: verify object exists in Storage and insert idempotent media_assets row
  router.post('/api/media/finalize', requireAuth, async (req, res) => {
    const { purpose, entityId, bucket, storagePath, fileName, mimeType, byteSize } = req.body || {};
    const rules = MEDIA_PURPOSE_CONFIG[purpose];
    if (!rules || bucket !== rules.bucket || !storagePath || isPathTraversalAttempt(storagePath)) {
      res.status(400).json({ error: 'Invalid media finalization payload.' });
      return;
    }

    // Customers may only finalize objects inside their own uid prefix
    const isStaff = (req.user.roles || []).some((r) => ['admin', 'rm', 'pm'].includes(r));
    if (!isStaff && !String(storagePath).startsWith(`${req.user.id}/`)) {
      res.status(403).json({ error: 'Forbidden: cannot finalize another customer path.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    if (!svc) {
      res.status(503).json({ error: 'Storage service client not configured.' });
      return;
    }

    // Idempotent check for existing record
    const { data: existing } = await svc
      .from('media_assets')
      .select('*')
      .eq('storage_path', storagePath)
      .maybeSingle();

    if (existing) {
      res.json({ ok: true, asset: existing });
      return;
    }

    const dir = storagePath.slice(0, storagePath.lastIndexOf('/'));
    const base = storagePath.slice(storagePath.lastIndexOf('/') + 1);
    const { data: listed, error: listErr } = await svc.storage.from(bucket).list(dir, { search: base, limit: 1 });
    if (listErr || !listed || !listed.some((f) => f.name === base)) {
      res.status(400).json({ error: 'Uploaded object not found in Storage.' });
      return;
    }

    const safeEntityId = UUID_RE.test(String(entityId || '')) ? String(entityId) : req.user.id;
    const { data: asset, error: insErr } = await svc
      .from('media_assets')
      .insert({
        owner_id: req.user.id,
        entity_type: rules.entityType,
        entity_id: safeEntityId,
        bucket_name: bucket,
        storage_path: storagePath,
        file_name: sanitizeFileName(fileName),
        mime_type: mimeType || null,
        byte_size: Number(byteSize || 0),
        is_private: true,
      })
      .select('*')
      .single();

    if (insErr) {
      res.status(400).json({ error: insErr.message || 'Unable to record media metadata.' });
      return;
    }

    res.status(201).json({ ok: true, asset });
  });

  // 3. Issue short-lived signed URL after verifying ownership, assignment & release state
  router.post('/api/media/signed-url', requireAuth, async (req, res) => {
    const { mediaAssetId } = req.body || {};
    if (!UUID_RE.test(String(mediaAssetId || ''))) {
      res.status(400).json({ error: 'Valid mediaAssetId is required.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    if (!svc) {
      res.status(503).json({ error: 'Storage service client not configured.' });
      return;
    }

    const { data: asset } = await svc
      .from('media_assets')
      .select('*')
      .eq('id', mediaAssetId)
      .maybeSingle();

    if (!asset) {
      res.status(404).json({ error: 'Media asset not found.' });
      return;
    }

    const roles = req.user.roles || [];
    const isAdmin = roles.includes('admin');
    const isRm = roles.includes('rm');
    const isPm = roles.includes('pm');
    let authorized = isAdmin || asset.owner_id === req.user.id;

    if (!authorized && asset.entity_type === 'event_gallery') {
      const { data: gal } = await svc
        .from('galleries')
        .select('customer_id, is_published, booking_id')
        .eq('id', asset.entity_id)
        .maybeSingle();
      if (gal && gal.customer_id === req.user.id && gal.is_published === true) {
        authorized = true;
      } else if (isRm && gal?.booking_id) {
        const { data: bk } = await svc
          .from('event_bookings')
          .select('assigned_rm_id')
          .eq('id', gal.booking_id)
          .maybeSingle();
        if (bk?.assigned_rm_id === req.user.id) authorized = true;
      }
    }

    if (!authorized && asset.entity_type === 'quotation_doc') {
      const { data: qtn } = await svc
        .from('quotations')
        .select('customer_id, status, enquiry_id')
        .eq('id', asset.entity_id)
        .maybeSingle();
      if (qtn && qtn.customer_id === req.user.id && qtn.status !== 'Draft') {
        authorized = true;
      } else if (isRm && qtn?.enquiry_id) {
        const { data: assign } = await svc
          .from('rm_assignments')
          .select('id')
          .eq('enquiry_id', qtn.enquiry_id)
          .eq('rm_user_id', req.user.id)
          .eq('is_active', true)
          .maybeSingle();
        if (assign) authorized = true;
      }
    }

    if (!authorized && isPm && ['product_upload', 'product_customization', 'order_bundle', 'delivery_proof'].includes(asset.entity_type)) {
      const { data: ord } = await svc
        .from('product_orders')
        .select('payment_status')
        .eq('id', asset.entity_id)
        .maybeSingle();
      if (ord?.payment_status === 'Paid') authorized = true;
    }

    if (!authorized && asset.entity_type === 'payment_proof' && (isAdmin || isRm)) {
      const { data: txn } = await svc
        .from('payment_transactions')
        .select('enquiry_id, booking_id')
        .or(`proof_media_id.eq.${asset.id},id.eq.${asset.entity_id}`)
        .maybeSingle();
      if (txn?.enquiry_id) {
        const { data: assign } = await svc
          .from('rm_assignments')
          .select('id')
          .eq('enquiry_id', txn.enquiry_id)
          .eq('rm_user_id', req.user.id)
          .eq('is_active', true)
          .maybeSingle();
        if (assign) authorized = true;
      } else if (isRm) {
        const customerFolder = String(asset.storage_path || '').split('/')[0];
        if (UUID_RE.test(customerFolder)) {
          const { data: enqs } = await svc
            .from('event_enquiries')
            .select('id')
            .eq('customer_id', customerFolder);
          const enqIds = (enqs || []).map((e) => e.id);
          if (enqIds.length > 0) {
            const { data: assign } = await svc
              .from('rm_assignments')
              .select('id')
              .in('enquiry_id', enqIds)
              .eq('rm_user_id', req.user.id)
              .eq('is_active', true)
              .limit(1);
            if (assign && assign.length > 0) authorized = true;
          }
        }
      }
    }

    if (!authorized) {
      res.status(403).json({ error: 'Forbidden: you do not have access to this media file.' });
      return;
    }

    const { data: signed, error: signErr } = await svc.storage
      .from(asset.bucket_name)
      .createSignedUrl(asset.storage_path, SIGNED_URL_EXPIRY_SECONDS);

    if (signErr || !signed?.signedUrl) {
      res.status(500).json({ error: 'Unable to generate signed URL.' });
      return;
    }

    res.json({
      ok: true,
      signedUrl: signed.signedUrl,
      expiresIn: SIGNED_URL_EXPIRY_SECONDS,
    });
  });

  // 4. Customer published galleries
  router.get('/api/customer/galleries', requireAuth, async (req, res) => {
    const { data: galleries, error } = await req.supabaseUser
      .from('galleries')
      .select('id, booking_id, title, cover_media_id, photo_count, published_at, created_at')
      .eq('customer_id', req.user.id)
      .eq('is_published', true)
      .order('published_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load galleries.' });
      return;
    }

    const galleryIds = (galleries || []).map((g) => g.id);
    let assets = [];
    if (galleryIds.length > 0) {
      const { data: mediaRows } = await req.supabaseUser
        .from('media_assets')
        .select('id, entity_id, file_name, mime_type, byte_size, created_at')
        .eq('entity_type', 'event_gallery')
        .in('entity_id', galleryIds);
      assets = mediaRows || [];
    }

    res.json({ ok: true, galleries: galleries || [], assets });
  });

  // 5. RM/Admin gallery creation & publishing
  router.post('/api/rm/galleries', requireAuth, requireRole('rm', 'admin'), async (req, res) => {
    const { bookingId, title } = req.body || {};
    if (!bookingId || !title) {
      res.status(400).json({ error: 'bookingId and title are required.' });
      return;
    }
    const { data: booking } = await req.supabaseUser
      .from('event_bookings')
      .select('id, customer_id')
      .eq('id', bookingId)
      .maybeSingle();

    if (!booking) {
      res.status(404).json({ error: 'Booking not found or not assigned to you.' });
      return;
    }

    const { data: gallery, error } = await req.supabaseUser
      .from('galleries')
      .insert({
        booking_id: booking.id,
        customer_id: booking.customer_id,
        title: String(title).trim(),
        is_published: false,
      })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to create gallery.' });
      return;
    }
    res.status(201).json({ ok: true, gallery });
  });

  router.patch('/api/rm/galleries/:id/publish', requireAuth, requireRole('rm', 'admin'), async (req, res) => {
    const isPublished = req.body?.isPublished !== false;
    const { data, error } = await req.supabaseUser
      .from('galleries')
      .update({
        is_published: isPublished,
        ...(isPublished ? { published_at: new Date().toISOString() } : {}),
      })
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update gallery release state.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Gallery not found.' });
      return;
    }
    res.json({ ok: true, gallery: data });
  });

  // 6. Safe media deletion (blocks deleting files attached to active bookings/orders)
  router.delete('/api/media/:id', requireAuth, async (req, res) => {
    const svc = createSupabaseServiceClient();
    if (!svc) {
      res.status(503).json({ error: 'Storage service client not configured.' });
      return;
    }

    const { data: asset } = await svc
      .from('media_assets')
      .select('*')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!asset) {
      res.status(404).json({ error: 'Media asset not found.' });
      return;
    }

    const isAdmin = (req.user.roles || []).includes('admin');
    if (!isAdmin && asset.owner_id !== req.user.id) {
      res.status(403).json({ error: 'Forbidden: you do not own this media asset.' });
      return;
    }

    const { data: activeOrder } = await svc
      .from('product_orders')
      .select('id')
      .eq('id', asset.entity_id)
      .neq('fulfilment_status', 'Cancelled')
      .maybeSingle();

    if (activeOrder) {
      res.status(409).json({ error: 'Cannot delete media attached to an active order.' });
      return;
    }

    await svc.from('media_assets').delete().eq('id', asset.id);
    await svc.storage.from(asset.bucket_name).remove([asset.storage_path]);
    res.json({ ok: true });
  });

  return router;
}
