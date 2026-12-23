import { useEffect, useMemo, useState } from 'react';
import { Download, FileText, LayoutDashboard, MessageCircle, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatInr, parseInrAmount } from '../../utils/customerUtils';
import { downloadQuotationPdf } from '../../utils/pdfQuotation';

const PACKAGE_PRESETS = [
  'Royal Heritage 2-Day Wedding',
  'Signature Wedding Photography & Cinema',
  'Pre-Wedding Editorial Shoot',
  'Engagement Ceremony Coverage',
  'Maternity Studio + Fine-Art Album',
  'Corporate & Event Coverage',
  'Custom Package',
];

export default function SendQuotationModal({ enquiry, isOpen, onClose }) {
  const { createQuotationFromEnquiry, customers } = useApp();
  const [selectedPreset, setSelectedPreset] = useState('Custom Package');
  const [packageName, setPackageName] = useState('');
  const [packageDescription, setPackageDescription] = useState('');
  const [servicesText, setServicesText] = useState(
    'Candid Photography, Cinematic Video, Edited Digital Gallery'
  );
  const [amount, setAmount] = useState('');
  const [additionalCharges, setAdditionalCharges] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [termsAndConditions, setTermsAndConditions] = useState(
    '30% advance payment locks the event date. Remaining balance is due prior to final delivery.'
  );
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [sendWhatsApp, setSendWhatsApp] = useState(true);

  useEffect(() => {
    if (enquiry && isOpen) {
      const defaultPkg = `${enquiry.category} Signature Package`;
      const matchedCust = customers?.find(
        (c) =>
          c.id === enquiry.customerId ||
          String(c.name || '').trim().toLowerCase() ===
            String(enquiry.customer || '').trim().toLowerCase()
      );
      const regPhone = enquiry.phone || matchedCust?.phone || '';
      setSelectedPreset('Custom Package');
      setPackageName(defaultPkg);
      setPackageDescription('');
      setServicesText(
        Array.isArray(enquiry.selectedServices) && enquiry.selectedServices.length > 0
          ? enquiry.selectedServices.join(', ')
          : 'Candid Photography, Cinematic Video, Edited Digital Gallery'
      );
      setAmount(String(parseInrAmount(enquiry.budget) || 150000));
      setAdditionalCharges('0');
      setDiscount('0');
      setTermsAndConditions(
        '30% advance payment locks the event date. Remaining balance is due prior to final delivery.'
      );
      setWhatsappNumber(regPhone);
      setSendWhatsApp(Boolean(regPhone));
    }
  }, [customers, enquiry, isOpen]);

  const pricing = useMemo(() => {
    const base = parseInrAmount(amount);
    const extra = Number(additionalCharges) || 0;
    const disc = Number(discount) || 0;
    const finalTotal = Math.max(0, base + extra - disc);
    return { base, extra, disc, finalTotal };
  }, [amount, additionalCharges, discount]);

  if (!isOpen || !enquiry) return null;

  const handlePresetChange = (val) => {
    setSelectedPreset(val);
    if (val !== 'Custom Package') {
      setPackageName(val);
    }
  };

  const handleDownloadReference = () => {
    downloadQuotationPdf(
      {
        id: 'QTN-DRAFT-REF',
        enquiryId: enquiry.id,
        customer: enquiry.customer,
        phone: whatsappNumber.trim() || enquiry.phone || '',
        email: enquiry.email || '',
        packageName: packageName.trim() || `${enquiry.category} Signature Package`,
        packageDescription: packageDescription.trim(),
        servicesIncluded: servicesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        amount: pricing.base,
        additionalCharges: pricing.extra,
        discount: pricing.disc,
        advancePercent: 30,
        termsAndConditions,
        status: 'RM Reference',
      },
      enquiry
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createQuotationFromEnquiry(enquiry, {
      packageName,
      packageDescription,
      servicesIncluded: servicesText,
      amount: pricing.base,
      additionalCharges: pricing.extra,
      discount: pricing.disc,
      termsAndConditions,
      advancePercent: 30,
      phone: whatsappNumber.trim(),
      sendWhatsApp,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-quote-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-light-surface-container rounded-lg border border-light-outline shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-light-outline bg-light-surface-container-high">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-champagne-gold-deep" />
            <h2 id="send-quote-title" className="font-headline text-headline-sm text-light-on-surface">
              Create &amp; Send Quotation
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-gutter-xs rounded-full text-light-on-surface-variant hover:bg-champagne-gold-tint"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-md">
          <div className="p-gutter-sm rounded-md bg-light-surface-container-high border border-light-outline text-body-sm flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-title text-title-md text-light-on-surface block">
                {enquiry.customer}
              </span>
              <span className="text-light-on-surface-variant">
                {enquiry.id} · {enquiry.category} · {enquiry.eventDate}
              </span>
            </div>
            <button
              type="button"
              onClick={handleDownloadReference}
              className="inline-flex items-center gap-1.5 px-gutter-sm py-1 rounded-full border border-light-outline-variant bg-white text-light-on-surface font-label text-label-sm hover:bg-champagne-gold-tint"
            >
              <Download className="w-3.5 h-3.5" />
              Download Quotation (PDF)
            </button>
          </div>

          <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <div>
                  <label className="block font-label text-label-md text-light-on-surface mb-1">
                    Select Existing Package
                  </label>
                  <select
                    value={selectedPreset}
                    onChange={(e) => handlePresetChange(e.target.value)}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  >
                    {PACKAGE_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-label text-label-md text-light-on-surface mb-1">
                    Package Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Package Description
                </label>
                <textarea
                  rows={2}
                  value={packageDescription}
                  onChange={(e) => setPackageDescription(e.target.value)}
                  placeholder="Describe coverage hours, deliverables, or custom inclusions..."
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                />
              </div>

              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Services Included (comma-separated)
                </label>
                <input
                  type="text"
                  value={servicesText}
                  onChange={(e) => setServicesText(e.target.value)}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                <div>
                  <label className="block font-label text-label-md text-light-on-surface mb-1">
                    Quotation Amount (INR) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  />
                </div>

                <div>
                  <label className="block font-label text-label-md text-light-on-surface mb-1">
                    Additional Charges
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={additionalCharges}
                    onChange={(e) => setAdditionalCharges(e.target.value)}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  />
                </div>

                <div>
                  <label className="block font-label text-label-md text-light-on-surface mb-1">
                    Discount
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                  />
                </div>
              </div>

              <div className="rounded-md bg-champagne-gold-tint/50 border border-light-outline px-3 py-2 flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant">Final Payable Quotation</span>
                <strong className="font-title text-title-md text-light-on-surface tabular-nums">
                  {formatInr(pricing.finalTotal)}
                </strong>
              </div>

              <div>
                <label className="block font-label text-label-md text-light-on-surface mb-1">
                  Terms &amp; Conditions
                </label>
                <textarea
                  rows={2}
                  value={termsAndConditions}
                  onChange={(e) => setTermsAndConditions(e.target.value)}
                  className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                />
              </div>

              <div className="rounded-md bg-light-surface-container-high border border-light-outline p-3 flex flex-col gap-2">
                <span className="font-label text-label-md text-light-on-surface">
                  Delivery Channels
                </span>
                <div className="flex flex-wrap items-center gap-3 text-body-sm">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E5F5ED] text-[#176B42] font-medium">
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    User Dashboard (My Enquiries)
                  </span>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-light-on-surface">
                    <input
                      type="checkbox"
                      checked={sendWhatsApp}
                      onChange={(e) => setSendWhatsApp(e.target.checked)}
                      className="rounded border-light-outline text-champagne-gold focus:ring-champagne-gold"
                    />
                    <MessageCircle className="w-3.5 h-3.5 text-[#176B42]" />
                    <span>Send on WhatsApp</span>
                  </label>
                </div>
                {sendWhatsApp && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                    <label className="text-label-sm text-light-on-surface-variant shrink-0">
                      Registered WhatsApp No:
                    </label>
                    <input
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+91 98000 00000"
                      className="w-full sm:max-w-[220px] rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
                    />
                  </div>
                )}
              </div>
            </>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-champagne-gold-tint"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-gutter-lg py-gutter-xs rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
            >
              <Send className="w-3.5 h-3.5" />
              Generate &amp; Send Quotation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
