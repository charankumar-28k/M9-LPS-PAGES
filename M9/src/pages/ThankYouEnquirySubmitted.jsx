import React, { useEffect, useRef } from 'react';

const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Memories 9 — Thank You &amp; Enquiry Submitted</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'warm-champagne-beige': '#F3E6D3',
        'soft-cream-ivory': '#FBF8F3',
        'pure-white': '#FFFFFF',
        'antique-ochre-gold': '#B88846',
        'on-antique-ochre-gold': '#1E1712',
        'gold-tint': '#F9F3E8',
        'gold-hover': '#A47638',
        'deep-espresso-brown': '#3F2512',
        'dark-roast-charcoal': '#1E1712',
        'warm-chestnut-brown': '#6B4B2E',
        'soft-sand-beige': '#E8DAC7',
        'error': '#BA1A1A',
        'on-error': '#FFFFFF',
        'error-tint': '#FFEDEA',
        'success': '#2E6B3E',
        'on-success': '#FFFFFF',
        'success-tint': '#EDF7EF',
        'light-surface': '#FBF8F3',
        'light-surface-container-low': '#F3E6D3',
        'light-surface-container': '#FFFFFF',
        'light-on-surface': '#1E1712',
        'light-on-surface-variant': '#6B4B2E',
        'light-primary': '#B88846',
        'light-on-primary': '#1E1712',
        'light-outline': '#E8DAC7',
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section': '48px',
        'page-margin': '24px',
      },
      fontFamily: {
        'brand': ['"Great Vibes"', 'sans-serif'],
        'display': ['"Playfair Display"', 'sans-serif'],
        'headline': ['"Playfair Display"', 'sans-serif'],
        'title': ['"Poppins"', 'sans-serif'],
        'body': ['"Poppins"', 'sans-serif'],
        'label': ['"Poppins"', 'sans-serif'],
      },
      fontSize: {
        'brand-script': ['36px', { lineHeight: '44px', letterSpacing: '0px', fontWeight: '400' }],
        'brand-script-mobile': ['28px', { lineHeight: '34px', letterSpacing: '0px', fontWeight: '400' }],
        'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'display-lg-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'headline-md': ['22px', { lineHeight: '30px', letterSpacing: '0px', fontWeight: '600' }],
        'headline-sm': ['18px', { lineHeight: '26px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'title-sm': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
        'body-lg': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['12px', { lineHeight: '18px', letterSpacing: '0.1px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '500' }],
      },
      transitionDuration: {
        'state-change': '180ms',
        'surface-enter': '250ms',
        'surface-exit': '150ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Great+Vibes&amp;family=Playfair+Display:wght@600;700&amp;family=Poppins:wght@400;500;600&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>
    .material-symbols-outlined, .material-symbols-rounded, .material-symbols-sharp, .material-icons {
      display: inline-block;
      width: 1em;
      height: 1em;
      line-height: 1 !important;
      box-sizing: content-box;
      overflow: hidden;
      white-space: nowrap;
      direction: ltr;
      vertical-align: middle;
    }
  </style>
</head>
<body class="bg-soft-cream-ivory text-dark-roast-charcoal font-body antialiased selection:bg-warm-champagne-beige selection:text-deep-espresso-brown">
  <div class="min-h-[1024px] flex flex-col" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <!-- Top Brand Header (matches sibling screens verbatim) -->
    <header class="bg-warm-champagne-beige border-b border-soft-sand-beige">
      <div class="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg text-center">
        <div class="inline-flex items-center justify-center gap-gutter-sm mb-1">
          <span class="w-8 h-8 rounded-full bg-pure-white border border-soft-sand-beige inline-flex items-center justify-center text-antique-ochre-gold shadow-sm" aria-hidden="true">
            <span class="material-symbols-outlined text-title-md">photo_camera</span>
          </span>
          <span class="font-brand text-brand-script-mobile sm:text-brand-script text-deep-espresso-brown leading-none" data-design-text-token="brand-script">Memories 9</span>
        </div>
        <p class="font-label text-label-sm tracking-widest uppercase text-warm-chestnut-brown" data-design-text-token="label-sm">Capture. Create. Cherish.</p>
      </div>
    </header>

    <!-- Main Success Acknowledgement -->
    <main class="flex-1 max-w-5xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex items-center justify-center">
      <section class="max-w-2xl w-full bg-pure-white border border-soft-sand-beige rounded-xl p-gutter-lg sm:p-gutter-xl shadow-sm text-center flex flex-col items-center gap-gutter-lg">
        <div class="w-16 h-16 rounded-full bg-gold-tint border-2 border-antique-ochre-gold text-deep-espresso-brown inline-flex items-center justify-center" aria-hidden="true">
          <span class="material-symbols-outlined text-display-lg">photo_camera</span>
        </div>

        <div>
          <h1 class="font-display text-display-lg-mobile md:text-display-lg text-dark-roast-charcoal text-balance mb-gutter-xs" data-design-text-token="display-lg">
            Thank You for Trusting Memories 9!
          </h1>
          <p class="font-headline text-headline-sm text-deep-espresso-brown" data-design-text-token="headline-sm">
            Your memories deserve to be captured beautifully.
          </p>
        </div>

        <p class="font-body text-body-md text-warm-chestnut-brown text-pretty max-w-xl" data-design-text-token="body-md">
          Your event requirements have been successfully submitted. Our Relationship Manager will contact you shortly to understand your expectations and assist you with the best possible quotation.
        </p>

        <!-- Enquiry Summary Box -->
        <div class="w-full bg-soft-cream-ivory border border-soft-sand-beige rounded-lg p-gutter-lg text-left">
          <dl class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Enquiry Reference Number</dt>
              <dd class="font-headline text-headline-sm text-deep-espresso-brown tabular-nums mt-0.5" data-design-text-token="headline-sm">M9-2026-7492A</dd>
            </div>
            <div>
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Submission Status</dt>
              <dd class="mt-1">
                <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-tint text-success font-label text-label-sm" data-design-text-token="label-sm">
                  <span class="material-symbols-outlined text-body-sm" aria-hidden="true">check_circle</span>
                  Enquiry Submitted
                </span>
              </dd>
            </div>
            <div>
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Selected Event</dt>
              <dd class="font-body text-body-md text-dark-roast-charcoal mt-0.5" data-design-text-token="body-md">Wedding Memories</dd>
            </div>
            <div>
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Selected Package</dt>
              <dd class="font-body text-body-md text-dark-roast-charcoal mt-0.5" data-design-text-token="body-md">Luxury Package</dd>
            </div>
            <div class="sm:col-span-2">
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Preferred Budget</dt>
              <dd class="font-body text-body-md text-dark-roast-charcoal tabular-nums mt-0.5" data-design-text-token="body-md">₹1,00,000 – ₹2,00,000</dd>
            </div>
          </dl>
        </div>

        <p class="font-body text-body-sm text-warm-chestnut-brown text-pretty" data-design-text-token="body-sm">
          Frontend demonstration preview: This enquiry summary is not a confirmed booking and has not been transmitted to a live backend database yet. Only an authorised Relationship Manager can confirm your booking.
        </p>

        <a href="../memories-9-booking/Memories9Booking.html" data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-label text-label-lg shadow-sm hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold focus-visible:ring-offset-2 transition-colors duration-state-change">
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">home</span>
          <span data-design-text-token="label-lg">Back to Memories 9</span>
        </a>
      </section>
    </main>

    <!-- Footer -->
    <footer class="border-t border-soft-sand-beige bg-pure-white/60 py-gutter-md px-gutter-md text-center">
      <p class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">
        Memories 9 Photography Studio · Capture. Create. Cherish.
      </p>
    </footer>
  </div>


</body></html>`;

export default function ThankYouEnquirySubmitted() {
  const containerRef = useRef(null);

  useEffect(() => {
    const iframe = containerRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
  }, []);

  return (
    <iframe
      ref={containerRef}
      title="thank you & enquiry submitted"
      style={{ width: '100%', height: '100vh', border: 'none', overflow: 'hidden', display: 'block' }}
    />
  );
}
