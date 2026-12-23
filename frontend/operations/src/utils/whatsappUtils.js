import { formatInr, parseInrAmount } from './customerUtils';

/**
 * Normalizes a phone string into digits suitable for wa.me links.
 * Defaults 10-digit Indian mobile numbers to country code 91.
 */
export function normalizeWhatsAppNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

/**
 * Computes final payable amount for a quotation record.
 */
export function computeQuotationFinalPayable(quotation) {
  const base = parseInrAmount(quotation?.amount);
  const additional = Number(quotation?.additionalCharges) || 0;
  const discount = Number(quotation?.discount) || 0;
  const taxable = Math.max(0, base + additional - discount);
  const taxPercent = Number(quotation?.taxPercent) || 0;
  const taxAmount = Math.round((taxable * taxPercent) / 100);
  return taxable + taxAmount;
}

/**
 * Builds a formatted WhatsApp message for a quotation.
 */
export function buildQuotationWhatsAppMessage(quotation, enquiry = null) {
  const finalPayable = computeQuotationFinalPayable(quotation);
  const advancePercent = Number(quotation?.advancePercent) || 30;
  const advanceAmount = Math.round((finalPayable * advancePercent) / 100);
  const services = Array.isArray(quotation?.servicesIncluded)
    ? quotation.servicesIncluded.join(', ')
    : String(quotation?.servicesIncluded || 'Full Event Coverage');

  const lines = [
    `Hello ${quotation?.customer || 'there'},`,
    ``,
    `Greetings from *Memories 9 Studio*! Your quotation is ready:`,
    ``,
    `*Quotation ID:* ${quotation?.id || ''}`,
    `*Package:* ${quotation?.packageName || 'Custom Photography Package'}`,
  ];

  if (enquiry?.category || enquiry?.eventDate) {
    lines.push(
      `*Event:* ${[enquiry?.category, enquiry?.eventDate].filter(Boolean).join(' · ')}`
    );
  }
  if (enquiry?.venue || enquiry?.city) {
    lines.push(
      `*Venue:* ${[enquiry?.venue, enquiry?.city].filter(Boolean).join(', ')}`
    );
  }

  lines.push(
    `*Services Included:* ${services}`,
    `*Final Payable Amount:* ${formatInr(finalPayable)}`,
    `*Advance to Lock Date (${advancePercent}%):* ${formatInr(advanceAmount)}`
  );

  if (quotation?.termsAndConditions) {
    lines.push(`*Terms:* ${quotation.termsAndConditions}`);
  }

  lines.push(
    ``,
    `You can also view and review this quotation directly in your *Memories 9 User Dashboard → My Enquiries*.`,
    ``,
    `Warm regards,`,
    `${quotation?.sentBy || quotation?.createdBy || 'Relationship Manager'} · Memories 9`
  );

  return lines.join('\n');
}

/**
 * Opens WhatsApp (wa.me) in a new tab with the pre-filled quotation message
 * for the customer's registered phone number.
 */
export function openQuotationWhatsApp(quotation, enquiry = null, phoneOverride = '') {
  const rawPhone = phoneOverride || quotation?.phone || enquiry?.phone || '';
  const digits = normalizeWhatsAppNumber(rawPhone);
  if (!digits) {
    return { ok: false, phone: '', digits: '', url: '', reason: 'No registered phone number' };
  }

  const message = buildQuotationWhatsAppMessage(quotation, enquiry);
  const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

  if (typeof window !== 'undefined' && typeof window.open === 'function') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  return { ok: true, phone: rawPhone, digits, url };
}
