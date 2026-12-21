import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const SOURCES = ['Website', 'Instagram', 'Facebook', 'Referral', 'Walk-in', 'Phone', 'Other'];
const RM_LIST = ['Ananya Verma', 'Rohan Kapoor', 'Adithya'];

export default function AddCustomerModal({ isOpen, onClose }) {
  const { addCustomer, profile } = useApp();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    state: '',
    address: '',
    source: 'Website',
    assignedTo: profile.name || 'Ananya Verma',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [duplicateError, setDuplicateError] = useState('');

  if (!isOpen) return null;

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Customer name is required.';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 8) {
      next.phone = 'Valid phone number is required.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email address is required.';
    }
    if (!form.city.trim()) next.city = 'City is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setDuplicateError('');
    if (!validate()) return;

    const result = addCustomer(form);
    if (!result.success) {
      setDuplicateError(result.error);
      return;
    }

    setForm({
      name: '',
      phone: '',
      email: '',
      city: '',
      state: '',
      address: '',
      source: 'Website',
      assignedTo: profile.name || 'Ananya Verma',
      notes: '',
    });
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/45 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-customer-title"
    >
      <div className="bg-light-surface-container rounded-lg border border-light-outline shadow-xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-light-outline bg-light-surface-container-high">
          <h2 id="add-customer-title" className="font-headline text-headline-sm text-light-on-surface">
            Add New Customer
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

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto" noValidate>
          {duplicateError && (
            <div
              role="alert"
              className="rounded-md bg-danger-tint border border-danger/30 px-gutter-md py-gutter-sm font-body text-body-sm text-on-danger-tint"
            >
              {duplicateError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  setErrors((p) => ({ ...p, name: '' }));
                }}
                placeholder="e.g. Riya & Karan Mehta"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
              {errors.name && (
                <span className="font-body text-body-sm text-danger mt-0.5 block">
                  {errors.name}
                </span>
              )}
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value });
                  setErrors((p) => ({ ...p, phone: '' }));
                }}
                placeholder="+91 98..."
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
              {errors.phone && (
                <span className="font-body text-body-sm text-danger mt-0.5 block">
                  {errors.phone}
                </span>
              )}
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setErrors((p) => ({ ...p, email: '' }));
                }}
                placeholder="client@example.com"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
              {errors.email && (
                <span className="font-body text-body-sm text-danger mt-0.5 block">
                  {errors.email}
                </span>
              )}
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                City *
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => {
                  setForm({ ...form, city: e.target.value });
                  setErrors((p) => ({ ...p, city: '' }));
                }}
                placeholder="e.g. Bengaluru"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
              {errors.city && (
                <span className="font-body text-body-sm text-danger mt-0.5 block">
                  {errors.city}
                </span>
              )}
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                State
              </label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="e.g. Karnataka"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Customer Source
              </label>
              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Assigned Relationship Manager
              </label>
              <select
                value={form.assignedTo}
                onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              >
                {RM_LIST.map((rm) => (
                  <option key={rm} value={rm}>
                    {rm}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-label text-label-md text-light-on-surface mb-1">
                Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street / Locality"
                className="w-full rounded-md border-light-outline text-body-sm focus:border-champagne-gold focus:ring-champagne-gold"
              />
            </div>
          </div>

          <div>
            <label className="block font-label text-label-md text-light-on-surface mb-1">
              Customer Notes
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Preferences, photography style, referral notes..."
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
              Save Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
