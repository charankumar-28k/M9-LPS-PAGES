import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AddEnquiryModal({ isOpen, onClose }) {
  const { addEnquiry } = useApp();
  const [form, setForm] = useState({
    customer: '',
    city: '',
    phone: '',
    email: '',
    category: 'Wedding Photography',
    eventDateIso: '',
    venue: '',
    budget: '',
    priority: 'Medium',
    source: 'Website',
    notes: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.customer.trim()) return;
    addEnquiry(form);
    setForm({
      customer: '',
      city: '',
      phone: '',
      email: '',
      category: 'Wedding Photography',
      eventDateIso: '',
      venue: '',
      budget: '',
      priority: 'Medium',
      source: 'Website',
      notes: '',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-enquiry-title"
    >
      <div className="bg-light-surface-container rounded-lg border border-light-outline shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-light-outline bg-light-surface-container-high">
          <h2 id="add-enquiry-title" className="font-headline text-headline-sm text-light-on-surface">
            Add New Enquiry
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                required
                value={form.customer}
                onChange={(e) => setForm({ ...form, customer: e.target.value })}
                placeholder="e.g. Priya & Rohan"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                City
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Bengaluru"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98..."
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Event Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              >
                <option>Wedding Photography</option>
                <option>Pre-Wedding Shoot</option>
                <option>Engagement Ceremony</option>
                <option>Maternity &amp; Album</option>
                <option>Destination Wedding</option>
              </select>
            </div>
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Event Date
              </label>
              <input
                type="date"
                value={form.eventDateIso}
                onChange={(e) => setForm({ ...form, eventDateIso: e.target.value })}
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Estimated Budget
              </label>
              <input
                type="text"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                placeholder="e.g. ₹2,00,000"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Enquiry Source
              </label>
              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              >
                <option>Website</option>
                <option>Instagram</option>
                <option>Facebook</option>
                <option>Referral</option>
                <option>Walk-in</option>
                <option>Phone</option>
                <option>Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-label text-label-md text-light-on-surface mb-1">
              Notes / Requirements
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Venue, album preferences, deliverables..."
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
              Create Enquiry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
