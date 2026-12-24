import { parseInrAmount } from './customerUtils';
import { supabase } from '../lib/supabaseClient';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  const num = Number(amount) || 0;
  return `Rs. ${num.toLocaleString('en-IN')}`;
}

function wrapText(text, maxChars = 84) {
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

export function computeQuotationPricingForPdf(q) {
  const base = parseInrAmount(q?.amount);
  const additionalCharges = Number(q?.additionalCharges) || 0;
  const discount = Number(q?.discount) || 0;
  const taxable = Math.max(0, base + additionalCharges - discount);
  const taxPercent = Number(q?.taxPercent) || 0;
  const taxAmount = Math.round((taxable * taxPercent) / 100);
  const finalPayable = taxable + taxAmount;
  const advancePercent = Number(q?.advancePercent) || 30;
  const advanceAmount = Math.round((finalPayable * advancePercent) / 100);
  const remainingBalance = Math.max(0, finalPayable - advanceAmount);

  return {
    base,
    additionalCharges,
    discount,
    taxPercent,
    taxAmount,
    finalPayable,
    advancePercent,
    advanceAmount,
    remainingBalance,
  };
}

/**
 * Generates a valid single/multi-section PDF document for a quotation
 * and triggers a browser download as `<QTN-ID>-<Customer>.pdf`.
 */
export async function downloadQuotationPdf(quotation, enquiry = null) {
  if (!quotation) return;
  const qUuid = UUID_RE.test(String(quotation.dbId || ''))
    ? quotation.dbId
    : UUID_RE.test(String(quotation.id || ''))
      ? quotation.id
      : null;

  if (qUuid && supabase) {
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token) {
        const res = await fetch(`/api/rm/quotations/${qUuid}/pdf`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const blob = await res.blob();
          const blobUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = blobUrl;
          link.setAttribute('download', `${quotation.quotationNumber || quotation.id || 'Quotation'}.pdf`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(blobUrl);
          return;
        }
      }
    } catch {
      // Fall back to client-side PDF generation when backend is offline
    }
  }

  const pricing = computeQuotationPricingForPdf(quotation);
  const services = Array.isArray(quotation.servicesIncluded)
    ? quotation.servicesIncluded
    : String(quotation.servicesIncluded || 'Full Event Coverage, Edited Digital Gallery')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const ops = [];
  let y = 785;

  const addLine = (text, { bold = false, size = 10, x = 50, step = 15 } = {}) => {
    if (y < 55) return;
    const font = bold ? '/F2' : '/F1';
    ops.push(`BT ${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfString(text)}) Tj ET`);
    y -= step;
  };

  const addDivider = () => {
    if (y < 55) return;
    ops.push(`0.82 w 0.85 0.82 0.78 RG 50 ${y + 6} m 545 ${y + 6} l S 0 0 0 RG`);
    y -= 10;
  };

  // Header
  addLine('MEMORIES 9 STUDIO', { bold: true, size: 18, step: 18 });
  addLine('Capture - Create - Cherish | RM Reference Quotation', { size: 9, step: 16 });
  addDivider();

  // Meta
  addLine(`Quotation ID: ${quotation.id || 'DRAFT'}`, { bold: true, size: 12, step: 16 });
  addLine(
    `Status: ${quotation.status || 'Sent'}   |   Date: ${quotation.sentDate || quotation.createdDate || 'Today'}   |   Prepared By: ${quotation.sentBy || quotation.createdBy || 'Relationship Manager'}`,
    { size: 9, step: 18 }
  );
  addDivider();

  // Customer & Event Details
  addLine('CUSTOMER & EVENT DETAILS', { bold: true, size: 11, step: 16 });
  addLine(`Customer: ${quotation.customer || 'Customer'}${quotation.enquiryId ? ` (${quotation.enquiryId})` : ''}`, { size: 10, step: 14 });
  if (quotation.phone || enquiry?.phone) {
    addLine(`Registered Phone / WhatsApp: ${quotation.phone || enquiry?.phone}`, { size: 10, step: 14 });
  }
  if (quotation.email || enquiry?.email) {
    addLine(`Email: ${quotation.email || enquiry?.email}`, { size: 10, step: 14 });
  }
  if (enquiry?.category || enquiry?.eventDate || enquiry?.venue) {
    addLine(
      `Event: ${enquiry?.category || 'Photography'} | Date: ${enquiry?.eventDate || 'TBD'} | Venue: ${enquiry?.venue || 'TBD'}`,
      { size: 10, step: 16 }
    );
  } else {
    y -= 4;
  }
  addDivider();

  // Package & Services
  addLine('PACKAGE DETAILS', { bold: true, size: 11, step: 16 });
  addLine(`Package: ${quotation.packageName || 'Custom Photography Package'}`, { bold: true, size: 10, step: 15 });
  for (const line of wrapText(quotation.packageDescription, 84)) {
    addLine(line, { size: 9.5, step: 13 });
  }
  y -= 4;
  addLine('Services Included:', { bold: true, size: 10, step: 14 });
  for (const srv of services) {
    addLine(`- ${srv}`, { size: 9.5, x: 60, step: 13 });
  }
  y -= 4;
  addDivider();

  // Pricing Breakdown
  addLine('PRICING BREAKDOWN', { bold: true, size: 11, step: 16 });
  addLine(`Base Package Amount: ${formatRs(pricing.base)}`, { size: 10, step: 14 });
  if (pricing.additionalCharges > 0) {
    addLine(`Additional Charges: + ${formatRs(pricing.additionalCharges)}`, { size: 10, step: 14 });
  }
  if (pricing.discount > 0) {
    addLine(`Discount: - ${formatRs(pricing.discount)}`, { size: 10, step: 14 });
  }
  if (pricing.taxPercent > 0) {
    addLine(`Tax / GST (${pricing.taxPercent}%): ${formatRs(pricing.taxAmount)}`, { size: 10, step: 14 });
  }
  addLine(`Final Payable Amount: ${formatRs(pricing.finalPayable)}`, { bold: true, size: 11, step: 16 });
  addLine(
    `Advance Required (${pricing.advancePercent}%): ${formatRs(pricing.advanceAmount)}   |   Balance Due: ${formatRs(pricing.remainingBalance)}`,
    { size: 9.5, step: 16 }
  );
  addDivider();

  // Terms
  addLine('TERMS & CONDITIONS', { bold: true, size: 11, step: 15 });
  const terms =
    quotation.termsAndConditions ||
    '30% advance payment locks the event date. Remaining balance is due prior to final delivery.';
  for (const line of wrapText(terms, 86)) {
    addLine(line, { size: 9, step: 13 });
  }

  const streamContent = ops.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const safeName = String(quotation.customer || 'Customer').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${quotation.id || 'Quotation'}-${safeName}.pdf`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
