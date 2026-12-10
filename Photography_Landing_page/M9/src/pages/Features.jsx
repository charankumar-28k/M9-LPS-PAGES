import React, { useEffect, useRef } from 'react';

const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Memories 9 — Additional Event Features</title>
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
          <h1 class="font-display text-display-lg-mobile md:text-display-lg text-dark-roast-charcoal text-balance mb-gutter-xs" data-design-text-token="display-lg">Enhance Your Special Event</h1>
          <p class="font-body text-body-md text-warm-chestnut-brown max-w-2xl mx-auto text-pretty" data-design-text-token="body-md">Add special features to make your memories even more memorable.</p>
        </div>
      </div>
    </header>

    <!-- 7-Step Progress Indicator (Steps 1-2 completed, Step 3 active) -->
    <nav aria-label="Booking steps" class="bg-pure-white border-b border-soft-sand-beige sticky top-0 z-20">
      <div class="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md">
        <div class="flex md:hidden items-center justify-between gap-gutter-sm mb-gutter-sm">
          <span class="font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Step 3 of 7</span>
          <span class="font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Features</span>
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
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border-2 border-antique-ochre-gold shadow-sm">
              <span class="tabular-nums">3</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Features</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-pure-white text-warm-chestnut-brown border border-soft-sand-beige"><span class="tabular-nums">4</span></span>
            <span class="hidden md:inline font-label text-label-sm text-warm-chestnut-brown" data-design-text-token="label-sm">Package</span>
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

    <!-- Main Features Content -->
    <main class="flex-1 max-w-5xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg md:py-gutter-xl">
      <div class="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-lg">
        <p class="font-body text-body-md text-warm-chestnut-brown" data-design-text-token="body-md">Select any optional enhancements below, or skip directly to choose your package.</p>
        <span id="features-count" class="px-3 py-1 rounded-full bg-warm-champagne-beige text-deep-espresso-brown font-label text-label-sm tabular-nums" data-design-text-token="label-sm">2 selected (Optional)</span>
      </div>

      <!-- Features Grid -->
      <div id="features-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch"></div>

      <!-- Optional Custom Requirements -->
      <div class="mt-gutter-xl bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm">
        <label for="special-requirements-input" class="block font-label text-label-lg text-dark-roast-charcoal mb-gutter-sm" data-design-text-token="label-lg">
          Any other special requirements?
        </label>
        <textarea id="special-requirements-input" rows="3" placeholder="Share any specific rituals, venue setup preferences, or creative ideas..." class="w-full px-gutter-md py-2.5 rounded bg-soft-cream-ivory border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/60 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none"></textarea>
      </div>

      <!-- Navigation Footer -->
      <div class="mt-gutter-xl pt-gutter-lg border-t border-soft-sand-beige flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
        <a href="../memories-9-services/Memories9Services.html" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-pure-white text-deep-espresso-brown border border-soft-sand-beige font-label text-label-lg hover:border-antique-ochre-gold hover:bg-gold-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold transition-colors duration-state-change ease-state-change">
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
          <span data-design-text-token="label-lg">Back</span>
        </a>

        <button id="btn-continue" data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-label text-label-lg shadow-sm hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change sm:ml-auto">
          <span id="btn-continue-label" data-design-text-token="label-lg">Continue</span>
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

      var FEATURES_CONFIG = [
        { id: 'led-wall', name: 'LED Wall / Display Setup', icon: 'monitor', description: 'Large-format venue LED walls for seamless live feeds and photo montages.' },
        { id: 'stage-setup', name: 'Stage Photography Setup', icon: 'lightbulb', description: 'Studio-grade stage lighting rigs for crisp, flattering portraits on stage.' },
        { id: 'crane-jib', name: 'Crane / Jib Camera Coverage', icon: 'videocam', description: 'Sweeping elevated camera movements across grand mandaps and halls.' },
        { id: 'drone-cinema', name: 'Drone Cinematography', icon: 'flight_takeoff', description: 'Stabilised 4K aerial cinematography for dramatic venue reveals.' },
        { id: 'live-stream-feat', name: 'Live Event Streaming', icon: 'podcasts', description: 'Dedicated private streaming link with crisp audio for distant family.' },
        { id: 'same-day-delivery', name: 'Same-Day Photo Delivery', icon: 'bolt', description: 'Curated same-day digital gallery ready to share before the night ends.' },
        { id: 'premium-album', name: 'Premium Photo Album', icon: 'auto_stories', description: 'Hand-bound archival album with linen or velvet cover finishes.' },
        { id: 'custom-frames', name: 'Custom Photo Frames', icon: 'crop_original', description: 'Bespoke wooden and antique-gold frames tailored to your interiors.' },
        { id: 'teaser-video', name: 'Event Teaser Video', icon: 'movie', description: 'Fast-turnaround atmospheric teaser film capturing the event essence.' },
        { id: 'full-film', name: 'Full-Length Event Film', icon: 'hd', description: 'Comprehensive documentary-length edit preserving every speech and ritual.' },
        { id: 'instant-printing', name: 'Instant Photo Printing', icon: 'photo_prints', description: 'On-site print booth delivering crisp guest portraits in moments.' },
        { id: 'custom-gifts', name: 'Customised Photo Gifts', icon: 'card_giftcard', description: 'Personalised photo keepsakes and thank-you cards for your guests.' }
      ];

      var selectedFeatures = ['same-day-delivery', 'premium-album'];

      var elGrid = document.getElementById('features-grid');
      var elCount = document.getElementById('features-count');
      var elContinueLabel = document.getElementById('btn-continue-label');

      function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      function render() {
        elGrid.innerHTML = FEATURES_CONFIG.map(function (feat) {
          var isSelected = selectedFeatures.indexOf(feat.id) !== -1;
          var cardStyle = isSelected
            ? 'border-2 border-antique-ochre-gold bg-gold-tint'
            : 'border border-soft-sand-beige bg-pure-white hover:border-antique-ochre-gold';
          var componentId = isSelected ? 'card-interactive-selected' : 'card-interactive-2';
          var checkHtml = isSelected
            ? '<span class="w-6 h-6 rounded-full bg-antique-ochre-gold text-on-antique-ochre-gold inline-flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span></span>'
            : '<span class="w-6 h-6 rounded-full border border-soft-sand-beige bg-pure-white inline-flex items-center justify-center shrink-0"></span>';

          return (
            '<div role="button" tabindex="0" data-feature-id="' + feat.id + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '" ' +
            'data-component-id="' + componentId + '" data-component-type="card" data-component-variant="interactive" ' +
            'class="rounded-md p-gutter-md shadow-sm hover:-translate-y-0.5 transition-transform duration-state-change cursor-pointer flex flex-col gap-gutter-sm h-full ' + cardStyle + '">' +
              '<div class="flex items-center justify-between gap-gutter-sm">' +
                '<span class="w-9 h-9 rounded-full bg-warm-champagne-beige text-deep-espresso-brown inline-flex items-center justify-center shrink-0" aria-hidden="true">' +
                  '<span class="material-symbols-outlined text-title-md">' + feat.icon + '</span>' +
                '</span>' +
                checkHtml +
              '</div>' +
              '<h2 class="font-title text-title-sm text-dark-roast-charcoal" data-design-text-token="title-sm">' + escapeHtml(feat.name) + '</h2>' +
              '<p class="font-body text-body-sm text-warm-chestnut-brown text-pretty" data-design-text-token="body-sm">' + escapeHtml(feat.description) + '</p>' +
            '</div>'
          );
        }).join('');

        elCount.textContent = selectedFeatures.length + ' selected (Optional)';
        elContinueLabel.textContent = selectedFeatures.length === 0 ? 'Skip / Continue' : 'Continue';
      }

      elGrid.addEventListener('click', function (e) {
        var card = e.target.closest('[data-feature-id]');
        if (!card) return;
        var id = card.getAttribute('data-feature-id');
        var idx = selectedFeatures.indexOf(id);
        if (idx === -1) selectedFeatures.push(id);
        else selectedFeatures.splice(idx, 1);
        render();
      });

      elGrid.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          var card = e.target.closest('[data-feature-id]');
          if (card) {
            e.preventDefault();
            card.click();
          }
        }
      });

      render();
    })();
  </script>


</body></html>`;

export default function Features() {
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
      title="features"
      style={{ width: '100%', height: '100vh', border: 'none', overflow: 'hidden', display: 'block' }}
    />
  );
}
