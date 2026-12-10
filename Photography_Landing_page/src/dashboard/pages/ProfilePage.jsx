import React, { useState } from 'react';
import { USER_AVATAR } from '../DashboardLayout';

export default function ProfilePage({ onNavigate }) {
  const [fullName, setFullName] = useState('Ananya Sharma');
  const [phone, setPhone] = useState('+91 98114 23890');
  const [city, setCity] = useState('New Delhi');
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    setSavedMsg('Profile changes saved successfully.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left: Profile Summary Card */}
      <aside className="lg:col-span-4 bg-surface border border-border-beige rounded-md p-6 flex flex-col items-center text-center gap-4">
        <img
          src={USER_AVATAR}
          alt={fullName}
          className="w-24 h-24 rounded-full object-cover border border-border-beige"
        />
        <div>
          <h2 className="font-headline text-headline-md text-heading">{fullName}</h2>
          <p className="text-body-sm text-secondary-text">ananya.sharma@example.com</p>
          <span className="inline-block mt-2 px-3 py-1 rounded-full bg-accent-tint text-on-accent-tint text-label-sm">
            Customer ID: M9-20481
          </span>
        </div>
        <div className="w-full pt-4 border-t border-border-beige flex flex-col gap-2 text-left">
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-secondary-text">Member Since</span>
            <span className="text-heading font-medium">Oct 2022</span>
          </div>
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-secondary-text">Relationship Manager</span>
            <span className="text-heading font-medium">Rohan Kapoor</span>
          </div>
          <div className="flex items-center justify-between text-body-sm">
            <span className="text-secondary-text">Saved Addresses</span>
            <button
              type="button"
              onClick={() => onNavigate('addresses')}
              className="text-primary underline cursor-pointer"
            >
              2 Addresses
            </button>
          </div>
        </div>
      </aside>

      {/* Right: Edit Profile Form */}
      <section className="lg:col-span-8 bg-surface border border-border-beige rounded-md p-6 flex flex-col gap-5">
        <div>
          <h2 className="font-headline text-headline-sm text-heading">Personal Information</h2>
          <p className="text-body-sm text-secondary-text">
            Keep your contact details up to date for booking coordination and order deliveries.
          </p>
        </div>

        {savedMsg && (
          <div
            role="status"
            className="px-4 py-3 rounded bg-success-tint border border-success/30 text-on-success-tint text-body-sm flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">check_circle</span>
            <span>{savedMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="prof-name" className="text-label-md text-heading">Full Name</label>
            <input
              id="prof-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded bg-surface border border-border-beige text-body-md text-heading focus:border-accent focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="prof-email" className="text-label-md text-heading">Email Address</label>
            <input
              id="prof-email"
              type="email"
              value="ananya.sharma@example.com"
              disabled
              className="min-h-[44px] px-3.5 py-2 rounded bg-sidebar-bg/50 border border-border-beige text-body-md text-secondary-text cursor-not-allowed"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="prof-phone" className="text-label-md text-heading">Phone Number</label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded bg-surface border border-border-beige text-body-md text-heading focus:border-accent focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="prof-city" className="text-label-md text-heading">City</label>
            <input
              id="prof-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="min-h-[44px] px-3.5 py-2 rounded bg-surface border border-border-beige text-body-md text-heading focus:border-accent focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded bg-accent text-on-accent font-semibold text-label-lg hover:bg-warning-tint transition-colors cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
