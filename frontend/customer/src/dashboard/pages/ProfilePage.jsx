import React, { useEffect, useMemo, useState } from 'react';
import { USER_AVATAR } from '../DashboardLayout';
import CustomerAvatar from '../components/CustomerAvatar';
import { useSharedCustomerProfile } from '../../shared/customerProfileStore';
import { supabase } from '../../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../../shared/auth/apiClient';

const apiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

function buildRecentActivity(orders = [], enquiries = [], limit = 4) {
  const items = [];
  for (const o of orders) {
    items.push({
      id: `order-${o.id}`,
      title: o.order_number || 'Product Order',
      subtitle: `${o.fulfilment_status || 'Order placed'} · ₹${Number(o.total_amount || 0).toLocaleString('en-IN')}`,
      date: o.placed_at || o.created_at || '',
      target: 'orders',
    });
  }
  for (const e of enquiries) {
    items.push({
      id: `enq-${e.id}`,
      title: e.event_name || e.enquiry_number || 'Event Enquiry',
      subtitle: e.status || 'New',
      date: e.created_at || '',
      target: 'enquiries',
    });
  }
  return items
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, limit);
}

export default function ProfilePage({ onNavigate }) {
  const { profile, updateProfile } = useSharedCustomerProfile();
  const [enquiries, setEnquiries] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch('/api/customer/event-enquiries').catch(() => ({ enquiries: [] })),
      apiFetch('/api/customer/product-orders').catch(() => ({ orders: [] })),
    ]).then(([enqRes, ordRes]) => {
      if (!active) return;
      setEnquiries(enqRes?.enquiries || []);
      setOrders(ordRes?.orders || []);
    });
    return () => { active = false; };
  }, []);

  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [city, setCity] = useState(profile.city);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    setFullName(profile.fullName);
    setPhone(profile.phone);
    setCity(profile.city);
  }, [profile.fullName, profile.phone, profile.city]);

  const isDirty =
    fullName !== profile.fullName ||
    phone !== profile.phone ||
    city !== profile.city;

  const recentActivity = useMemo(
    () => buildRecentActivity(orders, enquiries, 4),
    [orders, enquiries],
  );

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(profile.customerId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard errors in restricted browsers
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!phone.trim() || phone.trim().length < 7) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!city.trim() || city.trim().length < 2) {
      nextErrors.city = 'Please enter your city.';
    }
    return nextErrors;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await apiFetch('/api/customer/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          city: city.trim(),
        }),
      });
      updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        city: city.trim(),
      });
      setSavedMsg('Profile changes saved successfully.');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (err) {
      setErrors({ fullName: err?.message || 'Unable to save profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFullName(profile.fullName);
    setPhone(profile.phone);
    setCity(profile.city);
    setErrors({});
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left Column: Profile Summary Card + Compact Loyalty Card */}
      <aside className="lg:col-span-5 flex flex-col gap-5">
        <div className="relative pt-14">
          {/* Subtle warm champagne radial ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-2 h-40 rounded-full bg-[radial-gradient(circle,_rgba(184,136,70,0.18)_0%,_transparent_70%)] blur-xl"
          />
          <div className="relative bg-white/65 backdrop-blur-xl border border-white/80 rounded-3xl pt-16 pb-6 px-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col items-center text-center gap-4">
            <div className="absolute -top-12 left-1/2 -translate-x-1/2">
              <CustomerAvatar
                src={USER_AVATAR}
                name={fullName}
                sizeClass="w-24 h-24"
                textSizeClass="text-headline-md"
                className="border-4 border-white/90 shadow-[0_8px_20px_rgba(0,0,0,0.08)]"
              />
            </div>
          <div className="w-full">
            <h2 className="font-headline text-[22px] leading-7 font-semibold text-heading truncate">{fullName}</h2>
            <p className="text-[13px] leading-5 font-normal text-secondary-text truncate mt-0.5">{profile.email}</p>
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-tint text-on-accent-tint text-[12px] font-medium border border-accent/25">
              <span className="tabular-nums font-medium">ID: {profile.customerId}</span>
              <button
                type="button"
                onClick={handleCopyId}
                aria-label="Copy Customer ID"
                title="Copy Customer ID"
                className="inline-flex items-center gap-1 text-gold-deep hover:text-primary transition-colors duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  {copiedId ? 'check' : 'content_copy'}
                </span>
                {copiedId && <span className="text-[11px] font-medium">Copied</span>}
              </button>
            </div>
          </div>

          <div className="w-full pt-4 border-t border-border-beige flex flex-col gap-2.5 text-left">
            <div className="flex items-center justify-between gap-3 text-[13px] leading-5">
              <span className="font-normal text-secondary-text whitespace-nowrap">Member Since</span>
              <span className="text-heading font-medium whitespace-nowrap">{profile.memberSince}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-[13px] leading-5">
              <span className="font-normal text-secondary-text whitespace-nowrap">Relationship Manager</span>
              <span className="text-heading font-medium whitespace-nowrap">{profile.relationshipManager}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-[13px] leading-5">
              <span className="font-normal text-secondary-text whitespace-nowrap">Saved Addresses</span>
              <button
                type="button"
                onClick={() => onNavigate('addresses')}
                className="font-medium text-primary hover:text-gold-deep underline cursor-pointer transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Manage Addresses
              </button>
            </div>
          </div>
        </div>
        </div>

        {/* Compact Loyalty Points Card */}
        <div className="bg-gradient-to-br from-[#3F2512] to-[#28160A] text-white border border-white/10 rounded-3xl p-6 shadow-[0_10px_30px_rgba(63,37,18,0.18)] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-title-lg text-[#E5B874]" aria-hidden="true">
                stars
              </span>
              <h3 className="font-headline text-[16px] leading-6 font-semibold text-white">Gold Atelier Loyalty</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('loyalty')}
              className="text-[12px] font-medium text-[#E5B874] hover:underline cursor-pointer"
            >
              View Perks
            </button>
          </div>
          <p className="text-[13px] leading-5 font-normal text-white/75">
            Earn 1% of eligible order value on keepsakes and photography packages.
          </p>
          <div className="pt-3 border-t border-white/15 flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium text-white/70">Available Balance</p>
              <p className="font-headline text-[24px] leading-tight font-semibold text-white tabular-nums mt-0.5">
                245 pts
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('loyalty')}
              className="inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer shrink-0"
            >
              Redeem
            </button>
          </div>
        </div>
      </aside>

      {/* Right Column: Personal Information + Recent Activity */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        <section className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.08)] rounded-3xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-[20px] leading-7 font-semibold text-heading">Personal Information</h2>
            <p className="text-[13px] leading-5 font-normal text-secondary-text mt-0.5">
              Keep your contact details up to date for booking coordination and order deliveries.
            </p>
          </div>

          {savedMsg && (
            <div
              role="status"
              aria-live="polite"
              className="px-4 py-3 rounded-lg bg-success-tint border border-success/30 text-on-success-tint text-body-sm flex items-center gap-2 transition-all duration-200"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">check_circle</span>
              <span>{savedMsg}</span>
            </div>
          )}

          <form onSubmit={handleSave} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="prof-name" className="text-[13px] font-medium text-heading">Full Name</label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                }}
                aria-invalid={Boolean(errors.fullName)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg bg-surface border text-body-md text-heading transition-all duration-200 focus:outline-none focus:ring-2 ${
                  errors.fullName
                    ? 'border-error focus:border-error focus:ring-error/20'
                    : 'border-border-beige focus:border-accent focus:ring-accent/20'
                }`}
              />
              {errors.fullName && <span className="text-label-sm text-error">{errors.fullName}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prof-email" className="text-[13px] font-medium text-heading">Email Address</label>
              <input
                id="prof-email"
                type="email"
                value={profile.email}
                disabled
                className="min-h-[44px] px-3.5 py-2 rounded-lg bg-sidebar-bg/50 border border-border-beige text-body-md text-secondary-text cursor-not-allowed"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prof-phone" className="text-[13px] font-medium text-heading">Phone Number</label>
              <input
                id="prof-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                }}
                aria-invalid={Boolean(errors.phone)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg bg-surface border text-body-md text-heading transition-all duration-200 focus:outline-none focus:ring-2 ${
                  errors.phone
                    ? 'border-error focus:border-error focus:ring-error/20'
                    : 'border-border-beige focus:border-accent focus:ring-accent/20'
                }`}
              />
              {errors.phone && <span className="text-label-sm text-error">{errors.phone}</span>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prof-city" className="text-[13px] font-medium text-heading">City</label>
              <input
                id="prof-city"
                type="text"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));
                }}
                aria-invalid={Boolean(errors.city)}
                className={`min-h-[44px] px-3.5 py-2 rounded-lg bg-surface border text-body-md text-heading transition-all duration-200 focus:outline-none focus:ring-2 ${
                  errors.city
                    ? 'border-error focus:border-error focus:ring-error/20'
                    : 'border-border-beige focus:border-accent focus:ring-accent/20'
                }`}
              />
              {errors.city && <span className="text-label-sm text-error">{errors.city}</span>}
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-end gap-3 pt-2">
              {isDirty && (
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="min-h-[44px] px-5 py-2.5 rounded-lg border border-border-beige bg-surface text-primary text-[14px] font-medium hover:bg-sidebar-bg transition-colors duration-200 cursor-pointer disabled:opacity-60"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-primary text-on-primary text-[14px] font-medium whitespace-nowrap hover:bg-heading transition-colors duration-200 cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {saving && (
                  <span className="w-4 h-4 rounded-full border-2 border-on-primary/30 border-t-on-primary animate-spin" aria-hidden="true" />
                )}
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Recent Activity Section */}
        <section className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.08)] rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-[20px] leading-7 font-semibold text-heading">Recent Activity</h2>
              <p className="text-[13px] leading-5 font-normal text-secondary-text mt-0.5">
                Your latest bookings, product orders, and enquiries.
              </p>
            </div>
          </div>

          {recentActivity.length === 0 ? (
            <p className="text-[13px] leading-5 font-normal text-secondary-text py-4 text-center border border-dashed border-border-beige rounded-lg">
              No recent bookings or orders yet. Your activity will appear here as you explore Memories 9.
            </p>
          ) : (
            <div className="divide-y divide-border-beige">
              {recentActivity.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.actionTab)}
                  className="w-full py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 text-left hover:bg-[#F5EFE6]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent px-2.5 -mx-0.5 rounded-xl transition-colors duration-150 cursor-pointer"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-accent-tint/40 text-gold-deep flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {item.icon}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-[14px] leading-5 text-heading font-medium">{item.title}</p>
                      <p className="text-[12px] leading-4 font-normal text-secondary-text mt-0.5">{item.meta}</p>
                    </div>
                  </div>
                  <span className="text-[12px] font-medium text-secondary-text shrink-0 pl-12 sm:pl-0">{item.time}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
