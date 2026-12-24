import { createSupabaseServiceClient } from './supabase.js';
import { generateEBillPdfBuffer, generateQuotationPdfBuffer } from './pdfGenerator.js';

/**
 * Uploads a PDF buffer to Supabase Storage and records/updates its `media_assets` row.
 */
async function persistPdfAsset({
  bucketName,
  storagePath,
  fileName,
  ownerId,
  entityType,
  entityId,
  pdfBuffer,
}) {
  const svc = createSupabaseServiceClient();
  if (!svc) return { stored: false, reason: 'Supabase service client not configured' };

  const { error: uploadErr } = await svc.storage
    .from(bucketName)
    .upload(storagePath, pdfBuffer, {
      contentType: 'application/pdf',
      upsert: true,
    });

  if (uploadErr) {
    console.warn(`[pdfStorage] Storage upload failed (${bucketName}/${storagePath}):`, uploadErr.message);
    return { stored: false, reason: uploadErr.message };
  }

  const { data: existingAsset } = await svc
    .from('media_assets')
    .select('id')
    .eq('storage_path', storagePath)
    .maybeSingle();

  if (existingAsset?.id) {
    await svc
      .from('media_assets')
      .update({
        file_name: fileName,
        mime_type: 'application/pdf',
        byte_size: pdfBuffer.length,
        updated_at: new Date().toISOString(),
      })
      .eq('id', existingAsset.id);
  } else {
    await svc
      .from('media_assets')
      .insert({
        owner_id: ownerId,
        entity_type: entityType,
        entity_id: entityId,
        bucket_name: bucketName,
        storage_path: storagePath,
        file_name: fileName,
        mime_type: 'application/pdf',
        byte_size: pdfBuffer.length,
        is_private: true,
      });
  }

  return { stored: true, bucketName, storagePath, fileName };
}

/**
 * Generates the Quotation PDF, stores it in `quotation-docs` + `media_assets`, and returns the Buffer.
 */
export async function generateAndStoreQuotationPdf({ quotationId, svcOverride = null }) {
  const svc = svcOverride || createSupabaseServiceClient();
  if (!svc) return { error: 'Supabase service client not configured.' };

  const { data: quotation, error: qErr } = await svc
    .from('quotations')
    .select('*, quotation_items(*)')
    .eq('id', quotationId)
    .maybeSingle();

  if (qErr || !quotation) {
    return { error: qErr?.message || 'Quotation not found.' };
  }

  const [{ data: enquiry }, { data: customerProfile }, { data: rmProfile }] = await Promise.all([
    svc.from('event_enquiries').select('*').eq('id', quotation.enquiry_id).maybeSingle(),
    svc.from('profiles').select('full_name').eq('id', quotation.customer_id).maybeSingle(),
    quotation.created_by_rm_id
      ? svc.from('profiles').select('full_name').eq('id', quotation.created_by_rm_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const items = Array.isArray(quotation.quotation_items)
    ? [...quotation.quotation_items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    : [];

  const pdfBuffer = generateQuotationPdfBuffer({
    quotation,
    enquiry,
    items,
    customerName: customerProfile?.full_name || enquiry?.customer_name || 'Customer',
    rmName: rmProfile?.full_name || 'Relationship Manager',
  });

  const safeNum = String(quotation.quotation_number || quotation.id).replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `${safeNum}.pdf`;
  const storagePath = `${quotation.customer_id}/${quotation.id}/${fileName}`;

  const storageResult = await persistPdfAsset({
    bucketName: 'quotation-docs',
    storagePath,
    fileName,
    ownerId: quotation.customer_id,
    entityType: 'quotation_doc',
    entityId: quotation.id,
    pdfBuffer,
  });

  return { pdfBuffer, fileName, quotation, storageResult };
}

/**
 * Generates the Event E-Bill PDF for an enquiry/booking, stores it in `delivery-files` + `media_assets`, and returns the Buffer.
 */
export async function generateAndStoreEventEBillPdf({ enquiryId, customerId = null }) {
  const svc = createSupabaseServiceClient();
  if (!svc) return { error: 'Supabase service client not configured.' };

  let enqQuery = svc.from('event_enquiries').select('*').eq('id', enquiryId);
  if (customerId) enqQuery = enqQuery.eq('customer_id', customerId);
  const { data: enquiry, error: enqErr } = await enqQuery.maybeSingle();

  if (enqErr || !enquiry) {
    return { error: 'Event enquiry not found.', status: 404 };
  }

  const { data: booking } = await svc
    .from('event_bookings')
    .select('*')
    .eq('enquiry_id', enquiry.id)
    .maybeSingle();

  if (!booking) {
    return { error: 'Invoice is available once the event booking is confirmed.', status: 404 };
  }

  const [{ data: quotation }, { data: transactions }, { data: customerProfile }, { data: rmProfile }] =
    await Promise.all([
      booking.quotation_id
        ? svc.from('quotations').select('*, quotation_items(*)').eq('id', booking.quotation_id).maybeSingle()
        : svc
            .from('quotations')
            .select('*, quotation_items(*)')
            .eq('enquiry_id', enquiry.id)
            .neq('status', 'Draft')
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
      svc
        .from('payment_transactions')
        .select('*')
        .or(`booking_id.eq.${booking.id},enquiry_id.eq.${enquiry.id}`)
        .order('created_at', { ascending: true }),
      svc.from('profiles').select('full_name, phone, email').eq('id', booking.customer_id).maybeSingle(),
      booking.assigned_rm_id
        ? svc.from('profiles').select('full_name').eq('id', booking.assigned_rm_id).maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  const items = Array.isArray(quotation?.quotation_items)
    ? [...quotation.quotation_items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    : [];

  const pdfBuffer = generateEBillPdfBuffer({
    booking,
    enquiry,
    quotation,
    items,
    transactions: transactions || [],
    customerName: customerProfile?.full_name || enquiry.customer_name || 'Customer',
    customerPhone: customerProfile?.phone || enquiry.customer_phone || '',
    customerEmail: customerProfile?.email || enquiry.customer_email || '',
    rmName: rmProfile?.full_name || 'Relationship Manager',
  });

  const safeNum = String(booking.booking_number || booking.id).replace(/[^a-zA-Z0-9_-]/g, '_');
  const fileName = `INVOICE-${safeNum}.pdf`;
  const storagePath = `${booking.customer_id}/${booking.id}/${fileName}`;

  const storageResult = await persistPdfAsset({
    bucketName: 'delivery-files',
    storagePath,
    fileName,
    ownerId: booking.customer_id,
    entityType: 'delivery_proof',
    entityId: booking.id,
    pdfBuffer,
  });

  return { pdfBuffer, fileName, booking, storageResult };
}
