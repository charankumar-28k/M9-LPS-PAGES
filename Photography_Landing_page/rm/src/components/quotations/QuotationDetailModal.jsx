import { Camera, Download, Printer, X } from 'lucide-react';
import { formatInr, parseInrAmount } from '../../utils/customerUtils';

export function computeQuotationPricing(q) {
  const base = parseInrAmount(q?.amount);
  const discount = Number(q?.discount) || 0;
  const taxable = Math.max(0, base - discount);
  const taxPercent = Number(q?.taxPercent) || 0;
  const taxAmount = Math.round((taxable * taxPercent) / 100);
  const finalPayable = taxable + taxAmount;
  const advancePercent = Number(q?.advancePercent) || 30;
  const advanceAmount = Math.round((finalPayable * advancePercent) / 100);
  const remainingBalance = Math.max(0, finalPayable - advanceAmount);

  return {
    base,
    discount,
    taxPercent,
    taxAmount,
    finalPayable,
    advancePercent,
    advanceAmount,
    remainingBalance,
  };
}

export function downloadQuotationDocument(q, enquiry) {
  const pricing = computeQuotationPricing(q);
  const services = (q.servicesIncluded || ['Full Event Coverage', 'Edited Digital Gallery'])
    .map((s) => `<li>${s}</li>`)
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${q.id} - ${q.customer}</title>
  <style>
    body { font-family: Inter, Arial, sans-serif; color: #292929; padding: 40px; max-width: 760px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #EAE5DC; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { margin: 0; font-size: 24px; }
    .muted { color: #888888; font-size: 13px; }
    .box { border: 1px solid #EAE5DC; border-radius: 10px; padding: 16px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    td { padding: 8px 0; border-bottom: 1px solid #EAE5DC; font-size: 14px; }
    .right { text-align: right; font-weight: 600; }
    .total { font-size: 16px; font-weight: 700; color: #2E9D70; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Memories 9 Studio</h1>
      <div class="muted">Capture · Create · Cherish</div>
    </div>
    <div style="text-align:right">
      <strong>${q.id}</strong>
      <div class="muted">Date: ${q.sentDate} · Status: ${q.status}</div>
    </div>
  </div>
  <div class="box">
    <strong>Prepared For:</strong> ${q.customer} (${q.enquiryId})<br/>
    <span class="muted">${enquiry?.category || 'Photography Package'} · Event Date: ${enquiry?.eventDate || 'TBD'} · Venue: ${enquiry?.venue || 'TBD'}</span>
  </div>
  <div class="box">
    <strong>Package: ${q.packageName}</strong>
    <p class="muted">${q.packageDescription || ''}</p>
    <ul>${services}</ul>
  </div>
  <div class="box">
    <strong>Pricing Breakdown</strong>
    <table>
      <tr><td>Total Package Amount</td><td class="right">${formatInr(pricing.base)}</td></tr>
      <tr><td>Discount</td><td class="right">- ${formatInr(pricing.discount)}</td></tr>
      <tr><td>Tax / GST (${pricing.taxPercent}%)</td><td class="right">${formatInr(pricing.taxAmount)}</td></tr>
      <tr><td class="total">Final Payable Amount</td><td class="right total">${formatInr(pricing.finalPayable)}</td></tr>
      <tr><td>Advance Required (${pricing.advancePercent}%)</td><td class="right">${formatInr(pricing.advanceAmount)}</td></tr>
      <tr><td>Remaining Balance</td><td class="right">${formatInr(pricing.remainingBalance)}</td></tr>
    </table>
  </div>
  <p class="muted">Terms: Advance payment locks the event date. Balance is due 7 days prior to event.</p>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${q.id}-${q.customer.replace(/\s+/g, '_')}.html`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function QuotationDetailModal({
  quotation,
  enquiry,
  mode = 'details', // 'details' | 'pdf'
  isOpen,
  onClose,
}) {
  if (!isOpen || !quotation) return null;

  const pricing = computeQuotationPricing(quotation);
  const services = quotation.servicesIncluded || [
    'Full Event Photography Coverage',
    'High-Resolution Edited Gallery',
    'Online Client Portal Delivery',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qtn-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-[14px] border border-[#EAE5DC] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-[#EAE5DC] bg-[#FAF9F6]">
          <div>
            <span className="text-[12px] font-medium text-[#888888]">
              {quotation.id} · {quotation.enquiryId}
            </span>
            <h2 id="qtn-modal-title" className="text-[18px] font-semibold text-[#292929]">
              {mode === 'pdf' ? 'Quotation PDF Preview' : 'Quotation Details'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#EAE5DC] text-[12px] font-medium text-[#292929] hover:border-[#C5A46D]"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
            <button
              type="button"
              onClick={() => downloadQuotationDocument(quotation, enquiry)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F8F2E8] border border-[#C5A46D] text-[12px] font-semibold text-[#292929]"
            >
              <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-1.5 rounded-full text-[#888888] hover:bg-[#EAE5DC]/40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-md text-[14px]">
          {mode === 'pdf' && (
            <div className="flex items-center justify-between border-b-2 border-[#EAE5DC] pb-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-[#F8F2E8] border border-[#EAE5DC] text-[#C5A46D]">
                  <Camera className="w-5 h-5" />
                </span>
                <div>
                  <strong className="text-[16px] text-[#292929] block">Memories 9 Studio</strong>
                  <span className="text-[12px] text-[#888888]">Capture · Create · Cherish</span>
                </div>
              </div>
              <div className="text-right text-[13px]">
                <strong className="block text-[#292929]">{quotation.id}</strong>
                <span className="text-[#888888]">Issued: {quotation.sentDate}</span>
              </div>
            </div>
          )}

          {/* Customer Details */}
          <div className="rounded-lg border border-[#EAE5DC] p-gutter-md">
            <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider mb-2">
              Customer &amp; Event Details
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
              <div>
                <dt className="text-[#888888]">Customer Name</dt>
                <dd className="font-semibold text-[#292929]">{quotation.customer}</dd>
              </div>
              <div>
                <dt className="text-[#888888]">Enquiry ID</dt>
                <dd className="text-[#292929]">{quotation.enquiryId}</dd>
              </div>
              <div>
                <dt className="text-[#888888]">Event Category</dt>
                <dd className="text-[#292929]">{enquiry?.category || 'Photography Package'}</dd>
              </div>
              <div>
                <dt className="text-[#888888]">Event Date</dt>
                <dd className="text-[#292929]">{enquiry?.eventDate || 'TBD'}</dd>
              </div>
            </dl>
          </div>

          {/* Package Info */}
          <div className="rounded-lg border border-[#EAE5DC] p-gutter-md">
            <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider mb-2">
              Package Information
            </h3>
            <strong className="text-[15px] text-[#292929] block">
              {quotation.packageName}
            </strong>
            {quotation.packageDescription && (
              <p className="text-[13px] text-[#888888] mt-1">
                {quotation.packageDescription}
              </p>
            )}
            <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1 text-[13px] text-[#292929] list-disc list-inside">
              {services.map((srv) => (
                <li key={srv}>{srv}</li>
              ))}
            </ul>
          </div>

          {/* Itemized Pricing & Payment Schedule */}
          <div className="rounded-lg border border-[#EAE5DC] p-gutter-md bg-[#FAF9F6]">
            <h3 className="text-[12px] font-semibold text-[#888888] uppercase tracking-wider mb-2">
              Itemized Pricing &amp; Payment Schedule
            </h3>
            <div className="flex flex-col gap-1.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#888888]">Total Quotation Amount</span>
                <strong className="text-[#292929] tabular-nums">{formatInr(pricing.base)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#888888]">Discount</span>
                <span className="text-[#292929] tabular-nums">
                  - {formatInr(pricing.discount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#888888]">Tax / GST ({pricing.taxPercent}%)</span>
                <span className="text-[#292929] tabular-nums">{formatInr(pricing.taxAmount)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#EAE5DC] text-[15px]">
                <strong className="text-[#292929]">Final Payable Amount</strong>
                <strong className="text-[#2E9D70] tabular-nums">
                  {formatInr(pricing.finalPayable)}
                </strong>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-[#888888]">
                  Advance Payment ({pricing.advancePercent}%)
                </span>
                <strong className="text-[#292929] tabular-nums">
                  {formatInr(pricing.advanceAmount)}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#888888]">Remaining Balance</span>
                <strong className="text-[#292929] tabular-nums">
                  {formatInr(pricing.remainingBalance)}
                </strong>
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="rounded-lg border border-[#EAE5DC] p-gutter-md text-[12px] text-[#888888]">
            <strong className="text-[#292929] block mb-1">Terms &amp; Conditions</strong>
            <p>
              1. Booking date is confirmed only upon advance payment verification and manager
              approval. 2. Remaining balance is payable 7 days prior to the event date. 3. High-resolution
              edited deliverables are shared within 30 business days.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
