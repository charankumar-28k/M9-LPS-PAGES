// Pure-JS STORE (.zip) archive builder with valid CRC32 checksums (no external dependencies).

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function dataUrlToBytes(dataUrl) {
  const parts = String(dataUrl || '').split(',');
  const base64 = parts[1] || parts[0] || '';
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

export function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function buildZipUint8Array(entries) {
  const encoder = new TextEncoder();
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data =
      entry.data instanceof Uint8Array
        ? entry.data
        : encoder.encode(String(entry.data ?? ''));
    const crc = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Compression method: 0 = STORE
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central file header signature
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    localChunks.push(localHeader, data);
    centralChunks.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  let centralSize = 0;
  for (const c of centralChunks) centralSize += c.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); // End of central directory signature
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalSize);
  let pos = 0;
  for (const chunk of localChunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  for (const chunk of centralChunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  out.set(eocd, pos);
  return out;
}

function sanitizeFileName(name, idx) {
  const safe = String(name || `photo-${idx + 1}.jpg`)
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return safe || `photo-${idx + 1}.jpg`;
}

export function createOrderZipBundle(orderMeta, uploadedPhotos = []) {
  const orderId = orderMeta?.orderId || orderMeta?.id || 'ORDER';
  const customization = orderMeta?.customization || {};

  const detailsLines = [
    `Memories 9 — Product Order Package`,
    `===================================`,
    `Order ID       : ${orderId}`,
    `Product        : ${orderMeta?.title || orderMeta?.eventType || 'Photo Keepsake'}`,
    `Category       : ${orderMeta?.category || customization.category || 'Photo Keepsakes'}`,
    `Amount         : ${orderMeta?.amount || orderMeta?.budget || '—'}`,
    `Customer Name  : ${orderMeta?.customerName || 'Ananya Sharma'}`,
    `Phone          : ${orderMeta?.phone || '+91 98450 11223'}`,
    `Email          : ${orderMeta?.email || 'ananya.sharma@memories9.com'}`,
    `Delivery Addr  : ${orderMeta?.address || orderMeta?.venue || orderMeta?.city || '—'}`,
    `Specifications : ${orderMeta?.specs || '—'}`,
    `Size / Format  : ${customization.size || '—'}`,
    `Material       : ${customization.material || '—'}`,
    `Finish         : ${customization.finish || '—'}`,
    `Template       : ${customization.template || '—'}`,
    `Engraving      : ${customization.engraving || 'None'}`,
    `Designer Notes : ${customization.designerNotes || 'None'}`,
    `Uploaded Files : ${uploadedPhotos.length} photo(s)`,
  ];

  const entries = [
    {
      name: `${orderId}/order-details.txt`,
      data: detailsLines.join('\n'),
    },
    {
      name: `${orderId}/order-details.json`,
      data: JSON.stringify(
        {
          orderId,
          title: orderMeta?.title || orderMeta?.eventType,
          customerName: orderMeta?.customerName,
          email: orderMeta?.email,
          phone: orderMeta?.phone,
          address: orderMeta?.address || orderMeta?.venue,
          amount: orderMeta?.amount || orderMeta?.budget,
          specs: orderMeta?.specs,
          customization,
          photoFiles: uploadedPhotos.map((p, i) => `photos/${String(i + 1).padStart(2, '0')}-${sanitizeFileName(p.name, i)}`),
        },
        null,
        2
      ),
    },
  ];

  uploadedPhotos.forEach((photo, idx) => {
    if (!photo?.dataUrl) return;
    entries.push({
      name: `${orderId}/photos/${String(idx + 1).padStart(2, '0')}-${sanitizeFileName(photo.name, idx)}`,
      data: dataUrlToBytes(photo.dataUrl),
    });
  });

  const zipBytes = buildZipUint8Array(entries);
  return {
    fileName: `${orderId}-order-bundle.zip`,
    base64: bytesToBase64(zipBytes),
    fileCount: entries.length,
    photoCount: uploadedPhotos.length,
    sizeBytes: zipBytes.length,
    generatedAt: new Date().toISOString(),
  };
}
