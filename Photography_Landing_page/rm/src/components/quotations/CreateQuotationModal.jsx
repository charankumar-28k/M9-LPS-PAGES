import { useEffect, useMemo, useState } from 'react';
import { FilePlus2, LayoutDashboard, MessageCircle, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatInr, parseInrAmount } from '../../utils/customerUtils';

export default function CreateQuotationModal({ isOpen, onClose }) {
  const { enquiries, customers, createManualQuotation } = useApp();

  const [enquiryId, setEnquiryId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [packageName, setPackageName] = useState('');
  const [packageDescription, setPackageDescription] = useState('');
  const [servicesText, setServicesText] = useState(
    'Candid Photography, Cinematic Video, Edited Digital Gallery'
  );
  const [amount, setAmount] = useState('');
  const [discount, setDiscount] = useState('0');
  const [taxPercent, setTaxPercent] = useState('18');
  const [advancePercent, setAdvancePercent] = useState('30');
  const [customerPhone, setCustomerPhone] = useState('');
  const [sendWhatsApp, setSendWhatsApp] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const firstEnq = enquiries[0] || null;
    if (firstEnq) {
      setEnquiryId(firstEnq.id);
      setCustomerName(firstEnq.customer);
      setPackageName(`${firstEnq.category} Signature Package`);
      setAmount(String(parseInrAmount(firstEnq.budget) || 150000));
      const regPhone = firstEnq.phone || customers[0]?.phone || '';
      setCustomerPhone(regPhone);
      setSendWhatsApp(Boolean(regPhone));
    } else {
      setEnquiryId('');
      setCustomerName(customers[0]?.name || '');
      setPackageName('Custom Photography Package');
      setAmount('150000');
      const regPhone = customers[0]?.phone || '';
      setCustomerPhone(regPhone);
      setSendWhatsApp(Boolean(regPhone));
    }
    setPackageDescription('');
    setServicesText('Candid Photography, Cinematic Video, Edited Digital Gallery');
    setDiscount('0');
    setTaxPercent('18');
    setAdvancePercent('30');
  }, [isOpen, enquiries, customers]);

  const preview = useMemo(() => {
    const base = Number(amount) || 0;
    const disc = Number(discount) || 0;
    const taxable = Math.max(0, base - disc);
    const taxAmt = Math.round((taxable * (Number(taxPercent) || 0)) / 100);
    const finalPayable = taxable + taxAmt;
    const advAmt = Math.round((finalPayable * (Number(advancePercent) || 30)) / 100);
    return { finalPayable, advAmt };
  }, [amount, discount, taxPercent, advancePercent]);

  if (!isOpen) return null;

  const handleEnquiryChange = (nextEnqId) => {
    setEnquiryId(nextEnqId);
    const match = enquiries.find((e) => e.id === nextEnqId);
    if (match) {
      setCustomerName(match.customer);
      setPackageName(`${match.category} Signature Package`);
      const parsed = parseInrAmount(match.budget);
      if (parsed > 0) setAmount(String(parsed));
      const matchedCust = customers.find(
        (c) =>
          c.id === match.customerId ||
          String(c.name || '').trim().toLowerCase() ===
            String(match.customer || '').trim().toLowerCase()
      );
      const regPhone = match.phone || matchedCust?.phone || '';
      setCustomerPhone(regPhone);
      setSendWhatsApp(Boolean(regPhone));
    }
  };

  const handleSubmit = (status) => {
    if (!customerName.trim()) {
      setError('Please select a customer or enquiry.');
      return;
    }
    if (!packageName.trim()) {
      setError('Package name is required.');
      return;
    }
    if ((Number(amount) || 0) <= 0) {
      setError('Please enter a valid quotation amount.');
      return;
    }

    createManualQuotation({
      enquiryId,
      customer: customerName.trim(),
      phone: customerPhone.trim(),
      packageName,
      packageDescription,
      servicesIncluded: servicesText,
      amount,
      discount,
      taxPercent,
      advancePercent,
      status,
      sendWhatsApp,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-quotation-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-[14px] border border-[#EAE5DC] shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-[#EAE5DC] bg-[#FAF9F6]">
          <div className="flex items-center gap-2">
            <FilePlus2 className="w-5 h-5 text-[#C5A46D]" />
            <h2
              id="create-quotation-title"
              className="text-[18px] font-semibold text-[#292929]"
            >
              Create Manual Quotation
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full text-[#888888] hover:bg-[#EAE5DC]/40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-3 text-[13px]">
          {error && (
            <div className="rounded-md bg-[#FCE8E8] border border-[#F5C2C2] px-3 py-2 text-[#C45151]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
                Select Customer Enquiry
              </label>
              <select
                value={enquiryId}
                onChange={(e) => handleEnquiryChange(e.target.value)}
                className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
              >
                <option value="">-- Custom / Direct Customer --</option>
                {enquiries.map((enq) => (
                  <option key={enq.id} value={enq.id}>
                    {enq.customer} ({enq.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer full name"
                className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
              Package Name *
            </label>
            <input
              type="text"
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              placeholder="e.g., Royal Heritage Wedding Package"
              className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
              Package Description
            </label>
            <textarea
              rows={2}
              value={packageDescription}
              onChange={(e) => setPackageDescription(e.target.value)}
              placeholder="Brief deliverables & coverage notes..."
              className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
              Services Included (comma-separated)
            </label>
            <input
              type="text"
              value={servicesText}
              onChange={(e) => setServicesText(e.target.value)}
              className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
                Base Amount (₹) *
              </label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
                Discount (₹)
              </label>
              <input
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
                GST (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-[#6B7280] mb-1">
                Advance (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={advancePercent}
                onChange={(e) => setAdvancePercent(e.target.value)}
                className="w-full rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
              />
            </div>
          </div>

          <div className="rounded-lg bg-[#FAF9F6] border border-[#EAE5DC] p-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[12px] text-[#888888] block">Final Payable Amount</span>
              <strong className="text-[16px] text-[#292929] tabular-nums">
                {formatInr(preview.finalPayable)}
              </strong>
            </div>
            <div className="text-right">
              <span className="text-[12px] text-[#888888] block">
                Advance ({advancePercent || 30}%)
              </span>
              <strong className="text-[15px] text-[#2E9D70] tabular-nums">
                {formatInr(preview.advAmt)}
              </strong>
            </div>
          </div>

          <div className="rounded-lg bg-[#FAF9F6] border border-[#EAE5DC] p-3 flex flex-col gap-2">
            <span className="text-[12px] font-medium text-[#6B7280]">Delivery Channels</span>
            <div className="flex flex-wrap items-center gap-3 text-[12px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E5F5ED] text-[#176B42] font-medium">
                <LayoutDashboard className="w-3.5 h-3.5" />
                User Dashboard
              </span>
              <label className="inline-flex items-center gap-2 cursor-pointer text-[#292929]">
                <input
                  type="checkbox"
                  checked={sendWhatsApp}
                  onChange={(e) => setSendWhatsApp(e.target.checked)}
                  className="rounded border-[#EAE5DC] text-[#C5A46D] focus:ring-[#C5A46D]"
                />
                <MessageCircle className="w-3.5 h-3.5 text-[#176B42]" />
                <span>Send on WhatsApp (Registered Number)</span>
              </label>
            </div>
            {sendWhatsApp && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                <label className="text-[12px] text-[#6B7280] shrink-0">
                  Registered WhatsApp No:
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98000 00000"
                  className="w-full sm:max-w-[220px] rounded-md border-[#EAE5DC] bg-white text-[13px] text-[#292929]"
                />
              </div>
            )}
          </div>
        </div>

        <div className="px-gutter-lg py-gutter-md border-t border-[#EAE5DC] bg-[#FAF9F6] flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-full border border-[#EAE5DC] bg-white text-[13px] font-medium text-[#292929] hover:bg-[#F8F9FA]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleSubmit('Draft')}
            className="px-4 py-1.5 rounded-full border border-[#C5A46D] bg-[#F8F2E8] text-[13px] font-semibold text-[#292929] hover:bg-[#F3E5D0]"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit('Sent')}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#292929] text-white text-[13px] font-semibold hover:opacity-90"
          >
            <Send className="w-3.5 h-3.5" />
            Send Quotation
          </button>
        </div>
      </div>
    </div>
  );
}
