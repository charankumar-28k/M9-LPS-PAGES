import React from 'react';

const BRAND_PANEL_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBpvSiRcj1msGetwgxJ06YjLN1gQRHI47gPZpGKst40RLDmBS6oPvfXjzbhE_fzBscTCy0nXDEwgwxerxu8bN-bpcJl1DF5Bc4VCpkFF09720xMK2MtMrdFgoIhIGjYpvz4bV4oa52wUGzlhOKp7dPTPcacq703ewWJrFf0RGTJtcZqjdjSJKIod0ewu3CCRLuKWNz5e5XZDykagnJe_h8Kuhxo0PnWkYulXKgjiOb-cGNTiN7-az_cOlZUOXrE';

export function JourneyContextPill({ journey, onChangeJourney }) {
  if (journey !== 'event' && journey !== 'products') return null;
  const isEvent = journey === 'event';
  return (
    <div className="flex items-center justify-between px-4 py-2.5 rounded bg-warm-champagne-beige border border-soft-sand-beige">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-title-md text-deep-espresso-brown" aria-hidden="true">
          {isEvent ? 'photo_camera' : 'photo_album'}
        </span>
        <span className="font-body text-body-sm text-dark-roast-charcoal">
          {isEvent ? 'Continuing to Book Any Event' : 'Continuing to Explore Products'}
        </span>
      </div>
      <button
        type="button"
        onClick={onChangeJourney}
        className="font-body text-label-sm text-gold-deep hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded cursor-pointer"
      >
        Change
      </button>
    </div>
  );
}

export default function AuthLayout({ onBackHome, journey, children }) {
  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-12 bg-soft-cream-ivory text-dark-roast-charcoal font-body antialiased">
      {/* Mobile Header */}
      <header className="w-full bg-soft-cream-ivory border-b border-soft-sand-beige lg:hidden">
        <div className="px-5 py-3.5 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 font-body text-label-md text-deep-espresso-brown hover:text-gold-deep transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
            <span>Home</span>
          </button>
          <span className="font-brand text-brand-script-mobile text-deep-espresso-brown">Memories 9</span>
          <span className="w-12" aria-hidden="true" />
        </div>
      </header>

      {/* Desktop Left Editorial Brand Panel */}
      <aside className="hidden lg:flex lg:col-span-5 bg-warm-champagne-beige border-r border-soft-sand-beige p-10 flex-col justify-between gap-8">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 font-body text-label-md text-deep-espresso-brown hover:text-gold-deep transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
            <span>Back to Home</span>
          </button>
          <span className="font-body text-label-md text-warm-chestnut-brown">Established 2001</span>
        </div>

        <div className="flex flex-col gap-6 my-auto">
          <div className="rounded-lg overflow-hidden border border-soft-sand-beige bg-pure-white">
            <img
              src={BRAND_PANEL_IMAGE}
              alt="Hands holding archival printed photographs beside a linen-bound photo album"
              className="w-full h-80 object-cover"
            />
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-brand text-brand-script text-deep-espresso-brown">Memories 9</span>
            <p className="font-body text-body-md text-warm-chestnut-brown text-pretty">
              Preserving life&apos;s cherished celebrations and bespoke keepsakes for over 2 lakh customers worldwide.
            </p>
          </div>
        </div>

        <p className="font-body text-label-sm text-warm-chestnut-brown">
          Trusted Photography &amp; Print Craft Since 2001
        </p>
      </aside>

      {/* Right Authentication Form Panel */}
      <main className="flex-1 lg:col-span-7 flex flex-col items-center justify-center px-4 py-6 lg:p-12 bg-soft-cream-ivory">
        <div className="w-full max-w-md flex flex-col gap-4 lg:gap-6">
          <JourneyContextPill journey={journey} onChangeJourney={onBackHome} />
          {children}
        </div>
      </main>

      {/* Mobile Footer */}
      <footer className="px-5 py-4 text-center lg:hidden">
        <p className="font-body text-label-sm text-warm-chestnut-brown">
          Established 2001 · Over 2 Lakh Customers Worldwide
        </p>
      </footer>
    </div>
  );
}
