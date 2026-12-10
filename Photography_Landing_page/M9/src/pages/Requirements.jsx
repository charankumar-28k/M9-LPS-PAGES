import React, { useEffect, useRef } from 'react';

const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Memories 9 — Requirement Summary</title>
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
          <h1 class="font-display text-display-lg-mobile md:text-display-lg text-dark-roast-charcoal text-balance mb-gutter-xs" data-design-text-token="display-lg">Review Your Memories 9 Requirements</h1>
          <p class="font-body text-body-md text-warm-chestnut-brown max-w-2xl mx-auto text-pretty" data-design-text-token="body-md">Please review your selections before submitting your enquiry.</p>
        </div>
      </div>
    </header>

    <!-- 7-Step Progress Indicator (Steps 1-6 completed, Step 7 active) -->
    <nav aria-label="Booking steps" class="bg-pure-white border-b border-soft-sand-beige sticky top-0 z-20">
      <div class="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md">
        <div class="flex md:hidden items-center justify-between gap-gutter-sm mb-gutter-sm">
          <span class="font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Step 7 of 7</span>
          <span class="font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Summary</span>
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
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border border-antique-ochre-gold">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Estimate</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border border-antique-ochre-gold">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Details</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border-2 border-antique-ochre-gold shadow-sm">
              <span class="tabular-nums">7</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Summary</span>
          </li>
        </ol>
      </div>
    </nav>

    <!-- Main Summary Content -->
    <main class="flex-1 max-w-5xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-lg">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <!-- Section 1: Event Details -->
        <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          <header class="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-soft-sand-beige">
            <h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">1. Event Details</h2>
            <a href="../memories-9-booking/Memories9Booking.html" class="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-pure-white border border-soft-sand-beige text-deep-espresso-brown font-label text-label-sm hover:border-antique-ochre-gold hover:bg-gold-tint transition-colors duration-state-change">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">edit</span>
              <span data-design-text-token="label-sm">Edit</span>
            </a>
          </header>
          <dl class="grid grid-cols-2 gap-gutter-sm">
            <div>
              <dt class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">Selected Event</dt>
              <dd class="font-body text-body-md text-dark-roast-charcoal" data-design-text-token="body-md">Wedding Memories</dd>
            </div>
            <div>
              <dt class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">Event Date</dt>
              <dd class="font-body text-body-md text-dark-roast-charcoal tabular-nums" data-design-text-token="body-md">2027-02-14</dd>
            </div>
            <div>
              <dt class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">Event Location</dt>
              <dd class="font-body text-body-md text-dark-roast-charcoal" data-design-text-token="body-md">Chennai, Tamil Nadu</dd>
            </div>
            <div>
              <dt class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">Event Venue</dt>
              <dd class="font-body text-body-md text-dark-roast-charcoal" data-design-text-token="body-md">Taj Coromandel</dd>
            </div>
          </dl>
        </article>

        <!-- Section 2: Photography & Videography -->
        <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          <header class="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-soft-sand-beige">
            <h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">2. Photography &amp; Videography</h2>
            <a href="../memories-9-services/Memories9Services.html" class="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-pure-white border border-soft-sand-beige text-deep-espresso-brown font-label text-label-sm hover:border-antique-ochre-gold hover:bg-gold-tint transition-colors duration-state-change">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">edit</span>
              <span data-design-text-token="label-sm">Edit</span>
            </a>
          </header>
          <div class="flex flex-wrap gap-gutter-xs">
            <span class="inline-flex items-center px-3 py-1 rounded-full bg-gold-tint border border-antique-ochre-gold/40 text-dark-roast-charcoal font-body text-body-sm" data-design-text-token="body-sm">Traditional Photography</span>
            <span class="inline-flex items-center px-3 py-1 rounded-full bg-gold-tint border border-antique-ochre-gold/40 text-dark-roast-charcoal font-body text-body-sm" data-design-text-token="body-sm">Candid Photography</span>
            <span class="inline-flex items-center px-3 py-1 rounded-full bg-gold-tint border border-antique-ochre-gold/40 text-dark-roast-charcoal font-body text-body-sm" data-design-text-token="body-sm">Cinematic Wedding Film</span>
          </div>
        </article>

        <!-- Section 3: Additional Features -->
        <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
          <header class="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-soft-sand-beige">
            <h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">3. Additional Features</h2>
            <a href="../memories-9-features/Memories9Features.html" class="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-pure-white border border-soft-sand-beige text-deep-espresso-brown font-label text-label-sm hover:border-antique-ochre-gold hover:bg-gold-tint transition-colors duration-state-change">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">edit</span>
              <span data-design-text-token="label-sm">Edit</span>
            </a>
          </header>
          <div class="flex flex-wrap gap-gutter-xs">
            <span class="inline-flex items-center px-3 py-1 rounded-full bg-warm-champagne-beige/60 border border-soft-sand-beige text-dark-roast-charcoal font-body text-body-sm" data-design-text-token="body-sm">Same-Day Photo Delivery</span>
            <span class="inline-flex items-center px-3 py-1 rounded-full bg-warm-champagne-beige/60 border border-soft-sand-beige text-dark-roast-charcoal font-body text-body-sm" data-design-text-token="body-sm">Premium Photo Album</span>
          </div>
        </article>

        <!-- Section 4 & 5: Package & Budget Preference -->
        <div class="flex flex-col gap-gutter-md">
          <article class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">4. Selected Package</h2>
              <p class="font-body text-body-md text-deep-espresso-brown mt-0.5" data-design-text-token="body-md">Luxury Package</p>
            </div>
            <a href="../memories-9-packages/Memories9Packages.html" class="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-pure-white border border-soft-sand-beige text-deep-espresso-brown font-label text-label-sm hover:border-antique-ochre-gold hover:bg-gold-tint transition-colors duration-state-change">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">edit</span>
              <span data-design-text-token="label-sm">Edit</span>
            </a>
          </article>

          <article class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">5. Budget Preference</h2>
              <p class="font-headline text-headline-sm text-deep-espresso-brown tabular-nums mt-0.5" data-design-text-token="headline-sm">₹1,00,000 – ₹2,00,000</p>
            </div>
            <a href="../memories-9-estimate/Memories9Estimate.html" class="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-pure-white border border-soft-sand-beige text-deep-espresso-brown font-label text-label-sm hover:border-antique-ochre-gold hover:bg-gold-tint transition-colors duration-state-change">
              <span class="material-symbols-outlined text-body-sm" aria-hidden="true">edit</span>
              <span data-design-text-token="label-sm">Edit</span>
            </a>
          </article>
        </div>
      </div>

      <!-- Section 6: Customer Information -->
      <article class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
        <header class="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-soft-sand-beige">
          <h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">6. Customer Information</h2>
          <a href="../memories-9-details/Memories9Details.html" class="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-pure-white border border-soft-sand-beige text-deep-espresso-brown font-label text-label-sm hover:border-antique-ochre-gold hover:bg-gold-tint transition-colors duration-state-change">
            <span class="material-symbols-outlined text-body-sm" aria-hidden="true">edit</span>
            <span data-design-text-token="label-sm">Edit</span>
          </a>
        </header>
        <dl class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <div>
            <dt class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">Full Name</dt>
            <dd class="font-body text-body-md text-dark-roast-charcoal" data-design-text-token="body-md">Ananya Krishnan</dd>
          </div>
          <div>
            <dt class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">Mobile Number</dt>
            <dd class="font-body text-body-md text-dark-roast-charcoal tabular-nums" data-design-text-token="body-md">9876543210</dd>
          </div>
          <div>
            <dt class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">Email Address</dt>
            <dd class="font-body text-body-md text-dark-roast-charcoal break-all" data-design-text-token="body-md">ananya@example.com</dd>
          </div>
          <div class="sm:col-span-3">
            <dt class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">Additional Notes</dt>
            <dd class="font-body text-body-md text-dark-roast-charcoal" data-design-text-token="body-md">Morning muhurtham ceremony followed by evening reception.</dd>
          </div>
        </dl>
      </article>

      <!-- Confirmation & Submit Block -->
      <div class="bg-warm-champagne-beige/55 border border-soft-sand-beige rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
        <label class="flex items-start gap-gutter-sm cursor-pointer">
          <input id="confirm-checkbox" type="checkbox" class="mt-0.5 w-5 h-5 rounded border-soft-sand-beige text-antique-ochre-gold focus:ring-antique-ochre-gold">
          <span class="font-body text-body-md text-dark-roast-charcoal" data-design-text-token="body-md">I confirm that the information provided above is correct.</span>
        </label>

        <div id="validation-banner" role="alert" class="hidden p-gutter-md rounded bg-error-tint border border-error/30 text-error flex items-center gap-gutter-sm">
          <span class="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">error</span>
          <span class="font-body text-body-md" data-design-text-token="body-md">Please confirm that the information provided above is correct before submitting.</span>
        </div>

        <button id="btn-submit-requirements" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" type="button" class="w-full py-3.5 px-gutter-xl rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-label text-label-lg tracking-wide shadow-sm hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold focus-visible:ring-offset-2 transition-colors duration-state-change">
          <span data-design-text-token="label-lg">SUBMIT MY REQUIREMENTS</span>
        </button>
      </div>

      <!-- Back Navigation -->
      <div class="pt-gutter-sm flex items-center justify-start">
        <a href="../memories-9-details/Memories9Details.html" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-pure-white text-deep-espresso-brown border border-soft-sand-beige font-label text-label-lg hover:border-antique-ochre-gold hover:bg-gold-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold transition-colors duration-state-change ease-state-change">
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
          <span data-design-text-token="label-lg">Back</span>
        </a>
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
      var checkbox = document.getElementById('confirm-checkbox');
      var banner = document.getElementById('validation-banner');
      var submitBtn = document.getElementById('btn-submit-requirements');

      checkbox.addEventListener('change', function () {
        if (checkbox.checked) banner.classList.add('hidden');
      });

      submitBtn.addEventListener('click', function () {
        if (!checkbox.checked) {
          banner.classList.remove('hidden');
          return;
        }
        window.location.href = '../memories-9-success/Memories9Success.html';
      });
    })();
  </script>


</body></html>`;

export default function Requirements() {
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
      title="requirements"
      style={{ width: '100%', height: '100vh', border: 'none', overflow: 'hidden', display: 'block' }}
    />
  );
}
