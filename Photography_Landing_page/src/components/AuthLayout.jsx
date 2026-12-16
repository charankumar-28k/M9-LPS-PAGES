import React, { useEffect, useRef, useState } from 'react';

export const AUTH_VIDEO_DESKTOP = '/videos/auth-desktop.mp4';
export const AUTH_VIDEO_MOBILE = '/videos/auth-mobile.mp4';

let prefetchedSrc = null;
export function prefetchAuthVideo() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const isDesktop = window.matchMedia('(min-width: 768px)').matches;
  const src = isDesktop ? AUTH_VIDEO_DESKTOP : AUTH_VIDEO_MOBILE;
  if (prefetchedSrc === src) return;
  prefetchedSrc = src;
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'video';
  link.href = src;
  document.head.appendChild(link);
}

export function AuthBackgroundMedia() {
  const videoRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const src = isDesktop ? AUTH_VIDEO_DESKTOP : AUTH_VIDEO_MOBILE;

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  }, [src]);

  return (
    <video
      ref={videoRef}
      key={src}
      src={src}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
      className="fixed inset-0 w-full h-full object-cover object-center pointer-events-none"
    />
  );
}

export function JourneyContextPill({ journey, onChangeJourney }) {
  if (journey !== 'event' && journey !== 'products') return null;
  const isEvent = journey === 'event';
  return (
    <div className="flex items-center justify-between px-4 py-2.5 rounded bg-warm-champagne-beige/90 backdrop-blur-md border border-soft-sand-beige">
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
    <div className="relative min-h-screen flex flex-col justify-between text-dark-roast-charcoal font-body overflow-x-hidden">
      <AuthBackgroundMedia />

      {/* Top Bar (Reference Positioning: Brand Left, Established 2001 / Photography & Print Craft Right) */}
      <header className="relative z-10 w-full px-5 sm:px-10 py-4 flex items-center justify-between gap-4 bg-white/[0.04] border-b border-white/20">
        <button
          type="button"
          onClick={onBackHome}
          className="text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded cursor-pointer"
        >
          <span className="font-brand text-brand-script-mobile sm:text-brand-script text-antique-ochre-gold block leading-none">
            Memories 9
          </span>
          <span className="font-body text-label-sm text-warm-chestnut-brown">
            Preserving Memories Since 2001
          </span>
        </button>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="font-body text-label-md text-deep-espresso-brown">Established 2001</p>
            <p className="font-body text-label-sm text-warm-chestnut-brown">Photography &amp; Print Craft</p>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pure-white/85 border border-soft-sand-beige font-body text-label-md text-deep-espresso-brown hover:bg-pure-white transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">arrow_back</span>
            <span>Home</span>
          </button>
        </div>
      </header>

      {/* Centered Glassmorphism Authentication Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-6 sm:p-8">
        <div className="w-full max-w-md flex flex-col gap-4">
          <JourneyContextPill journey={journey} onChangeJourney={onBackHome} />
          {children}
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 px-4 py-4 text-center">
        <p className="font-body text-label-sm text-warm-champagne-beige">
          Established 2001 · Over 2 Lakh Customers Worldwide
        </p>
      </footer>
    </div>
  );
}
