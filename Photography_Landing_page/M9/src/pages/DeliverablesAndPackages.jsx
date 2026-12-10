import React, { useEffect, useRef } from 'react';

const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Memories 9 — Deliverables &amp; Packages</title>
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
              'luxury-red': '#c91925',
              'luxury-red-dark': '#a3141f',
              'luxury-red-tint': '#fdf0f1',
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
    <!-- Top Brand & Hero Header (matches sibling screens verbatim) -->
    <header class="bg-warm-champagne-beige border-b border-soft-sand-beige">
      <div class="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg pt-gutter-lg pb-gutter-xl text-center">
        <div class="inline-flex items-center justify-center gap-gutter-sm mb-1">
          <span class="w-8 h-8 rounded-full bg-pure-white border border-soft-sand-beige inline-flex items-center justify-center text-antique-ochre-gold shadow-sm" aria-hidden="true">
            <span class="material-symbols-outlined text-title-md">photo_camera</span>
          </span>
          <span class="font-brand text-brand-script-mobile sm:text-brand-script text-deep-espresso-brown leading-none" data-design-text-token="brand-script">Memories 9</span>
        </div>
        <p class="font-label text-label-sm tracking-widest uppercase text-warm-chestnut-brown mb-gutter-md" data-design-text-token="label-sm">Capture. Create. Cherish.</p>
        <div>
          <h1 class="font-display text-display-lg-mobile md:text-display-lg text-dark-roast-charcoal text-balance mb-gutter-xs" data-design-text-token="display-lg">Choose Your Deliverables</h1>
          <p class="font-body text-body-md text-warm-chestnut-brown max-w-2xl mx-auto text-pretty" data-design-text-token="body-md">Select the experience that best matches your expectations.</p>
        </div>
      </div>
    </header>

    <!-- 7-Step Progress Indicator (Steps 1-3 completed, Step 4 active) -->
    <nav aria-label="Booking steps" class="bg-pure-white border-b border-soft-sand-beige sticky top-0 z-20">
      <div class="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md">
        <div class="flex md:hidden items-center justify-between gap-gutter-sm mb-gutter-sm">
          <span class="font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Step 4 of 7</span>
          <span class="font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Package</span>
        </div>
        <ol class="grid grid-cols-7 gap-1 sm:gap-gutter-sm items-center">
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border border-antique-ochre-gold">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Event</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border border-antique-ochre-gold">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Services</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border border-antique-ochre-gold">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Features</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border-2 border-antique-ochre-gold shadow-sm">
              <span class="tabular-nums">4</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Package</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-pure-white text-warm-chestnut-brown border border-soft-sand-beige"><span class="tabular-nums">5</span></span>
            <span class="hidden md:inline font-label text-label-sm text-warm-chestnut-brown" data-design-text-token="label-sm">Estimate</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-pure-white text-warm-chestnut-brown border border-soft-sand-beige"><span class="tabular-nums">6</span></span>
            <span class="hidden md:inline font-label text-label-sm text-warm-chestnut-brown" data-design-text-token="label-sm">Details</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-pure-white text-warm-chestnut-brown border border-soft-sand-beige"><span class="tabular-nums">7</span></span>
            <span class="hidden md:inline font-label text-label-sm text-warm-chestnut-brown" data-design-text-token="label-sm">Summary</span>
          </li>
        </ol>
      </div>
    </nav>

    <!-- Main Packages Content -->
    <main class="flex-1 max-w-5xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg md:py-gutter-xl">
      <!-- Four Package Cards -->
      <div id="packages-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"></div>

      <!-- Relationship Manager Note -->
      <div class="mt-gutter-lg p-gutter-md rounded-md bg-warm-champagne-beige/60 border border-soft-sand-beige flex items-start gap-gutter-sm">
        <span class="material-symbols-outlined text-deep-espresso-brown shrink-0 mt-0.5" aria-hidden="true">info</span>
        <p class="font-body text-body-sm text-deep-espresso-brown" data-design-text-token="body-sm">
          Each package is tailored to your selected event and services. Our Relationship Manager will confirm the exact deliverables and schedule with you personally.
        </p>
      </div>

      <!-- Navigation Footer -->
      <div class="mt-gutter-xl pt-gutter-lg border-t border-soft-sand-beige flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
        <a href="../memories-9-features/Memories9Features.html" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-pure-white text-deep-espresso-brown border border-soft-sand-beige font-label text-label-lg hover:border-antique-ochre-gold hover:bg-gold-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold transition-colors duration-state-change ease-state-change">
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
          <span data-design-text-token="label-lg">Back</span>
        </a>

        <button id="btn-continue" data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-label text-label-lg shadow-sm hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change disabled:bg-soft-sand-beige disabled:text-deep-espresso-brown disabled:shadow-none disabled:cursor-not-allowed sm:ml-auto">
          <span data-design-text-token="label-lg">Continue</span>
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
        </button>
      </div>
    </main>

    <!-- Footer -->
    <footer class="border-t border-soft-sand-beige bg-pure-white/60 py-gutter-md px-gutter-md text-center">
      <p class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">
        Memories 9 Photography Studio · Capture. Create. Cherish.
      </p>
    </footer>
  </div>

  <script>
    (function () {
      'use strict';

      var PACKAGES_CONFIG = [
        {
          id: 'budget',
          name: 'Budget',
          icon: 'spa',
          featured: false,
          description: 'Essential photography and videography coverage for your special occasion.',
          highlights: [
            'Core event photography coverage',
            'Essential video documentation',
            'Digital gallery delivery',
            'Dedicated studio coordination'
          ]
        },
        {
          id: 'premium',
          name: 'Premium',
          icon: 'workspace_premium',
          featured: false,
          description: 'Enhanced event coverage with a balanced collection of photography and video deliverables.',
          highlights: [
            'Traditional & candid photography',
            'Balanced video & highlight edit',
            'Curated online gallery',
            'Heirloom album design option'
          ]
        },
        {
          id: 'elite',
          name: 'Elite',
          icon: 'diamond',
          featured: false,
          description: 'Advanced creative coverage with premium photography and cinematic deliverables.',
          highlights: [
            'Expanded multi-artist crew',
            'Cinematic storytelling edit',
            'Creative portrait sessions',
            'Priority post-production'
          ]
        },
        {
          id: 'luxury',
          name: 'Luxury',
          icon: 'crown',
          featured: true,
          description: 'An exclusive photography experience with comprehensive coverage and premium deliverables.',
          highlights: [
            'Signature lead creative team',
            'Full cinematic & documentary suite',
            'Bespoke heirloom presentation',
            'Dedicated Relationship Manager'
          ]
        }
      ];

      var selectedPackage = 'luxury';
      var elGrid = document.getElementById('packages-grid');
      var elContinue = document.getElementById('btn-continue');

      function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      function render() {
        elGrid.innerHTML = PACKAGES_CONFIG.map(function (pkg) {
          var isSelected = selectedPackage === pkg.id;
          var cardClass = '';
          if (isSelected) {
            cardClass = selectedPackage === 'luxury' ? 'border-2 border-luxury-red bg-white shadow-2xl ring-4 ring-luxury-red/20' : 'border-2 border-antique-ochre-gold bg-gold-tint shadow-md';
          } else if (pkg.featured) {
            cardClass = 'border-2 border-luxury-red bg-luxury-red-tint shadow-xl hover:shadow-2xl hover:border-luxury-red-dark ring-2 ring-luxury-red/20';
          } else {
            cardClass = 'border border-soft-sand-beige bg-pure-white shadow-sm hover:border-antique-ochre-gold';
          }

          var btnClass = isSelected
            ? 'bg-antique-ochre-gold text-on-antique-ochre-gold border border-antique-ochre-gold'
            : 'bg-pure-white text-deep-espresso-brown border border-soft-sand-beige hover:border-antique-ochre-gold hover:bg-gold-tint';

          var highlightsHtml = pkg.highlights.map(function (h) {
            return (
              '<li class="flex items-start gap-gutter-xs font-body text-body-sm text-dark-roast-charcoal" data-design-text-token="body-sm">' +
                '<span class="material-symbols-outlined text-body-md ' + (pkg.id === 'luxury' ? 'text-luxury-red' : 'text-antique-ochre-gold') + ' shrink-0 mt-0.5" aria-hidden="true">check_circle</span>' +
                '<span>' + escapeHtml(h) + '</span>' +
              '</li>'
            );
          }).join('');

          var componentId = isSelected ? 'card-action-selected' : 'card-action';

          return (
            '<article data-component-id="' + componentId + '" data-component-type="card" data-component-variant="action" ' +
            'class="rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change h-full ' + cardClass + '">' +
              '<div class="flex flex-col gap-gutter-md">' +
                '<div class="flex items-center justify-between gap-gutter-sm">' +
                  '<span class="w-11 h-11 rounded-full ' + (pkg.featured ? 'bg-luxury-red text-white' : 'bg-warm-champagne-beige text-deep-espresso-brown') + ' inline-flex items-center justify-center" aria-hidden="true">' +
                    '<span class="material-symbols-outlined text-title-md">' + pkg.icon + '</span>' +
                  '</span>' +
                  (pkg.featured
                    ? '<span class="px-2.5 py-1 rounded-full bg-luxury-red text-white font-label text-label-sm shadow-sm tracking-widest uppercase" data-design-text-token="label-sm">&#10025; Luxury</span>'
                    : '') +
                '</div>' +
                '<div>' +
                  '<h2 class="font-headline text-headline-md ' + (pkg.id === 'luxury' ? 'text-luxury-red' : 'text-dark-roast-charcoal') + ' mb-1" data-design-text-token="headline-md">' + escapeHtml(pkg.name) + '</h2>' +
                  '<p class="font-body text-body-sm text-warm-chestnut-brown text-pretty" data-design-text-token="body-sm">' + escapeHtml(pkg.description) + '</p>' +
                '</div>' +
                '<ul class="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-soft-sand-beige">' +
                  highlightsHtml +
                '</ul>' +
              '</div>' +
              '<footer>' +
                '<button type="button" data-package-id="' + pkg.id + '" ' +
                'class="w-full py-2.5 px-gutter-md rounded font-label text-label-lg transition-colors duration-state-change inline-flex items-center justify-center gap-gutter-xs ' + btnClass + '">' +
                  (isSelected ? '<span class="material-symbols-outlined text-body-md" aria-hidden="true">check</span>' : '') +
                  '<span data-design-text-token="label-lg">' + (isSelected ? 'Selected' : 'Select Package') + '</span>' +
                '</button>' +
              '</footer>' +
            '</article>'
          );
        }).join('');

        elContinue.disabled = !selectedPackage;
      }

      elGrid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-package-id]');
        if (!btn) return;
        selectedPackage = btn.getAttribute('data-package-id');
        render();
      });

      render();
    })();
  </script>


</body></html>`;

export default function DeliverablesAndPackages() {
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
      title="deliverables and packages"
      style={{ width: '100%', height: '100vh', border: 'none', overflow: 'hidden', display: 'block' }}
    />
  );
}
