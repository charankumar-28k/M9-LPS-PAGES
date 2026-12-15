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
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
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
    cv.setUint32(0, 0x02014b50, true);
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
  ev.setUint32(0, 0x06054b50, true);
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

export function downloadOrderZipFile(order) {
  if (!order) return;
  const orderId = order.orderId || order.id || 'ORDER';
  const fileName = order.orderZip?.fileName || `${orderId}-order-bundle.zip`;

  let bytes;
  if (order.orderZip?.base64) {
    bytes = dataUrlToBytes(`data:application/zip;base64,${order.orderZip.base64}`);
  } else {
    const photos = Array.isArray(order.uploadedPhotos) ? order.uploadedPhotos : [];
    const customization = order.customization || {};
    const entries = [
      {
        name: `${orderId}/order-details.txt`,
        data: [
          `Memories 9 — Product Order Package`,
          `Order ID: ${orderId}`,
          `Product: ${order.title || ''}`,
          `Customer: ${order.customerName || ''}`,
          `Phone: ${order.phone || ''}`,
          `Email: ${order.email || ''}`,
          `Address: ${order.address || order.city || ''}`,
          `Amount: ${order.amount || ''}`,
          `Specs: ${order.specs || ''}`,
          `Engraving: ${customization.engraving || 'None'}`,
          `Designer Notes: ${customization.designerNotes || 'None'}`,
          `Photos: ${photos.length}`,
        ].join('\n'),
      },
    ];
    photos.forEach((p, idx) => {
      if (!p?.dataUrl) return;
      entries.push({
        name: `${orderId}/photos/${String(idx + 1).padStart(2, '0')}-${sanitizeFileName(p.name, idx)}`,
        data: dataUrlToBytes(p.dataUrl),
      });
    });
    bytes = buildZipUint8Array(entries);
  }

  const blob = new Blob([bytes], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
