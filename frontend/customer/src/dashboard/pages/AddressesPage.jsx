import React, { useState } from 'react';

const INITIAL_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Home (Primary)',
    name: 'Ananya Sharma',
    line: 'B-42, Defence Colony, New Delhi – 110024',
    phone: '+91 98114 23890',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Parents Residence',
    name: 'Rajesh & Kavita Sharma',
    line: '18, Civil Lines, Jaipur, Rajasthan – 302006',
    phone: '+91 98290 11234',
    isDefault: false,
  },
];

export default function AddressesPage() {
  const [addresses, setAddresses] = useState(INITIAL_ADDRESSES);
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [line, setLine] = useState('');

  const setDefault = (id) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!label.trim() || !line.trim()) return;
    setAddresses((prev) => [
      ...prev,
      {
        id: `addr-${Date.now()}`,
        label: label.trim(),
        name: 'Ananya Sharma',
        line: line.trim(),
        phone: '+91 98114 23890',
        isDefault: false,
      },
    ]);
    setLabel('');
    setLine('');
    setAdding(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
          <span>Add New Address</span>
        </button>
      </div>

      {adding && (
        <form
          onSubmit={handleAdd}
          className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-4"
        >
          <h2 className="font-headline text-headline-sm text-heading">New Delivery Address</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Address Label (e.g., Studio, Office)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              required
              className="min-h-[44px] px-3.5 py-2 rounded bg-surface border border-border-beige text-body-md text-heading focus:border-accent focus:outline-none"
            />
            <input
              type="text"
              placeholder="Full Street Address, City & PIN"
              value={line}
              onChange={(e) => setLine(e.target.value)}
              required
              className="min-h-[44px] px-3.5 py-2 rounded bg-surface border border-border-beige text-body-md text-heading focus:border-accent focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 transition-colors duration-state-change cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer"
            >
              Save Address
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        {addresses.map((addr) => (
          <article
            key={addr.id}
            className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-accent/40 transition-all duration-200 flex flex-col justify-between gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-title-md text-heading">{addr.label}</span>
                {addr.isDefault && (
                  <span className="px-2.5 py-0.5 rounded-full bg-accent-tint text-on-accent-tint text-label-sm">
                    Default
                  </span>
                )}
              </div>
              <p className="text-body-md text-heading">{addr.name}</p>
              <p className="text-body-sm text-secondary-text">{addr.line}</p>
              <p className="text-body-sm text-secondary-text tabular-nums">{addr.phone}</p>
            </div>
            {!addr.isDefault && (
              <button
                type="button"
                onClick={() => setDefault(addr.id)}
                className="self-start inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 transition-colors duration-state-change cursor-pointer shrink-0"
              >
                Set as Default
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
