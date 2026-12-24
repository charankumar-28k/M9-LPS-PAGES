/**
 * Canonical Supabase Storage bucket & security configuration.
 * All 5 buckets are private (public = false).
 */

export const STORAGE_BUCKETS = Object.freeze({
  CUSTOMER_UPLOADS: 'customer-uploads',
  EVENT_GALLERIES: 'event-galleries',
  QUOTATION_DOCS: 'quotation-docs',
  ORDER_ARTIFACTS: 'order-artifacts',
  DELIVERY_FILES: 'delivery-files',
  PAYMENT_PROOFS: 'payment-proofs',
});

export const SIGNED_URL_EXPIRY_SECONDS = 120; // 2 minutes

export const MEDIA_PURPOSE_CONFIG = Object.freeze({
  profile_photo: {
    bucket: STORAGE_BUCKETS.CUSTOMER_UPLOADS,
    entityType: 'product_upload',
    maxBytes: 5 * 1024 * 1024, // 5 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['jpg', 'jpeg', 'png', 'webp'],
  },
  product_upload: {
    bucket: STORAGE_BUCKETS.CUSTOMER_UPLOADS,
    entityType: 'product_upload',
    maxBytes: 25 * 1024 * 1024, // 25 MB for high-res photography
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'],
    allowedExtensions: ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'],
  },
  product_customization: {
    bucket: STORAGE_BUCKETS.ORDER_ARTIFACTS,
    entityType: 'product_customization',
    maxBytes: 25 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    allowedExtensions: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
  },
  event_gallery: {
    bucket: STORAGE_BUCKETS.EVENT_GALLERIES,
    entityType: 'event_gallery',
    maxBytes: 30 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['jpg', 'jpeg', 'png', 'webp'],
  },
  quotation_doc: {
    bucket: STORAGE_BUCKETS.QUOTATION_DOCS,
    entityType: 'quotation_doc',
    maxBytes: 10 * 1024 * 1024,
    allowedMimeTypes: ['application/pdf'],
    allowedExtensions: ['pdf'],
  },
  order_bundle: {
    bucket: STORAGE_BUCKETS.ORDER_ARTIFACTS,
    entityType: 'order_bundle',
    maxBytes: 50 * 1024 * 1024,
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
    allowedExtensions: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  delivery_proof: {
    bucket: STORAGE_BUCKETS.DELIVERY_FILES,
    entityType: 'delivery_proof',
    maxBytes: 25 * 1024 * 1024,
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['pdf', 'jpg', 'jpeg', 'png', 'webp'],
  },
  payment_proof: {
    bucket: STORAGE_BUCKETS.PAYMENT_PROOFS,
    entityType: 'payment_proof',
    maxBytes: 10 * 1024 * 1024, // 10 MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['jpg', 'jpeg', 'png', 'webp'],
  },
});
