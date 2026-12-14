import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SendQuotationModal({ enquiry, isOpen, onClose }) {
  const { createQuotationFromEnquiry } = useApp();
  const [packageName, setPackageName] = useState('');
  const [amount, setAmount] = useState('');

  useEffect(() => {
    if (enquiry && isOpen) {
      setPackageName(`${enquiry.category} Signature Package`);
      setAmount(enquiry.budget || '');
    }
  }, [enquiry, isOpen]);

  if (!isOpen || !enquiry) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    createQuotationFromEnquiry(enquiry, packageName, amount);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-quote-title"
    >
      <div className="bg-light-surface-container rounded-lg border border-light-outline shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-light-outline bg-light-surface-container-high">
          <h2 id="send-quote-title" className="font-headline text-headline-sm text-light-on-surface">
            Send Quotation
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-gutter-xs rounded-full text-light-on-surface-variant hover:bg-champagne-gold-tint"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="p-gutter-sm rounded-md bg-light-surface-container-high border border-light-outline text-body-sm">
            <span className="font-title text-title-md text-light-on-surface block">
              {enquiry.customer}
            </span>
            <span className="text-light-on-surface-variant">
              {enquiry.id} · {enquiry.category}
            </span>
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

          <div>
            <label className="block font-label text-label-md text-light-on-surface mb-1">
              Quotation Amount *
            </label>
            <input
              type="text"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
            />
          </div>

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
              className="px-gutter-lg py-gutter-xs rounded-full bg-champagne-gold text-light-on-primary font-label text-label-md font-semibold hover:bg-champagne-gold-hover"
            >
              Send Quotation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
