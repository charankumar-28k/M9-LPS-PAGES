import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_CANDIDATES = [
  path.resolve(__dirname, '../../frontend/operations/src/assets/logo.png'),
  path.resolve(__dirname, '../../frontend/admin/src/assets/logo.png'),
  path.resolve(__dirname, '../../frontend/customer/public/logo.png'),
];

let cachedLogoData = null;

function sanitizePdfText(value) {
  return String(value ?? '')
    .replace(/₹/g, 'Rs. ')
    .replace(/[•·]/g, '-')
    .replace(/[–—]/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapePdfString(text) {
  return sanitizePdfText(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function formatRs(amount) {
  const num = Math.round(Number(amount) || 0);
  return `Rs. ${num.toLocaleString('en-IN')}`;
}

function formatDisplayDate(raw) {
  if (!raw) {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  }
  const str = String(raw).trim();
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) return str;
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return sanitizePdfText(str);
  return `${String(parsed.getDate()).padStart(2, '0')}/${String(parsed.getMonth() + 1).padStart(2, '0')}/${parsed.getFullYear()}`;
}

function wrapText(text, maxChars = 76) {
  const clean = sanitizePdfText(text);
  if (!clean) return [];
  const words = clean.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Decodes an 8-bit RGBA PNG into downsampled RGB + Alpha buffers for PDF XObject embedding.
 * Returns null gracefully if the logo file is missing or unreadable.
 */
function loadEmbeddedLogo() {
  if (cachedLogoData !== null) return cachedLogoData;
  const logoPath = LOGO_CANDIDATES.find((p) => fs.existsSync(p));
  if (!logoPath) {
    cachedLogoData = false;
    return false;
  }

  try {
    const buf = fs.readFileSync(logoPath);
    if (buf.readUInt32BE(0) !== 0x89504e47) {
      cachedLogoData = false;
      return false;
    }
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    const bitDepth = buf[24];
    const colorType = buf[25];
    if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
      cachedLogoData = false;
      return false;
    }

    const idatChunks = [];
    let offset = 8;
    while (offset + 8 <= buf.length) {
      const len = buf.readUInt32BE(offset);
      const type = buf.toString('ascii', offset + 4, offset + 8);
      if (type === 'IDAT') {
        idatChunks.push(buf.subarray(offset + 8, offset + 8 + len));
      } else if (type === 'IEND') {
        break;
      }
      offset += 12 + len;
    }

    const raw = zlib.inflateSync(Buffer.concat(idatChunks));
    const bpp = colorType === 6 ? 4 : 3;
    const stride = width * bpp;
    const pixels = Buffer.alloc(height * stride);

    const paeth = (a, b, c) => {
      const p = a + b - c;
      const pa = Math.abs(p - a);
      const pb = Math.abs(p - b);
      const pc = Math.abs(p - c);
      if (pa <= pb && pa <= pc) return a;
      if (pb <= pc) return b;
      return c;
    };

    for (let y = 0; y < height; y += 1) {
      const rowStart = y * (stride + 1);
      const filter = raw[rowStart];
      const outStart = y * stride;
      for (let x = 0; x < stride; x += 1) {
        const val = raw[rowStart + 1 + x];
        const a = x >= bpp ? pixels[outStart + x - bpp] : 0;
        const b = y > 0 ? pixels[outStart - stride + x] : 0;
        const c = x >= bpp && y > 0 ? pixels[outStart - stride + x - bpp] : 0;
        let recon = val;
        if (filter === 1) recon = (val + a) & 0xff;
        else if (filter === 2) recon = (val + b) & 0xff;
        else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
        else if (filter === 4) recon = (val + paeth(a, b, c)) & 0xff;
        pixels[outStart + x] = recon;
      }
    }

    // Downsample 4x for fast, compact PDF output (~400x133)
    const step = width > 800 ? 4 : 1;
    const outW = Math.floor(width / step);
    const outH = Math.floor(height / step);
    const rgb = Buffer.alloc(outW * outH * 3);
    const alpha = colorType === 6 ? Buffer.alloc(outW * outH) : null;

    for (let oy = 0; oy < outH; oy += 1) {
      const sy = oy * step;
      for (let ox = 0; ox < outW; ox += 1) {
        const sx = ox * step;
        const srcIdx = (sy * width + sx) * bpp;
        const dstRgb = (oy * outW + ox) * 3;
        rgb[dstRgb] = pixels[srcIdx];
        rgb[dstRgb + 1] = pixels[srcIdx + 1];
        rgb[dstRgb + 2] = pixels[srcIdx + 2];
        if (alpha) {
          alpha[oy * outW + ox] = pixels[srcIdx + 3];
        }
      }
    }

    cachedLogoData = {
      width: outW,
      height: outH,
      rgbCompressed: zlib.deflateSync(rgb),
      alphaCompressed: alpha ? zlib.deflateSync(alpha) : null,
    };
    return cachedLogoData;
  } catch {
    cachedLogoData = false;
    return false;
  }
}

/**
 * Estimates text width in Helvetica/Times for right/center alignment.
 */
function approxWidth(text, size, bold = false) {
  const factor = bold ? 0.54 : 0.50;
  return sanitizePdfText(text).length * size * factor;
}

function buildBrandedPdfDocument({
  documentTitle,
  metaLeft,
  metaCenter,
  metaRight,
  sections,
  termsLines,
  preparedByLeft,
}) {
  const pageW = 595;
  const pageH = 842;
  const marginX = 52;
  const contentRight = pageW - marginX;
  const labelX = marginX;
  const valueColX = 175;
  const gold = '0.67 0.52 0.24';
  const dark = '0.16 0.15 0.14';
  const muted = '0.38 0.36 0.34';

  const logo = loadEmbeddedLogo();
  const ops = [];

  // Watermark in center of page
  if (logo) {
    const wmW = 300;
    const wmH = Math.round((logo.height / logo.width) * wmW);
    const wmX = Math.round((pageW - wmW) / 2);
    const wmY = Math.round((pageH - wmH) / 2) - 10;
    ops.push(`q /GSwm gs ${wmW} 0 0 ${wmH} ${wmX} ${wmY} cm /Im1 Do Q`);
  }

  let y = 785;

  // Header logo
  if (logo) {
    const logoW = 156;
    const logoH = Math.round((logo.height / logo.width) * logoW);
    const logoX = Math.round((pageW - logoW) / 2);
    const logoY = y - logoH + 22;
    ops.push(`q ${logoW} 0 0 ${logoH} ${logoX} ${logoY} cm /Im1 Do Q`);
    y = logoY - 14;
  } else {
    const brandText = 'Memories 9';
    const bx = Math.round((pageW - approxWidth(brandText, 24, true)) / 2);
    ops.push(`BT /F3 24 Tf ${gold} rg 1 0 0 1 ${bx} ${y} Tm (${escapePdfString(brandText)}) Tj ET`);
    y -= 22;
  }

  // Tagline
  const tagline = 'Capture - Create - Cherish';
  const tagX = Math.round((pageW - approxWidth(tagline, 9.5, false)) / 2);
  ops.push(`BT /F1 9.5 Tf ${muted} rg 1 0 0 1 ${tagX} ${y} Tm (${escapePdfString(tagline)}) Tj ET`);
  y -= 26;

  // Document Title
  const titleX = Math.round((pageW - approxWidth(documentTitle, 15.5, true)) / 2);
  ops.push(`BT /F2 15.5 Tf 0.08 0.08 0.08 rg 1 0 0 1 ${titleX} ${y} Tm (${escapePdfString(documentTitle)}) Tj ET`);
  y -= 14;

  // Top Gold Rule
  ops.push(`1.1 w ${gold} RG ${marginX} ${y} m ${contentRight} ${y} l S 0 0 0 RG`);
  y -= 16;

  // Meta Row (Left / Center / Right)
  ops.push(`BT /F1 9.5 Tf ${dark} rg 1 0 0 1 ${marginX} ${y} Tm (${escapePdfString(metaLeft)}) Tj ET`);
  const centerX = Math.round((pageW - approxWidth(metaCenter, 9.5, false)) / 2);
  ops.push(`BT /F1 9.5 Tf ${dark} rg 1 0 0 1 ${centerX} ${y} Tm (${escapePdfString(metaCenter)}) Tj ET`);
  const rightX = Math.round(contentRight - approxWidth(metaRight, 9.5, false));
  ops.push(`BT /F1 9.5 Tf ${dark} rg 1 0 0 1 ${rightX} ${y} Tm (${escapePdfString(metaRight)}) Tj ET`);
  y -= 12;

  // Bottom Meta Gold Rule
  ops.push(`0.8 w ${gold} RG ${marginX} ${y} m ${contentRight} ${y} l S 0 0 0 RG`);
  y -= 28;

  // Sections
  for (const sec of sections) {
    if (y < 120) break;
    ops.push(`BT /F2 10.5 Tf ${gold} rg 1 0 0 1 ${labelX} ${y} Tm (${escapePdfString(sec.heading)}) Tj ET`);
    y -= 8;
    ops.push(`0.6 w ${gold} RG ${marginX} ${y} m ${contentRight} ${y} l S 0 0 0 RG`);
    y -= 18;

    if (sec.type === 'kv') {
      for (const row of sec.rows) {
        if (y < 95) break;
        const font = row.bold ? '/F2' : '/F1';
        const valStr = sanitizePdfText(row.value || '-');
        ops.push(`BT ${font} 10 Tf ${row.bold ? '0.08 0.08 0.08' : muted} rg 1 0 0 1 ${labelX} ${y} Tm (${escapePdfString(row.label)}) Tj ET`);

        if (row.alignRight) {
          const rx = Math.round(contentRight - approxWidth(valStr, 10, row.bold));
          ops.push(`BT ${font} 10 Tf ${row.bold ? '0.08 0.08 0.08' : dark} rg 1 0 0 1 ${rx} ${y} Tm (${escapePdfString(valStr)}) Tj ET`);
          y -= 19;
        } else {
          const wrapped = wrapText(valStr, 62);
          if (wrapped.length <= 1) {
            ops.push(`BT ${font} 10 Tf ${dark} rg 1 0 0 1 ${valueColX} ${y} Tm (${escapePdfString(valStr)}) Tj ET`);
            y -= 19;
          } else {
            for (const line of wrapped) {
              if (y < 95) break;
              ops.push(`BT ${font} 10 Tf ${dark} rg 1 0 0 1 ${valueColX} ${y} Tm (${escapePdfString(line)}) Tj ET`);
              y -= 15;
            }
            y -= 4;
          }
        }
      }
      y -= 10;
    } else if (sec.type === 'transactions') {
      for (const tx of sec.rows) {
        if (y < 95) break;
        const line = `${tx.date}  |  ${tx.type}  |  ${tx.method}  |  Ref: ${tx.ref}`;
        ops.push(`BT /F1 9 Tf ${dark} rg 1 0 0 1 ${labelX} ${y} Tm (${escapePdfString(line)}) Tj ET`);
        const rightText = `${tx.amount} (${tx.status})`;
        const rx = Math.round(contentRight - approxWidth(rightText, 9, true));
        ops.push(`BT /F2 9 Tf ${dark} rg 1 0 0 1 ${rx} ${y} Tm (${escapePdfString(rightText)}) Tj ET`);
        y -= 16;
      }
      y -= 10;
    }
  }

  // Terms & Conditions
  if (termsLines.length > 0 && y >= 110) {
    ops.push(`BT /F2 10.5 Tf ${gold} rg 1 0 0 1 ${labelX} ${y} Tm (TERMS & CONDITIONS) Tj ET`);
    y -= 8;
    ops.push(`0.6 w ${gold} RG ${marginX} ${y} m ${contentRight} ${y} l S 0 0 0 RG`);
    y -= 17;
    for (const rawTerm of termsLines) {
      for (const line of wrapText(rawTerm, 88)) {
        if (y < 90) break;
        ops.push(`BT /F1 9.5 Tf ${dark} rg 1 0 0 1 ${labelX} ${y} Tm (${escapePdfString(line)}) Tj ET`);
        y -= 14;
      }
    }
  }

  // Footer
  const footerLineY = 76;
  ops.push(`0.6 w ${gold} RG ${marginX} ${footerLineY} m ${contentRight} ${footerLineY} l S 0 0 0 RG`);
  ops.push(`BT /F1 9.5 Tf ${muted} rg 1 0 0 1 ${marginX} ${footerLineY - 15} Tm (${escapePdfString(preparedByLeft)}) Tj ET`);
  const studioRight = 'MEMORIES 9 STUDIO';
  const studioX = Math.round(contentRight - approxWidth(studioRight, 9.5, true));
  ops.push(`BT /F2 9.5 Tf ${gold} rg 1 0 0 1 ${studioX} ${footerLineY - 15} Tm (${studioRight}) Tj ET`);

  // Thank You footer
  const thankText = 'Thank You';
  const tyY = 32;
  const thankW = approxWidth(thankText, 20, true);
  const thankX = Math.round((pageW - thankW) / 2);
  ops.push(`0.8 w ${gold} RG ${marginX} ${tyY + 6} m ${thankX - 16} ${tyY + 6} l S`);
  ops.push(`0.8 w ${gold} RG ${thankX + thankW + 16} ${tyY + 6} m ${contentRight} ${tyY + 6} l S 0 0 0 RG`);
  ops.push(`BT /F3 20 Tf ${gold} rg 1 0 0 1 ${thankX} ${tyY} Tm (${thankText}) Tj ET`);

  const contentStream = Buffer.from(ops.join('\n'), 'utf8');

  // Assemble PDF objects
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  addObj('<< /Type /Catalog /Pages 2 0 R >>');
  addObj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  const pageObjIdx = addObj(''); // placeholder 3
  const font1Idx = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const font2Idx = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  const font3Idx = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Times-BoldItalic >>');
  const gsWmIdx = addObj('<< /Type /ExtGState /ca 0.08 /CA 0.08 >>');

  let im1Idx = null;
  if (logo) {
    let smaskIdx = null;
    if (logo.alphaCompressed) {
      smaskIdx = addObj(
        Buffer.concat([
          Buffer.from(`<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /Length ${logo.alphaCompressed.length} >>\nstream\n`, 'utf8'),
          logo.alphaCompressed,
          Buffer.from('\nendstream', 'utf8'),
        ])
      );
    }
    const smaskPart = smaskIdx ? ` /SMask ${smaskIdx} 0 R` : '';
    im1Idx = addObj(
      Buffer.concat([
        Buffer.from(`<< /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode${smaskPart} /Length ${logo.rgbCompressed.length} >>\nstream\n`, 'utf8'),
        logo.rgbCompressed,
        Buffer.from('\nendstream', 'utf8'),
      ])
    );
  }

  const contentIdx = addObj(
    Buffer.concat([
      Buffer.from(`<< /Length ${contentStream.length} >>\nstream\n`, 'utf8'),
      contentStream,
      Buffer.from('\nendstream', 'utf8'),
    ])
  );

  const xobjectDict = im1Idx ? ` /XObject << /Im1 ${im1Idx} 0 R >>` : '';
  objects[pageObjIdx - 1] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /Font << /F1 ${font1Idx} 0 R /F2 ${font2Idx} 0 R /F3 ${font3Idx} 0 R >> /ExtGState << /GSwm ${gsWmIdx} 0 R >>${xobjectDict} >> /Contents ${contentIdx} 0 R >>`;

  const chunks = [Buffer.from('%PDF-1.4\n', 'utf8')];
  const offsets = [0];
  let bytePos = chunks[0].length;

  objects.forEach((obj, i) => {
    offsets.push(bytePos);
    const header = Buffer.from(`${i + 1} 0 obj\n`, 'utf8');
    const bodyBuf = Buffer.isBuffer(obj) ? obj : Buffer.from(obj, 'utf8');
    const footer = Buffer.from('\nendobj\n', 'utf8');
    chunks.push(header, bodyBuf, footer);
    bytePos += header.length + bodyBuf.length + footer.length;
  });

  const xrefPos = bytePos;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i < offsets.length; i += 1) {
    xrefLines.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  xrefLines.push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);
  chunks.push(Buffer.from(xrefLines.join(''), 'utf8'));

  return Buffer.concat(chunks);
}

/**
 * Generates the Memories 9 Customer Quotation PDF buffer matching the official template.
 */
export function generateQuotationPdfBuffer({ quotation, enquiry, items = [], customerName, rmName }) {
  const base = Number(quotation?.subtotal_amount ?? quotation?.total_amount ?? 0);
  const discount = Number(quotation?.discount_amount ?? 0);
  const tax = Number(quotation?.tax_amount ?? 0);
  const finalPayable = Number(quotation?.total_amount ?? Math.max(0, base - discount + tax));
  const advancePercent = Number(quotation?.advance_percent ?? 30);
  const advanceAmount = Math.round((finalPayable * advancePercent) / 100);
  const balanceDue = Math.max(0, finalPayable - advanceAmount);

  const serviceNames = Array.isArray(items) && items.length > 0
    ? items.map((it) => it.item_name || it.itemName).filter(Boolean).join(', ')
    : Array.isArray(enquiry?.selected_services) && enquiry.selected_services.length > 0
      ? enquiry.selected_services.join(', ')
      : 'Full Event Coverage, Edited Digital Gallery';

  const pkgLabel = [quotation?.title || 'Custom Photography Package', enquiry?.package_type]
    .filter(Boolean)
    .join(' ');
  const venueLabel = [enquiry?.venue_name, enquiry?.city].filter(Boolean).join(', ') || 'TBD';

  const paymentRows = [
    { label: 'Base Package Amount', value: formatRs(base), alignRight: true },
  ];
  if (discount > 0) {
    paymentRows.push({ label: 'Discount', value: `- ${formatRs(discount)}`, alignRight: true });
  }
  if (tax > 0) {
    paymentRows.push({ label: 'Tax / GST', value: formatRs(tax), alignRight: true });
  }
  paymentRows.push(
    { label: 'Final Payable Amount', value: formatRs(finalPayable), bold: true, alignRight: true },
    { label: `Advance Required (${advancePercent}%)`, value: formatRs(advanceAmount), alignRight: true },
    { label: 'Balance Due', value: formatRs(balanceDue), alignRight: true }
  );

  const rawTerms = quotation?.terms || '30% advance payment locks the event date.\nRemaining balance is due prior to final delivery.';
  const termsLines = String(rawTerms).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  return buildBrandedPdfDocument({
    documentTitle: 'CUSTOMER QUOTATION',
    metaLeft: `Quotation ID: ${quotation?.quotation_number || quotation?.id || 'QTN'}`,
    metaCenter: `Date: ${formatDisplayDate(quotation?.sent_at || quotation?.created_at)}`,
    metaRight: `Status: ${quotation?.status || 'Sent'}`,
    sections: [
      {
        heading: 'CUSTOMER & EVENT',
        type: 'kv',
        rows: [
          { label: 'Customer', value: customerName || enquiry?.customer_name || 'Customer' },
          { label: 'Enquiry No.', value: enquiry?.enquiry_number || quotation?.enquiry_id || '-' },
          { label: 'Event', value: enquiry?.event_type || quotation?.category || 'Photography' },
          { label: 'Event Date', value: enquiry?.event_date || 'TBD' },
          { label: 'Venue', value: venueLabel },
        ],
      },
      {
        heading: 'PACKAGE & SERVICES',
        type: 'kv',
        rows: [
          { label: 'Package', value: pkgLabel },
          { label: 'Service', value: serviceNames },
        ],
      },
      {
        heading: 'PAYMENT SUMMARY',
        type: 'kv',
        rows: paymentRows,
      },
    ],
    termsLines,
    preparedByLeft: `Prepared By: ${rmName || 'Relationship Manager'}`,
  });
}

/**
 * Generates the Memories 9 Event E-Bill & Payment Receipt PDF buffer.
 */
export function generateEBillPdfBuffer({
  booking,
  enquiry,
  quotation,
  items = [],
  transactions = [],
  customerName,
  customerPhone,
  customerEmail,
  rmName,
}) {
  const totalPackage = Number(booking?.total_package_amount ?? quotation?.total_amount ?? 0);
  const verifiedTx = (transactions || []).filter(
    (t) => t.verification_status === 'Verified' || t.status === 'Verified' || t.status === 'Paid'
  );
  const advancePaid = verifiedTx
    .filter((t) => (t.payment_type || 'advance') === 'advance')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const balancePaid = verifiedTx
    .filter((t) => ['partial', 'final', 'booking_balance'].includes(t.payment_type))
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalPaid = advancePaid + balancePaid > 0
    ? advancePaid + balancePaid
    : Number(booking?.advance_amount || 0);
  const balanceDue = Math.max(0, totalPackage - totalPaid);
  const paymentStatusLabel =
    totalPackage > 0 && balanceDue <= 0
      ? 'Fully Paid'
      : totalPaid > 0
        ? 'Advance Verified'
        : booking?.verification_status || 'Pending';

  const serviceNames = Array.isArray(items) && items.length > 0
    ? items.map((it) => it.item_name || it.itemName).filter(Boolean).join(', ')
    : Array.isArray(enquiry?.selected_services) && enquiry.selected_services.length > 0
      ? enquiry.selected_services.join(', ')
      : 'Full Event Coverage, Edited Digital Gallery';

  const venueLabel = [booking?.venue_name || enquiry?.venue_name, enquiry?.city].filter(Boolean).join(', ') || 'TBD';

  const sections = [
    {
      heading: 'CUSTOMER & EVENT',
      type: 'kv',
      rows: [
        { label: 'Customer', value: customerName || enquiry?.customer_name || 'Customer' },
        ...(customerPhone ? [{ label: 'Phone', value: customerPhone }] : []),
        ...(customerEmail ? [{ label: 'Email', value: customerEmail }] : []),
        { label: 'Enquiry No.', value: enquiry?.enquiry_number || '-' },
        { label: 'Booking No.', value: booking?.booking_number || booking?.id || '-' },
        { label: 'Event', value: booking?.event_type || enquiry?.event_type || 'Photography' },
        { label: 'Event Date', value: booking?.event_date || enquiry?.event_date || 'TBD' },
        { label: 'Venue', value: venueLabel },
      ],
    },
    {
      heading: 'PACKAGE & SERVICES',
      type: 'kv',
      rows: [
        { label: 'Package', value: booking?.title || quotation?.title || 'Event Photography Package' },
        ...(quotation?.quotation_number ? [{ label: 'Quotation Ref.', value: quotation.quotation_number }] : []),
        { label: 'Service', value: serviceNames },
      ],
    },
    {
      heading: 'PAYMENT & INVOICE SUMMARY',
      type: 'kv',
      rows: [
        { label: 'Total Package Amount', value: formatRs(totalPackage), alignRight: true },
        { label: 'Advance Paid (Verified)', value: formatRs(advancePaid), alignRight: true },
        { label: 'Balance Paid (Verified)', value: formatRs(balancePaid), alignRight: true },
        { label: 'Total Amount Paid', value: formatRs(totalPaid), bold: true, alignRight: true },
        { label: 'Balance Due', value: formatRs(balanceDue), bold: true, alignRight: true },
        { label: 'Payment Status', value: paymentStatusLabel, alignRight: true },
      ],
    },
  ];

  if (transactions && transactions.length > 0) {
    sections.push({
      heading: 'PAYMENT TRANSACTIONS',
      type: 'transactions',
      rows: transactions.map((t) => ({
        date: formatDisplayDate(t.payment_date || t.created_at),
        type: String(t.payment_type || 'advance').toUpperCase(),
        method: t.method || 'Manual',
        ref: t.transaction_ref || '-',
        amount: formatRs(t.amount),
        status: t.verification_status || t.status || 'Pending',
      })),
    });
  }

  return buildBrandedPdfDocument({
    documentTitle: 'EVENT INVOICE & RECEIPT',
    metaLeft: `Invoice No: ${booking?.booking_number || booking?.id || 'INV'}`,
    metaCenter: `Date: ${formatDisplayDate(booking?.confirmed_at || booking?.created_at)}`,
    metaRight: `Status: ${booking?.status || 'Confirmed'}`,
    sections,
    termsLines: [
      'This is an official computer-generated Event Invoice from Memories 9 Studio.',
      'All verified advance and balance payments are recorded against your event booking.',
    ],
    preparedByLeft: `Relationship Manager: ${rmName || 'Relationship Manager'}`,
  });
}
