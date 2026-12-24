import { MEDIA_PURPOSE_CONFIG } from './storageConfig.js';

/**
 * Sanitizes an original filename for metadata display only.
 * Never used as a storage path key.
 */
export function sanitizeFileName(name = '') {
  return String(name)
    .replace(/[/\\]/g, '_')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .slice(0, 120) || 'file';
}

export function getSafeExtension(fileName = '') {
  const clean = String(fileName).trim().toLowerCase();
  const idx = clean.lastIndexOf('.');
  if (idx <= 0 || idx === clean.length - 1) return '';
  return clean.slice(idx + 1).replace(/[^a-z0-9]/g, '');
}

export function isPathTraversalAttempt(pathStr = '') {
  const p = String(pathStr);
  return p.includes('..') || p.includes('\\') || p.startsWith('/') || p.includes('\0');
}

/**
 * Checks magic bytes for common supported file types (JPEG, PNG, WebP, PDF).
 * Note: Magic-byte + MIME validation is NOT equivalent to antivirus/malware scanning.
 */
export async function verifyFileSignature(file, mimeType) {
  if (!file || typeof file.slice !== 'function') return true; // Non-Browser File fallback
  const buf = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (buf.length < 4) return false;

  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === 'image/webp') {
    return (
      buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
      buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
    );
  }
  if (mimeType === 'application/pdf') {
    return buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46;
  }
  return true;
}

export async function validateUploadFile(file, purpose) {
  const rules = MEDIA_PURPOSE_CONFIG[purpose];
  if (!rules) {
    return { valid: false, error: 'Unsupported upload purpose.' };
  }
  if (!file || typeof file.size !== 'number' || file.size <= 0) {
    return { valid: false, error: 'File is empty or corrupted.' };
  }
  if (file.size > rules.maxBytes) {
    const maxMb = Math.round(rules.maxBytes / (1024 * 1024));
    return { valid: false, error: `File exceeds maximum allowed size (${maxMb} MB).` };
  }

  const ext = getSafeExtension(file.name);
  if (!ext || !rules.allowedExtensions.includes(ext)) {
    return { valid: false, error: `File type .${ext || 'unknown'} is not allowed.` };
  }

  const mime = String(file.type || '').toLowerCase();
  if (!mime || !rules.allowedMimeTypes.includes(mime)) {
    return { valid: false, error: 'Unsupported or unsafe MIME type.' };
  }

  const sigOk = await verifyFileSignature(file, mime);
  if (!sigOk) {
    return { valid: false, error: 'File content does not match declared file format.' };
  }

  return {
    valid: true,
    safeFileName: sanitizeFileName(file.name),
    ext,
    mimeType: mime,
    byteSize: file.size,
  };
}
