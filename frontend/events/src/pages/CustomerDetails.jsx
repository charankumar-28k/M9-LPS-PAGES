import React, { useEffect, useRef } from 'react';

const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Memories 9 — Customer Details</title>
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
          <h1 class="font-display text-display-lg-mobile md:text-display-lg text-dark-roast-charcoal text-balance mb-gutter-xs" data-design-text-token="display-lg">Tell Us About Yourself</h1>
          <p class="font-body text-body-md text-warm-chestnut-brown max-w-2xl mx-auto text-pretty" data-design-text-token="body-md">Share your details so our team can understand your requirements.</p>
        </div>
      </div>
    </header>

    <!-- 7-Step Progress Indicator (Steps 1-5 completed, Step 6 active) -->
    <nav aria-label="Booking steps" class="bg-pure-white border-b border-soft-sand-beige sticky top-0 z-20">
      <div class="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md">
        <div class="flex md:hidden items-center justify-between gap-gutter-sm mb-gutter-sm">
          <span class="font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Step 6 of 7</span>
          <span class="font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Details</span>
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
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-antique-ochre-gold text-on-antique-ochre-gold border-2 border-antique-ochre-gold shadow-sm">
              <span class="tabular-nums">6</span>
            </span>
            <span class="hidden md:inline font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Details</span>
          </li>
          <li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">
            <span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 bg-pure-white text-warm-chestnut-brown border border-soft-sand-beige"><span class="tabular-nums">7</span></span>
            <span class="hidden md:inline font-label text-label-sm text-warm-chestnut-brown" data-design-text-token="label-sm">Summary</span>
          </li>
        </ol>
      </div>
    </nav>

    <!-- Main Customer Details Form -->
    <main class="flex-1 max-w-5xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg md:py-gutter-xl">
      <form id="customer-form" novalidate class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg md:p-gutter-xl shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md mb-gutter-lg border-b border-soft-sand-beige">
          <h2 class="font-headline text-headline-md text-dark-roast-charcoal" data-design-text-token="headline-md">Contact &amp; Event Information</h2>
          <span class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm"><span class="text-error">*</span> Indicates required field</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          <!-- Full Name -->
          <div class="flex flex-col gap-1.5">
            <label for="cust-fullName" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">
              Full Name <span class="text-error">*</span>
            </label>
            <input id="cust-fullName" name="fullName" type="text" required placeholder="e.g. Ananya Krishnan" class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/55 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none transition-colors duration-state-change">
            <span id="err-fullName" role="alert" class="hidden font-body text-body-sm text-error" data-design-text-token="body-sm"></span>
          </div>

          <!-- Mobile Number -->
          <div class="flex flex-col gap-1.5">
            <label for="cust-mobile" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">
              Mobile Number <span class="text-error">*</span>
            </label>
            <input id="cust-mobile" name="mobile" type="tel" inputmode="numeric" maxlength="14" required placeholder="e.g. 9876543210" class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/55 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none transition-colors duration-state-change">
            <span id="err-mobile" role="alert" class="hidden font-body text-body-sm text-error" data-design-text-token="body-sm"></span>
          </div>

          <!-- Email Address -->
          <div class="flex flex-col gap-1.5">
            <label for="cust-email" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">
              Email Address <span class="text-error">*</span>
            </label>
            <input id="cust-email" name="email" type="email" inputmode="email" required placeholder="e.g. ananya@example.com" class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/55 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none transition-colors duration-state-change">
            <span id="err-email" role="alert" class="hidden font-body text-body-sm text-error" data-design-text-token="body-sm"></span>
          </div>

          <!-- Event Date -->
          <div class="flex flex-col gap-1.5">
            <label for="cust-eventDate" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">
              Event Date <span class="text-error">*</span>
            </label>
            <input id="cust-eventDate" name="eventDate" type="date" required class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none transition-colors duration-state-change">
            <span id="err-eventDate" role="alert" class="hidden font-body text-body-sm text-error" data-design-text-token="body-sm"></span>
          </div>

          <!-- Event Location -->
          <div class="flex flex-col gap-1.5">
            <label for="cust-eventLocation" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">
              Event Location <span class="text-error">*</span>
            </label>
            <input id="cust-eventLocation" name="eventLocation" type="text" required placeholder="e.g. Chennai, Tamil Nadu" class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/55 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none transition-colors duration-state-change">
            <span id="err-eventLocation" role="alert" class="hidden font-body text-body-sm text-error" data-design-text-token="body-sm"></span>
          </div>

          <!-- Event Venue -->
          <div class="flex flex-col gap-1.5">
            <label for="cust-venue" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">
              Event Venue <span class="text-error">*</span>
            </label>
            <input id="cust-venue" name="venue" type="text" required placeholder="e.g. Taj Coromandel / Residence" class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/55 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none transition-colors duration-state-change">
            <span id="err-venue" role="alert" class="hidden font-body text-body-sm text-error" data-design-text-token="body-sm"></span>
          </div>

          <!-- Preferred Contact Time -->
          <div class="flex flex-col gap-1.5">
            <label for="cust-preferredContactTime" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">
              Preferred Contact Time <span class="font-normal text-body-sm text-warm-chestnut-brown">(Optional)</span>
            </label>
            <select id="cust-preferredContactTime" name="preferredContactTime" class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none">
              <option value>Anytime during business hours</option>
              <option value="Morning (9 AM – 12 PM)">Morning (9 AM – 12 PM)</option>
              <option value="Afternoon (12 PM – 4 PM)">Afternoon (12 PM – 4 PM)</option>
              <option value="Evening (4 PM – 8 PM)">Evening (4 PM – 8 PM)</option>
            </select>
          </div>

          <!-- Special Instructions -->
          <div class="flex flex-col gap-1.5">
            <label for="cust-specialInstructions" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">
              Special Instructions <span class="font-normal text-body-sm text-warm-chestnut-brown">(Optional)</span>
            </label>
            <input id="cust-specialInstructions" name="specialInstructions" type="text" placeholder="e.g. Gate entry details or ceremony timings" class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/55 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none transition-colors duration-state-change">
          </div>

          <!-- Additional Notes -->
          <div class="md:col-span-2 flex flex-col gap-1.5">
            <label for="cust-additionalNotes" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">
              Additional Notes <span class="font-normal text-body-sm text-warm-chestnut-brown">(Optional)</span>
            </label>
            <textarea id="cust-additionalNotes" name="additionalNotes" rows="3" placeholder="Tell us about your ceremony schedule, multi-day events, or anything else..." class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/55 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none transition-colors duration-state-change"></textarea>
          </div>
        </div>
      </form>

      <!-- Validation Status Banner -->
      <div id="validation-banner" role="alert" class="hidden mt-gutter-lg p-gutter-md rounded bg-error-tint border border-error/30 text-error flex items-center gap-gutter-sm">
        <span class="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">error</span>
        <span id="validation-message" class="font-body text-body-md" data-design-text-token="body-md"></span>
      </div>

      <!-- Navigation Footer -->
      <div class="mt-gutter-xl pt-gutter-lg border-t border-soft-sand-beige flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
        <a href="../memories-9-estimate/Memories9Estimate.html" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-pure-white text-deep-espresso-brown border border-soft-sand-beige font-label text-label-lg hover:border-antique-ochre-gold hover:bg-gold-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold transition-colors duration-state-change ease-state-change">
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
          <span data-design-text-token="label-lg">Back</span>
        </a>

        <button id="btn-continue" data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-label text-label-lg shadow-sm hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change sm:ml-auto">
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

      var dateInput = document.getElementById('cust-eventDate');
      var now = new Date();
      var todayIso = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
      dateInput.setAttribute('min', todayIso);

      var btnContinue = document.getElementById('btn-continue');
      var banner = document.getElementById('validation-banner');
      var bannerMsg = document.getElementById('validation-message');

      function setFieldError(name, msg) {
        var input = document.querySelector('[name="' + name + '"]');
        var errEl = document.getElementById('err-' + name);
        if (!input || !errEl) return;
        if (msg) {
          errEl.textContent = msg;
          errEl.classList.remove('hidden');
          input.classList.remove('border-soft-sand-beige');
          input.classList.add('border-error');
        } else {
          errEl.textContent = '';
          errEl.classList.add('hidden');
          input.classList.remove('border-error');
          input.classList.add('border-soft-sand-beige');
        }
      }

      btnContinue.addEventListener('click', function () {
        var fullName = document.getElementById('cust-fullName').value.trim();
        var mobile = document.getElementById('cust-mobile').value.replace(/[\\s\\-+]/g, '').replace(/^91/, '');
        var email = document.getElementById('cust-email').value.trim();
        var eventDate = dateInput.value;
        var eventLocation = document.getElementById('cust-eventLocation').value.trim();
        var venue = document.getElementById('cust-venue').value.trim();

        var hasError = false;
        if (fullName.length < 2) { setFieldError('fullName', 'Please enter your full name (at least 2 characters).'); hasError = true; } else { setFieldError('fullName', ''); }
        if (!/^[6-9]\\d{9}$/.test(mobile)) { setFieldError('mobile', 'Please enter a valid 10-digit Indian mobile number.'); hasError = true; } else { setFieldError('mobile', ''); }
        if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) { setFieldError('email', 'Please enter a valid email address.'); hasError = true; } else { setFieldError('email', ''); }
        if (!eventDate) { setFieldError('eventDate', 'Please select your event date.'); hasError = true; }
        else if (eventDate < todayIso) { setFieldError('eventDate', 'Event date cannot be in the past.'); hasError = true; }
        else { setFieldError('eventDate', ''); }
        if (eventLocation.length < 2) { setFieldError('eventLocation', 'Please enter your event city or location.'); hasError = true; } else { setFieldError('eventLocation', ''); }
        if (venue.length < 2) { setFieldError('venue', 'Please enter your event venue.'); hasError = true; } else { setFieldError('venue', ''); }

        if (hasError) {
          bannerMsg.textContent = 'Please fix the highlighted customer details before reviewing your summary.';
          banner.classList.remove('hidden');
        } else {
          banner.classList.add('hidden');
        }
      });
    })();
  </script>


</body></html>`;

export default function CustomerDetails() {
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
      title="customer details"
      style={{ width: '100%', height: '100vh', border: 'none', overflow: 'hidden', display: 'block' }}
    />
  );
}
