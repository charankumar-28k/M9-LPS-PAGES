import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient';
import { useSharedCustomerProfile } from '../../shared/customerProfileStore';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

export default function AddressesPage() {
  const { profile } = useSharedCustomerProfile();
  const [addresses, setAddresses] = useState([]);
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [line, setLine] = useState('');

  useEffect(() => {
    let active = true;
    apiFetch('/api/customer/addresses')
      .then((res) => {
        if (!active) return;
        setAddresses(
          (res?.addresses || []).map((a) => ({
            id: a.id,
            label: a.label,
            name: a.recipient_name,
            line: [a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean).join(', '),
            phone: a.phone,
            isDefault: Boolean(a.is_default),
          }))
        );
      })
      .catch(() => {
        if (active) setAddresses([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const setDefault = async (id) => {
    try {
      await apiFetch(`/api/customer/addresses/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isDefault: true }),
      });
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    } catch {
      // Ignore error
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!label.trim() || !line.trim()) return;
    try {
      const res = await apiFetch('/api/customer/addresses', {
        method: 'POST',
        body: JSON.stringify({
          label: label.trim(),
          recipientName: profile.fullName || 'Customer',
          phone: profile.phone || '9999999999',
          line1: line.trim(),
          city: profile.city || 'India',
          state: 'India',
          pincode: '000000',
          isDefault: addresses.length === 0,
        }),
      });
      const a = res?.address;
      if (a) {
        setAddresses((prev) => [
          ...prev,
          {
            id: a.id,
            label: a.label,
            name: a.recipient_name,
            line: a.line1,
            phone: a.phone,
            isDefault: Boolean(a.is_default),
          },
        ]);
      }
      setLabel('');
      setLine('');
      setAdding(false);
    } catch {
      // Keep form open on error
    }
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
