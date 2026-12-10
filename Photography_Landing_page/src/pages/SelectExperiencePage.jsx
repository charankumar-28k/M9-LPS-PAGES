import React, { useEffect, useRef, useState } from 'react';
import ExperienceSelectionCards from '../components/ExperienceSelectionCards';

export default function SelectExperiencePage({
  journey,
  userEmail,
  onSelectExperience,
  onOpenDashboard,
  onSignOut,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-soft-cream-ivory text-dark-roast-charcoal font-body">
      {/* Top Bar */}
      <header className="relative z-20 w-full px-5 sm:px-10 py-4 flex items-center justify-between gap-4 bg-pure-white border-b border-soft-sand-beige">
        <div className="text-left">
          <span className="font-brand text-brand-script-mobile sm:text-brand-script text-antique-ochre-gold block leading-none">
            Memories 9
          </span>
          <span className="font-body text-label-sm text-warm-chestnut-brown">
            Preserving Memories Since 2001
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Direct User Dashboard Icon Button */}
          <button
            type="button"
            onClick={() => onOpenDashboard('overview')}
            title="User Dashboard"
            aria-label="Open User Dashboard"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-pure-white border border-soft-sand-beige font-body text-label-md text-deep-espresso-brown hover:bg-gold-tint/40 hover:border-antique-ochre-gold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
          >
            <span
              className="material-symbols-outlined text-title-md text-antique-ochre-gold"
              aria-hidden="true"
            >
              space_dashboard
            </span>
            <span className="hidden sm:inline">User Dashboard</span>
          </button>

          {/* User Account Icon & Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="User account menu"
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-1.5 p-1.5 sm:pl-2 sm:pr-2.5 rounded-full bg-pure-white border border-soft-sand-beige text-deep-espresso-brown hover:bg-gold-tint/40 hover:border-antique-ochre-gold transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
            >
              <span
                className="w-7 h-7 rounded-full bg-antique-ochre-gold/15 text-deep-espresso-brown flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-title-md">account_circle</span>
              </span>
              <span className="material-symbols-outlined text-title-sm text-warm-chestnut-brown" aria-hidden="true">
                expand_more
              </span>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-pure-white border border-soft-sand-beige rounded-lg shadow-lg py-1.5 z-30">
                {userEmail && (
                  <div className="px-4 py-2.5 border-b border-soft-sand-beige">
                    <p className="font-body text-label-sm text-warm-chestnut-brown">Signed in as</p>
                    <p className="font-body text-body-sm font-medium text-dark-roast-charcoal truncate">
                      {userEmail}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenDashboard('overview');
                  }}
                  className="w-full px-4 py-2 text-left font-body text-body-sm text-dark-roast-charcoal hover:bg-gold-tint/40 flex items-center gap-2.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md text-antique-ochre-gold" aria-hidden="true">
                    space_dashboard
                  </span>
                  <span>User Dashboard</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenDashboard('bookings');
                  }}
                  className="w-full px-4 py-2 text-left font-body text-body-sm text-dark-roast-charcoal hover:bg-gold-tint/40 flex items-center gap-2.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md text-warm-chestnut-brown" aria-hidden="true">
                    event_available
                  </span>
                  <span>My Bookings</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenDashboard('orders');
                  }}
                  className="w-full px-4 py-2 text-left font-body text-body-sm text-dark-roast-charcoal hover:bg-gold-tint/40 flex items-center gap-2.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md text-warm-chestnut-brown" aria-hidden="true">
                    inventory_2
                  </span>
                  <span>My Orders</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenDashboard('profile');
                  }}
                  className="w-full px-4 py-2 text-left font-body text-body-sm text-dark-roast-charcoal hover:bg-gold-tint/40 flex items-center gap-2.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md text-warm-chestnut-brown" aria-hidden="true">
                    person
                  </span>
                  <span>My Profile</span>
                </button>

                <div className="my-1 border-t border-soft-sand-beige" />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onSignOut();
                  }}
                  className="w-full px-4 py-2 text-left font-body text-body-sm text-error hover:bg-error-container flex items-center gap-2.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    logout
                  </span>
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Selection Content */}
      <main className="flex-1 flex flex-col justify-center max-w-7xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16 gap-8 sm:gap-10">
        <div className="flex flex-col gap-2 text-center sm:text-left">
          <span className="font-body text-label-md text-gold-deep uppercase tracking-wider">
            Welcome to Memories 9
          </span>
          <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal">
            How can we help you today?
          </h1>
          <p className="font-body text-body-md text-warm-chestnut-brown max-w-2xl">
            Select an option below based on your need—whether you are planning photography coverage for an upcoming celebration or turning cherished media into handcrafted products.
          </p>
        </div>

        <ExperienceSelectionCards
          onSelect={onSelectExperience}
          highlightedJourney={journey}
          showSubtitles
        />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-soft-sand-beige">
          <p className="font-body text-body-sm text-warm-chestnut-brown">
            Want to review your existing enquiries, bookings, or orders instead?
          </p>
          <button
            type="button"
            onClick={() => onOpenDashboard('overview')}
            className="inline-flex items-center gap-1.5 font-body text-label-lg text-deep-espresso-brown hover:text-gold-deep underline underline-offset-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded"
          >
            <span>Go to User Dashboard</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full bg-pure-white border-t border-soft-sand-beige">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <span className="font-brand text-brand-watermark text-antique-ochre-gold">Memories 9</span>
          <p className="font-body text-label-md text-warm-chestnut-brown">
            Established 2001 · Over 2 Lakh Customers Worldwide
          </p>
        </div>
      </footer>
    </div>
  );
}
