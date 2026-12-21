import React, { useEffect, useRef } from 'react';

const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Memories 9 — Estimate &amp; Budget Selection</title>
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
          <h1 class="font-display text-display-lg-mobile md:text-display-lg text-dark-roast-charcoal text-balance mb-gutter-xs" data-design-text-token="display-lg">Plan Your Photography Budget</h1>
          <p class="font-body text-body-md text-warm-chestnut-brown max-w-2xl mx-auto text-pretty" data-design-text-token="body-md">Select your preferred investment range for your special occasion.</p>
        </div>
      </div>
    </header>

    <!-- 7-Step Progress Indicator (Steps 1-4 completed, Step 5 active) -->
    <nav aria-label="Booking steps" class="bg-pure-white border-b border-soft-sand-beige sticky top-0 z-20">
      <div class="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md">
        <div class="flex md:hidden items-center justify-between gap-gutter-sm mb-gutter-sm">
          <span class="font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Step 5 of 7</span>
          <span class="font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Estimate</span>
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
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border border-antique-ochre-gold">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Package</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border-2 border-antique-ochre-gold shadow-sm">
              <span class="tabular-nums">5</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Estimate</span>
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

    <!-- Main Estimate Content -->
    <main class="flex-1 max-w-5xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg md:py-gutter-xl">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <!-- Budget Range Selection -->
        <section class="lg:col-span-7 flex flex-col gap-gutter-md" aria-labelledby="budget-heading">
          <h2 id="budget-heading" class="font-headline text-headline-md text-dark-roast-charcoal" data-design-text-token="headline-md">Preferred Investment Range</h2>
          <div id="budgets-grid" class="grid grid-cols-1 gap-gutter-md"></div>

          <!-- Relationship Manager Quotation Notice -->
          <div class="p-gutter-md rounded-md bg-warm-champagne-beige/65 border border-soft-sand-beige flex items-start gap-gutter-sm">
            <span class="material-symbols-outlined text-deep-espresso-brown shrink-0 mt-0.5" aria-hidden="true">info</span>
            <p class="font-body text-body-md text-deep-espresso-brown" data-design-text-token="body-md">
              Your final quotation will be prepared by our Relationship Manager after understanding your complete requirements.
            </p>
          </div>
        </section>

        <!-- Compact Selected Requirements Summary -->
        <aside class="lg:col-span-5 bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm" aria-labelledby="summary-card-heading">
          <h2 id="summary-card-heading" class="font-headline text-headline-md text-dark-roast-charcoal pb-gutter-sm mb-gutter-md border-b border-soft-sand-beige" data-design-text-token="headline-md">Selected Requirements</h2>
          <dl class="flex flex-col gap-gutter-md">
            <div>
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Selected Event</dt>
              <dd class="font-body text-body-md text-dark-roast-charcoal mt-0.5" data-design-text-token="body-md">Wedding Memories</dd>
            </div>
            <div>
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Photography Services</dt>
              <dd class="font-body text-body-sm text-dark-roast-charcoal mt-0.5" data-design-text-token="body-sm">Traditional Photography, Candid Photography, Cinematic Wedding Film</dd>
            </div>
            <div>
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Additional Features</dt>
              <dd class="font-body text-body-sm text-dark-roast-charcoal mt-0.5" data-design-text-token="body-sm">Same-Day Photo Delivery, Premium Photo Album</dd>
            </div>
            <div>
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Selected Package</dt>
              <dd class="font-body text-body-md text-dark-roast-charcoal mt-0.5" data-design-text-token="body-md">Luxury Package</dd>
            </div>
            <div class="pt-gutter-sm border-t border-soft-sand-beige">
              <dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Preferred Budget</dt>
              <dd id="summary-budget-value" class="font-headline text-headline-sm text-deep-espresso-brown tabular-nums mt-0.5" data-design-text-token="headline-sm">₹1,00,000 – ₹2,00,000</dd>
            </div>
          </dl>
        </aside>
      </div>

      <!-- Navigation Footer -->
      <div class="mt-gutter-xl pt-gutter-lg border-t border-soft-sand-beige flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
        <a href="../memories-9-packages/Memories9Packages.html" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-pure-white text-deep-espresso-brown border border-soft-sand-beige font-label text-label-lg hover:border-antique-ochre-gold hover:bg-gold-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold transition-colors duration-state-change ease-state-change">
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

      var BUDGETS_CONFIG = [
        { id: '25k-50k', label: '₹25,000 – ₹50,000', tier: 'Essential Investment' },
        { id: '50k-100k', label: '₹50,000 – ₹1,00,000', tier: 'Balanced Investment' },
        { id: '100k-200k', label: '₹1,00,000 – ₹2,00,000', tier: 'Signature Investment' },
        { id: '200k-300k', label: '₹2,00,000 – ₹3,00,000', tier: 'Bespoke Investment' }
      ];

      var selectedBudget = '100k-200k';

      var elGrid = document.getElementById('budgets-grid');
      var elSummaryBudget = document.getElementById('summary-budget-value');
      var elContinue = document.getElementById('btn-continue');

      function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      function render() {
        elGrid.innerHTML = BUDGETS_CONFIG.map(function (b) {
          var isSelected = selectedBudget === b.id;
          var cardStyle = isSelected
            ? 'border-2 border-antique-ochre-gold bg-gold-tint'
            : 'border border-soft-sand-beige bg-pure-white hover:border-antique-ochre-gold';
          var componentId = isSelected ? 'card-interactive-selected' : 'card-interactive-2';
          var radioDot = isSelected
            ? '<span class="w-6 h-6 rounded-full bg-antique-ochre-gold text-on-antique-ochre-gold inline-flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span></span>'
            : '<span class="w-6 h-6 rounded-full border border-soft-sand-beige bg-pure-white inline-flex items-center justify-center shrink-0"></span>';

          return (
            '<div role="button" tabindex="0" data-budget-id="' + b.id + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '" ' +
            'data-component-id="' + componentId + '" data-component-type="card" data-component-variant="interactive" ' +
            'class="rounded-lg p-gutter-lg shadow-sm hover:-translate-y-0.5 transition-transform duration-state-change cursor-pointer flex items-center justify-between gap-gutter-md ' + cardStyle + '">' +
              '<div class="flex items-center gap-gutter-md">' +
                '<span class="w-10 h-10 rounded-full bg-warm-champagne-beige text-deep-espresso-brown inline-flex items-center justify-center shrink-0" aria-hidden="true">' +
                  '<span class="material-symbols-outlined text-title-md">account_balance_wallet</span>' +
                '</span>' +
                '<div>' +
                  '<p class="font-headline text-headline-sm text-dark-roast-charcoal tabular-nums" data-design-text-token="headline-sm">' + escapeHtml(b.label) + '</p>' +
                  '<p class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">' + escapeHtml(b.tier) + '</p>' +
                '</div>' +
              '</div>' +
              radioDot +
            '</div>'
          );
        }).join('');

        var currentObj = BUDGETS_CONFIG.find(function (b) { return b.id === selectedBudget; });
        elSummaryBudget.textContent = currentObj ? currentObj.label : 'Select a budget range';
        elContinue.disabled = !selectedBudget;
      }

      elGrid.addEventListener('click', function (e) {
        var card = e.target.closest('[data-budget-id]');
        if (!card) return;
        selectedBudget = card.getAttribute('data-budget-id');
        render();
      });

      elGrid.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          var card = e.target.closest('[data-budget-id]');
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

export default function Estimation() {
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
      title="estimation"
      style={{ width: '100%', height: '100vh', border: 'none', overflow: 'hidden', display: 'block' }}
    />
  );
}
