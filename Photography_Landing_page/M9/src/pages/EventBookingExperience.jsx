import React, { useEffect, useRef } from 'react';

const html = `<!DOCTYPE html><html lang="en"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Memories 9 — Event Photography Booking Experience</title>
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
    @keyframes fadeSlideIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .step-enter {
      animation: fadeSlideIn 250ms cubic-bezier(0.2, 0, 0, 1) forwards;
    }
    @media (prefers-reduced-motion: reduce) {
      .step-enter { animation: none; }
    }
  </style>
</head>
<body class="bg-soft-cream-ivory text-dark-roast-charcoal font-body antialiased selection:bg-warm-champagne-beige selection:text-deep-espresso-brown">
  <div id="app" class="min-h-[1024px] flex flex-col" data-stitch-vh="min-h-[1024px]===min-h-screen">
    <!-- Top Brand & Hero Header -->
    <header id="page-header" class="bg-warm-champagne-beige border-b border-soft-sand-beige">
      <div class="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg pt-gutter-lg pb-gutter-xl text-center">
        <div class="inline-flex items-center justify-center gap-gutter-sm mb-1">
          <span class="w-8 h-8 rounded-full bg-pure-white border border-soft-sand-beige inline-flex items-center justify-center text-antique-ochre-gold shadow-sm" aria-hidden="true">
            <span class="material-symbols-outlined text-title-md">photo_camera</span>
          </span>
          <span class="font-brand text-brand-script-mobile sm:text-brand-script text-deep-espresso-brown leading-none" data-design-text-token="brand-script">Memories 9</span>
        </div>
        <p class="font-label text-label-sm tracking-widest uppercase text-warm-chestnut-brown mb-gutter-md" data-design-text-token="label-sm">Capture. Create. Cherish.</p>
        <div id="hero-copy">
          <h1 id="step-heading" class="font-display text-display-lg-mobile md:text-display-lg text-dark-roast-charcoal text-balance mb-gutter-xs" data-design-text-token="display-lg">Let&#39;s Create Your Memories</h1>
          <p id="step-subtitle" class="font-body text-body-md text-warm-chestnut-brown max-w-2xl mx-auto text-pretty" data-design-text-token="body-md">Tell us about your special occasion and photography requirements.</p>
        </div>
      </div>
    </header>

    <!-- 7-Step Progress Indicator -->
    <nav id="progress-nav" aria-label="Booking steps" class="bg-pure-white border-b border-soft-sand-beige sticky top-0 z-20">
      <div class="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md">
        <!-- Mobile Compact Step Header -->
        <div id="mobile-step-summary" class="flex md:hidden items-center justify-between gap-gutter-sm mb-gutter-sm">
          <span id="mobile-step-counter" class="font-label text-label-sm text-deep-espresso-brown" data-design-text-token="label-sm">Step 1 of 7</span>
          <span id="mobile-step-title" class="font-label text-label-sm text-dark-roast-charcoal" data-design-text-token="label-sm">Event</span>
        </div>
        <!-- Step Track -->
        <ol id="progress-steps" class="grid grid-cols-7 gap-1 sm:gap-gutter-sm items-center"></ol>
      </div>
    </nav>

    <!-- Main Questionnaire Stage -->
    <main id="main-stage" class="flex-1 max-w-5xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg md:py-gutter-xl">
      <div id="step-content" class="step-enter"></div>

      <!-- Validation Banner -->
      <div id="validation-banner" role="alert" class="hidden mt-gutter-lg p-gutter-md rounded bg-error-tint border border-error/30 text-error flex items-center gap-gutter-sm">
        <span class="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">error</span>
        <span id="validation-message" class="font-body text-body-md" data-design-text-token="body-md"></span>
      </div>

      <!-- Navigation Footer -->
      <div id="step-nav-footer" class="mt-gutter-xl pt-gutter-lg border-t border-soft-sand-beige flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
        <button id="btn-back" data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" type="button" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-pure-white text-deep-espresso-brown border border-soft-sand-beige font-label text-label-lg hover:border-antique-ochre-gold hover:bg-gold-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold transition-colors duration-state-change ease-state-change">
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
          <span data-design-text-token="label-lg">Back</span>
        </button>

        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm sm:ml-auto">
          <button id="btn-continue" data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" class="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-label text-label-lg shadow-sm hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change disabled:bg-soft-sand-beige disabled:text-deep-espresso-brown disabled:shadow-none disabled:cursor-not-allowed">
            <span id="btn-continue-label" data-design-text-token="label-lg">Continue</span>
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
          </button>
        </div>
      </div>
    </main>

    <!-- Subtle Footer -->
    <footer class="border-t border-soft-sand-beige bg-pure-white/60 py-gutter-md px-gutter-md text-center">
      <p class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">
        Memories 9 Photography Studio · Capture. Create. Cherish.
      </p>
    </footer>
  </div>

  <script data-stitch-original-script="c88f94c3d5ad2e02===../../images/event_wedding.jpg|||38e7de1ee689f1c7===../../images/event_puberty.jpg|||c249242997a35602===../../images/event_maternity.jpg|||0839d0a2e64e7a36===../../images/event_newborn.jpg|||b45697695fa93c5f===../../images/event_family.jpg|||92d7948d60e75630===../../images/event_celebration.jpg|||9c5dc0693318b9b6===../../images/event_academic.jpg|||840f3489bd93167b===../../images/event_corporate.jpg|||f2006cee537979c0===../../images/event_festival.jpg">
    (function () {
      'use strict';

      /* =========================================================
         CONFIGURABLE DATA STRUCTURES (Extensible for Future CMS/Supabase)
         ========================================================= */
      var STEPS_META = [
        { id: 1, key: 'event', label: 'Event', heading: "Let's Create Your Memories", subtitle: 'Tell us about your special occasion and photography requirements.' },
        { id: 2, key: 'services', label: 'Services', heading: 'What Services Are You Looking For?', subtitle: 'Choose the photography and videography services you need for your special occasion.' },
        { id: 3, key: 'features', label: 'Features', heading: 'Enhance Your Special Event', subtitle: 'Add special features to make your memories even more memorable.' },
        { id: 4, key: 'package', label: 'Package', heading: 'Choose Your Deliverables', subtitle: 'Select the experience that best matches your expectations.' },
        { id: 5, key: 'estimate', label: 'Estimate', heading: 'Plan Your Photography Budget', subtitle: 'Select your preferred investment range for your special occasion.' },
        { id: 6, key: 'details', label: 'Details', heading: 'Tell Us About Yourself', subtitle: 'Share your details so our team can understand your requirements.' },
        { id: 7, key: 'summary', label: 'Summary', heading: 'Review Your Memories 9 Requirements', subtitle: 'Please review your selections before submitting your enquiry.' }
      ];

      var EVENTS_CONFIG = [
        { id: 'wedding', name: 'Wedding Memories', description: 'Sacred rituals, joyful ceremonies, and timeless wedding celebrations.', image: '/wedding memories.png', alt: 'Indian wedding couple seated under a floral mandap during golden hour' },
        { id: 'puberty', name: 'Puberty Memories', description: 'Traditional coming-of-age ceremonies captured with grace and respect.', image: '/puberty.png', alt: 'Traditional South Indian coming-of-age ceremony with brass lamps and marigolds' },
        { id: 'maternity', name: 'Maternity Memories', description: 'Gentle portraits celebrating motherhood and the anticipation of new life.', image: '/maternity.png', alt: 'Expectant Indian mother in a cream silk saree in a sunlit garden' },
        { id: 'newborn', name: 'Newborn Memories', description: 'Tender early-days keepsakes of your little one in calm comfort.', image: '/newborn.png', alt: 'Peaceful sleeping newborn wrapped in a soft cream blanket' },
        { id: 'family', name: 'Family Memories', description: 'Warm multi-generational portraits and candid moments together.', image: '/family.png', alt: 'Multi-generational Indian family smiling together in warm indoor light' },
        { id: 'celebration', name: 'Celebration Memories', description: 'Birthdays, anniversaries, and milestones filled with warmth and laughter.', image: '/coming soon.png', alt: 'Elegant celebration table with fairy lights, florals, and tiered cake' },
        { id: 'academic', name: 'Academic Memories', description: 'Graduations, convocations, and proud educational milestones.', image: '/academic.png', alt: 'Indian university graduate smiling outdoors in academic gown' },
        { id: 'corporate', name: 'Corporate Memories', description: 'Conferences, leadership summits, and milestone company events.', image: '/corperate.png', alt: 'Corporate leadership conference stage in warm auditorium lighting' },
        { id: 'festival', name: 'Festival Memories', description: 'Vibrant cultural gatherings, pujas, and festive family traditions.', image: '/festival.png', alt: 'Festive courtyard glowing with brass diyas, marigolds, and rangoli' }
      ];

      var SERVICES_CONFIG = [
        { id: 'traditional-photo', name: 'Traditional Photography', icon: 'photo_camera', description: 'Classic, posed coverage of every ceremony, ritual, and family group.' },
        { id: 'traditional-video', name: 'Traditional Videography', icon: 'videocam', description: 'Complete chronological video recording of your event from start to finish.' },
        { id: 'candid-photo', name: 'Candid Photography', icon: 'auto_awesome', description: 'Unscripted, emotional storytelling capturing genuine expressions and details.' },
        { id: 'candid-video', name: 'Candid Videography', icon: 'movie_filter', description: 'Artistic documentary-style video focused on natural moments and atmosphere.' },
        { id: 'cinematic-film', name: 'Cinematic Wedding Film', icon: 'theaters', description: 'Richly colour-graded, narrative-driven film crafted like a timeless short feature.' },
        { id: 'led-board', name: 'LED Board Services', icon: 'tv', description: 'High-clarity venue LED display screens for live ceremony viewing and reels.' },
        { id: 'drone-shots', name: 'Drone / Helicopter Shots', icon: 'flight', description: 'Sweeping aerial perspectives of your venue, processions, and outdoor gatherings.' },
        { id: 'pre-wedding', name: 'Pre-Wedding Photography', icon: 'favorite', description: 'Styled romantic couple session at scenic locations ahead of the main day.' },
        { id: 'live-streaming', name: 'Live Event Streaming', icon: 'cast', description: 'Private, reliable multi-camera broadcast for loved ones joining remotely.' },
        { id: 'album-design', name: 'Album Design & Printing', icon: 'menu_book', description: 'Bespoke layflat heirloom albums curated and printed on archival paper.' },
        { id: 'photo-frames', name: 'Photo Frame Collections', icon: 'filter_frames', description: 'Museum-grade framed prints ready to display in your home.' },
        { id: 'highlight-videos', name: 'Event Highlight Videos', icon: 'play_circle', description: 'Crisp, shareable highlight reels set to curated music.' },
        { id: 'couple-portrait', name: 'Couple Portrait Photography', icon: 'portrait', description: 'Editorial portrait sessions celebrating connection, attire, and light.' },
        { id: 'instant-prints', name: 'Instant Photography / On-Spot Prints', icon: 'print', description: 'Immediate on-venue photo prints for guests to take home as keepsakes.' },
        { id: 'maternity-portrait', name: 'Maternity Photography', icon: 'pregnant_woman', description: 'Soft, flattering portrait sessions tailored for expectant mothers.' },
        { id: 'newborn-portrait', name: 'Newborn Photography', icon: 'child_care', description: 'Gentle, unhurried studio or home sessions designed around baby comfort.' },
        { id: 'family-portrait', name: 'Family Portrait Photography', icon: 'groups', description: 'Guided multi-generational portraits balancing classic posing and warmth.' },
        { id: 'corporate-photo', name: 'Event Photography', icon: 'business_center', description: 'Polished coverage of keynotes, panels, networking, and brand moments.' },
        { id: 'corporate-video', name: 'Event Videography', icon: 'video_camera_front', description: 'Crisp multi-angle audio and video capture for talks and summits.' }
      ];

      var EVENT_RECOMMENDED_SERVICES = {
        wedding: ['traditional-photo', 'traditional-video', 'candid-photo', 'candid-video', 'cinematic-film', 'drone-shots', 'led-board'],
        puberty: ['traditional-photo', 'traditional-video', 'candid-photo', 'album-design', 'highlight-videos', 'led-board'],
        maternity: ['maternity-portrait', 'couple-portrait', 'candid-photo', 'photo-frames', 'album-design'],
        newborn: ['newborn-portrait', 'traditional-photo', 'album-design', 'photo-frames'],
        family: ['family-portrait', 'candid-photo', 'traditional-photo', 'album-design', 'photo-frames'],
        celebration: ['candid-photo', 'traditional-photo', 'highlight-videos', 'instant-prints', 'led-board'],
        academic: ['traditional-photo', 'candid-photo', 'photo-frames', 'highlight-videos'],
        corporate: ['corporate-photo', 'corporate-video', 'live-streaming', 'led-board', 'highlight-videos'],
        festival: ['traditional-photo', 'candid-photo', 'traditional-video', 'drone-shots', 'highlight-videos']
      };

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

      var BUDGETS_CONFIG = [
        { id: '25k-50k', label: '₹25,000 – ₹50,000', tier: 'Essential Investment' },
        { id: '50k-100k', label: '₹50,000 – ₹1,00,000', tier: 'Balanced Investment' },
        { id: '100k-200k', label: '₹1,00,000 – ₹2,00,000', tier: 'Signature Investment' },
        { id: '200k-300k', label: '₹2,00,000 – ₹3,00,000', tier: 'Bespoke Investment' }
      ];

      /* =========================================================
         CENTRAL QUESTIONNAIRE STATE
         ========================================================= */
      function createInitialFormData() {
        return {
          event: null,
          services: [],
          additionalFeatures: [],
          specialRequirements: '',
          package: null,
          budget: null,
          customer: {
            fullName: '',
            mobile: '',
            email: '',
            eventDate: '',
            eventLocation: '',
            venue: '',
            additionalNotes: '',
            preferredContactTime: '',
            specialInstructions: ''
          },
          confirmed: false
        };
      }

      var currentStep = 1; // 1..7, or 8 for SubmissionSuccess
      var formData = createInitialFormData();
      var fieldErrors = {};
      var enquiryRefNumber = '';

      /* =========================================================
         DOM REFERENCES
         ========================================================= */
      var elPageHeader = document.getElementById('page-header');
      var elProgressNav = document.getElementById('progress-nav');
      var elProgressSteps = document.getElementById('progress-steps');
      var elMobileCounter = document.getElementById('mobile-step-counter');
      var elMobileTitle = document.getElementById('mobile-step-title');
      var elStepHeading = document.getElementById('step-heading');
      var elStepSubtitle = document.getElementById('step-subtitle');
      var elStepContent = document.getElementById('step-content');
      var elValidationBanner = document.getElementById('validation-banner');
      var elValidationMessage = document.getElementById('validation-message');
      var elNavFooter = document.getElementById('step-nav-footer');
      var elBtnBack = document.getElementById('btn-back');
      var elBtnContinue = document.getElementById('btn-continue');
      var elBtnContinueLabel = document.getElementById('btn-continue-label');

      /* =========================================================
         HELPERS
         ========================================================= */
      function escapeHtml(str) {
        if (!str) return '';
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      }

      function getEventById(id) {
        return EVENTS_CONFIG.find(function (e) { return e.id === id; }) || null;
      }

      function getServiceById(id) {
        return SERVICES_CONFIG.find(function (s) { return s.id === id; }) || null;
      }

      function getFeatureById(id) {
        return FEATURES_CONFIG.find(function (f) { return f.id === id; }) || null;
      }

      function getPackageById(id) {
        return PACKAGES_CONFIG.find(function (p) { return p.id === id; }) || null;
      }

      function getBudgetById(id) {
        return BUDGETS_CONFIG.find(function (b) { return b.id === id; }) || null;
      }

      function getTodayIso() {
        var now = new Date();
        var yyyy = now.getFullYear();
        var mm = String(now.getMonth() + 1).padStart(2, '0');
        var dd = String(now.getDate()).padStart(2, '0');
        return yyyy + '-' + mm + '-' + dd;
      }

      function showValidation(msg) {
        if (!msg) {
          elValidationBanner.classList.add('hidden');
          elValidationMessage.textContent = '';
          return;
        }
        elValidationMessage.textContent = msg;
        elValidationBanner.classList.remove('hidden');
      }

      function scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function generateEnquiryRef() {
        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        var suffix = '';
        for (var i = 0; i < 5; i++) {
          suffix += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return 'M9-2026-' + suffix;
      }

      /* =========================================================
         PROGRESS INDICATOR
         ========================================================= */
      function renderProgressIndicator() {
        if (currentStep > 7) {
          elProgressNav.classList.add('hidden');
          return;
        }
        elProgressNav.classList.remove('hidden');

        var meta = STEPS_META[currentStep - 1];
        elMobileCounter.textContent = 'Step ' + currentStep + ' of 7';
        elMobileTitle.textContent = meta.label;

        elProgressSteps.innerHTML = STEPS_META.map(function (step) {
          var isActive = step.id === currentStep;
          var isCompleted = step.id < currentStep;
          var circleClasses = '';
          var circleContent = '';
          var labelClasses = '';

          if (isCompleted) {
            circleClasses = 'bg-antique-ochre-gold text-on-antique-ochre-gold border border-antique-ochre-gold';
            circleContent = '<span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span>';
            labelClasses = 'text-deep-espresso-brown font-medium';
          } else if (isActive) {
            circleClasses = 'bg-antique-ochre-gold text-on-antique-ochre-gold border-2 border-antique-ochre-gold shadow-sm';
            circleContent = '<span class="tabular-nums">' + step.id + '</span>';
            labelClasses = 'text-dark-roast-charcoal font-semibold';
          } else {
            circleClasses = 'bg-pure-white text-warm-chestnut-brown border border-soft-sand-beige';
            circleContent = '<span class="tabular-nums">' + step.id + '</span>';
            labelClasses = 'text-warm-chestnut-brown';
          }

          return (
            '<li class="flex flex-col md:flex-row items-center justify-center gap-1 md:gap-gutter-xs text-center">' +
              '<span class="w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm shrink-0 transition-colors duration-state-change ' + circleClasses + '">' +
                circleContent +
              '</span>' +
              '<span class="hidden md:inline font-label text-label-sm ' + labelClasses + '" data-design-text-token="label-sm">' + escapeHtml(step.label) + '</span>' +
            '</li>'
          );
        }).join('');
      }

      /* =========================================================
         STEP 1: EVENT SELECTION
         ========================================================= */
      function renderEventSelection() {
        var cardsHtml = EVENTS_CONFIG.map(function (ev) {
          var isSelected = formData.event === ev.id;
          var borderClass = isSelected
            ? 'border-2 border-antique-ochre-gold bg-gold-tint'
            : 'border border-soft-sand-beige bg-pure-white hover:border-antique-ochre-gold';
          var badgeHtml = isSelected
            ? '<span class="w-7 h-7 rounded-full bg-antique-ochre-gold text-on-antique-ochre-gold inline-flex items-center justify-center shadow-sm"><span class="material-symbols-outlined text-body-md" aria-hidden="true">check</span></span>'
            : '<span class="w-7 h-7 rounded-full bg-pure-white/90 border border-soft-sand-beige inline-flex items-center justify-center"></span>';

          return (
            '<div role="button" tabindex="0" data-action="select-event" data-event-id="' + ev.id + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '" ' +
            'data-component-id="card-interactive-2" data-component-type="card" data-component-variant="interactive" ' +
            'class="group rounded-md overflow-hidden shadow-sm hover:-translate-y-0.5 transition-transform duration-state-change cursor-pointer flex flex-col h-full ' + borderClass + '">' +
              '<div class="relative aspect-[4/3] w-full overflow-hidden bg-warm-champagne-beige">' +
                '<img src="' + ev.image + '" alt="' + escapeHtml(ev.alt) + '" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter">' +
                '<div class="absolute top-3 right-3">' + badgeHtml + '</div>' +
              '</div>' +
              '<div class="p-gutter-md flex-1 flex flex-col gap-1">' +
                '<h3 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">' + escapeHtml(ev.name) + '</h3>' +
                '<p class="font-body text-body-sm text-warm-chestnut-brown text-pretty" data-design-text-token="body-sm">' + escapeHtml(ev.description) + '</p>' +
              '</div>' +
            '</div>'
          );
        }).join('');

        return (
          '<section aria-labelledby="event-question">' +
            '<h2 id="event-question" class="font-headline text-headline-md text-dark-roast-charcoal mb-gutter-lg" data-design-text-token="headline-md">What is your special occasion?</h2>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-stretch">' +
              cardsHtml +
            '</div>' +
          '</section>'
        );
      }

      /* =========================================================
         STEP 2: PHOTOGRAPHY & VIDEOGRAPHY SERVICES
         ========================================================= */
      function renderPhotographyServiceSelection() {
        var selectedEvent = getEventById(formData.event);
        var recIds = (formData.event && EVENT_RECOMMENDED_SERVICES[formData.event]) ? EVENT_RECOMMENDED_SERVICES[formData.event] : [];

        // Order recommended services first, then remaining common services
        var orderedServices = [];
        recIds.forEach(function (id) {
          var found = getServiceById(id);
          if (found) orderedServices.push({ item: found, recommended: true });
        });
        SERVICES_CONFIG.forEach(function (srv) {
          if (recIds.indexOf(srv.id) === -1) {
            orderedServices.push({ item: srv, recommended: false });
          }
        });

        var cardsHtml = orderedServices.map(function (entry) {
          var srv = entry.item;
          var isSelected = formData.services.indexOf(srv.id) !== -1;
          var cardStyle = isSelected
            ? 'border-2 border-antique-ochre-gold bg-gold-tint'
            : 'border border-soft-sand-beige bg-pure-white hover:border-antique-ochre-gold';
          var checkHtml = isSelected
            ? '<span class="w-6 h-6 rounded-full bg-antique-ochre-gold text-on-antique-ochre-gold inline-flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span></span>'
            : '<span class="w-6 h-6 rounded-full border border-soft-sand-beige bg-pure-white inline-flex items-center justify-center shrink-0"></span>';
          var recBadge = entry.recommended
            ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full bg-warm-champagne-beige text-deep-espresso-brown font-label text-label-sm" data-design-text-token="label-sm">Recommended</span>'
            : '';

          return (
            '<div role="button" tabindex="0" data-action="toggle-service" data-service-id="' + srv.id + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '" ' +
            'data-component-id="card-interactive-2" data-component-type="card" data-component-variant="interactive" ' +
            'class="rounded-md p-gutter-md shadow-sm hover:-translate-y-0.5 transition-transform duration-state-change cursor-pointer flex flex-col justify-between gap-gutter-sm h-full ' + cardStyle + '">' +
              '<div class="flex items-start justify-between gap-gutter-sm">' +
                '<div class="flex items-center gap-gutter-sm">' +
                  '<span class="w-10 h-10 rounded-full bg-warm-champagne-beige text-deep-espresso-brown inline-flex items-center justify-center shrink-0" aria-hidden="true">' +
                    '<span class="material-symbols-outlined text-title-md">' + srv.icon + '</span>' +
                  '</span>' +
                  '<div>' +
                    '<h3 class="font-title text-title-sm text-dark-roast-charcoal" data-design-text-token="title-sm">' + escapeHtml(srv.name) + '</h3>' +
                  '</div>' +
                '</div>' +
                checkHtml +
              '</div>' +
              '<p class="font-body text-body-sm text-warm-chestnut-brown text-pretty" data-design-text-token="body-sm">' + escapeHtml(srv.description) + '</p>' +
              (recBadge ? '<div>' + recBadge + '</div>' : '') +
            '</div>'
          );
        }).join('');

        var bannerHtml = selectedEvent
          ? '<div class="mb-gutter-lg p-gutter-md rounded-md bg-warm-champagne-beige/60 border border-soft-sand-beige flex flex-wrap items-center justify-between gap-gutter-sm">' +
              '<div class="flex items-center gap-gutter-sm">' +
                '<span class="material-symbols-outlined text-antique-ochre-gold" aria-hidden="true">auto_awesome</span>' +
                '<span class="font-body text-body-md text-dark-roast-charcoal" data-design-text-token="body-md">Tailored recommendations shown first for <strong>' + escapeHtml(selectedEvent.name) + '</strong></span>' +
              '</div>' +
              '<span class="font-label text-label-sm text-warm-chestnut-brown tabular-nums" data-design-text-token="label-sm">' + formData.services.length + ' selected</span>' +
            '</div>'
          : '';

        return (
          '<section>' +
            bannerHtml +
            '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">' +
              cardsHtml +
            '</div>' +
          '</section>'
        );
      }

      /* =========================================================
         STEP 3: ADDITIONAL EVENT FEATURES
         ========================================================= */
      function renderAdditionalEventFeatures() {
        var cardsHtml = FEATURES_CONFIG.map(function (feat) {
          var isSelected = formData.additionalFeatures.indexOf(feat.id) !== -1;
          var cardStyle = isSelected
            ? 'border-2 border-antique-ochre-gold bg-gold-tint'
            : 'border border-soft-sand-beige bg-pure-white hover:border-antique-ochre-gold';
          var checkHtml = isSelected
            ? '<span class="w-6 h-6 rounded-full bg-antique-ochre-gold text-on-antique-ochre-gold inline-flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span></span>'
            : '<span class="w-6 h-6 rounded-full border border-soft-sand-beige bg-pure-white inline-flex items-center justify-center shrink-0"></span>';

          return (
            '<div role="button" tabindex="0" data-action="toggle-feature" data-feature-id="' + feat.id + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '" ' +
            'class="rounded-md p-gutter-md shadow-sm hover:-translate-y-0.5 transition-transform duration-state-change cursor-pointer flex flex-col gap-gutter-sm h-full ' + cardStyle + '">' +
              '<div class="flex items-start justify-between gap-gutter-sm">' +
                '<div class="flex items-center gap-gutter-sm">' +
                  '<span class="w-9 h-9 rounded-full bg-warm-champagne-beige text-deep-espresso-brown inline-flex items-center justify-center shrink-0" aria-hidden="true">' +
                    '<span class="material-symbols-outlined text-title-md">' + feat.icon + '</span>' +
                  '</span>' +
                  '<h3 class="font-title text-title-sm text-dark-roast-charcoal" data-design-text-token="title-sm">' + escapeHtml(feat.name) + '</h3>' +
                '</div>' +
                checkHtml +
              '</div>' +
              '<p class="font-body text-body-sm text-warm-chestnut-brown text-pretty" data-design-text-token="body-sm">' + escapeHtml(feat.description) + '</p>' +
            '</div>'
          );
        }).join('');

        return (
          '<section class="flex flex-col gap-gutter-xl">' +
            '<div class="flex flex-wrap items-center justify-between gap-gutter-sm">' +
              '<p class="font-body text-body-md text-warm-chestnut-brown" data-design-text-token="body-md">Select any optional enhancements below, or continue directly to choose your package.</p>' +
              '<span class="font-label text-label-sm text-warm-chestnut-brown tabular-nums" data-design-text-token="label-sm">' + formData.additionalFeatures.length + ' selected (Optional)</span>' +
            '</div>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">' +
              cardsHtml +
            '</div>' +
            '<div class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm">' +
              '<label for="special-requirements-input" class="block font-label text-label-lg text-dark-roast-charcoal mb-gutter-sm" data-design-text-token="label-lg">Any other special requirements?</label>' +
              '<textarea id="special-requirements-input" rows="3" placeholder="Share any specific rituals, venue setup preferences, or creative ideas..." ' +
              'class="w-full px-gutter-md py-2.5 rounded bg-soft-cream-ivory border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/60 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none">' +
                escapeHtml(formData.specialRequirements) +
              '</textarea>' +
            '</div>' +
          '</section>'
        );
      }

      /* =========================================================
         STEP 4: DELIVERABLES / PACKAGE SELECTION
         ========================================================= */
      function renderDeliverablesPackages() {
        var cardsHtml = PACKAGES_CONFIG.map(function (pkg) {
          var isSelected = formData.package === pkg.id;
          var cardClass = '';
          if (isSelected) {
            cardClass = pkg.id === 'luxury' ? 'border-2 border-luxury-red bg-white shadow-2xl ring-4 ring-luxury-red/20' : 'border-2 border-antique-ochre-gold bg-gold-tint shadow-md';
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

          return (
            '<article data-component-id="card-action" data-component-type="card" data-component-variant="action" ' +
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
                  '<h3 class="font-headline text-headline-md ' + (pkg.id === 'luxury' ? 'text-luxury-red' : 'text-dark-roast-charcoal') + ' mb-1" data-design-text-token="headline-md">' + escapeHtml(pkg.name) + '</h3>' +
                  '<p class="font-body text-body-sm text-warm-chestnut-brown text-pretty" data-design-text-token="body-sm">' + escapeHtml(pkg.description) + '</p>' +
                '</div>' +
                '<ul class="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-soft-sand-beige">' +
                  highlightsHtml +
                '</ul>' +
              '</div>' +
              '<footer>' +
                '<button type="button" data-action="select-package" data-package-id="' + pkg.id + '" ' +
                'class="w-full py-2.5 px-gutter-md rounded font-label text-label-lg transition-colors duration-state-change inline-flex items-center justify-center gap-gutter-xs ' + btnClass + '">' +
                  (isSelected ? '<span class="material-symbols-outlined text-body-md" aria-hidden="true">check</span>' : '') +
                  '<span data-design-text-token="label-lg">' + (isSelected ? 'Selected' : 'Select Package') + '</span>' +
                '</button>' +
              '</footer>' +
            '</article>'
          );
        }).join('');

        return (
          '<section>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">' +
              cardsHtml +
            '</div>' +
          '</section>'
        );
      }

      /* =========================================================
         STEP 5: ESTIMATE / BUDGET SELECTION
         ========================================================= */
      function renderBudgetSelection() {
        var budgetCardsHtml = BUDGETS_CONFIG.map(function (b) {
          var isSelected = formData.budget === b.id;
          var cardStyle = isSelected
            ? 'border-2 border-antique-ochre-gold bg-gold-tint'
            : 'border border-soft-sand-beige bg-pure-white hover:border-antique-ochre-gold';
          var radioDot = isSelected
            ? '<span class="w-6 h-6 rounded-full bg-antique-ochre-gold text-on-antique-ochre-gold inline-flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-body-sm" aria-hidden="true">check</span></span>'
            : '<span class="w-6 h-6 rounded-full border border-soft-sand-beige bg-pure-white inline-flex items-center justify-center shrink-0"></span>';

          return (
            '<div role="button" tabindex="0" data-action="select-budget" data-budget-id="' + b.id + '" aria-pressed="' + (isSelected ? 'true' : 'false') + '" ' +
            'class="rounded-lg p-gutter-md sm:p-gutter-lg shadow-sm hover:-translate-y-0.5 transition-transform duration-state-change cursor-pointer flex items-center justify-between gap-gutter-sm sm:gap-gutter-md ' + cardStyle + '">' +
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

        var evObj = getEventById(formData.event);
        var pkgObj = getPackageById(formData.package);
        var bdgObj = getBudgetById(formData.budget);
        var srvNames = formData.services.map(function (id) { var s = getServiceById(id); return s ? s.name : ''; }).filter(Boolean);
        var featNames = formData.additionalFeatures.map(function (id) { var f = getFeatureById(id); return f ? f.name : ''; }).filter(Boolean);

        return (
          '<section class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">' +
            '<div class="lg:col-span-7 flex flex-col gap-gutter-md">' +
              '<div class="grid grid-cols-1 gap-gutter-md">' +
                budgetCardsHtml +
              '</div>' +
              '<div class="p-gutter-md rounded-md bg-warm-champagne-beige/65 border border-soft-sand-beige flex items-start gap-gutter-sm">' +
                '<span class="material-symbols-outlined text-antique-ochre-gold shrink-0 mt-0.5" aria-hidden="true">info</span>' +
                '<p class="font-body text-body-md text-deep-espresso-brown" data-design-text-token="body-md">' +
                  'Your final quotation will be prepared by our Relationship Manager after understanding your complete requirements.' +
                '</p>' +
              '</div>' +
            '</div>' +
            '<aside class="lg:col-span-5 bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm">' +
              '<h2 class="font-headline text-headline-md text-dark-roast-charcoal pb-gutter-sm mb-gutter-md border-b border-soft-sand-beige" data-design-text-token="headline-md">Selected Requirements</h2>' +
              '<dl class="flex flex-col gap-gutter-md">' +
                '<div>' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Selected Event</dt>' +
                  '<dd class="font-body text-body-md text-dark-roast-charcoal font-medium mt-0.5" data-design-text-token="body-md">' + (evObj ? escapeHtml(evObj.name) : 'Not selected') + '</dd>' +
                '</div>' +
                '<div>' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Photography Services</dt>' +
                  '<dd class="font-body text-body-sm text-dark-roast-charcoal mt-0.5" data-design-text-token="body-sm">' + (srvNames.length ? escapeHtml(srvNames.join(', ')) : 'None selected') + '</dd>' +
                '</div>' +
                '<div>' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Additional Features</dt>' +
                  '<dd class="font-body text-body-sm text-dark-roast-charcoal mt-0.5" data-design-text-token="body-sm">' + (featNames.length ? escapeHtml(featNames.join(', ')) : 'None added') + '</dd>' +
                '</div>' +
                '<div>' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Selected Package</dt>' +
                  '<dd class="font-body text-body-md text-dark-roast-charcoal font-medium mt-0.5" data-design-text-token="body-md">' + (pkgObj ? escapeHtml(pkgObj.name + ' Package') : 'Not selected') + '</dd>' +
                '</div>' +
                '<div class="pt-gutter-sm border-t border-soft-sand-beige">' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Preferred Budget</dt>' +
                  '<dd class="font-headline text-headline-sm text-antique-ochre-gold tabular-nums mt-0.5" data-design-text-token="headline-sm">' + (bdgObj ? escapeHtml(bdgObj.label) : 'Select a budget range') + '</dd>' +
                '</div>' +
              '</dl>' +
            '</aside>' +
          '</section>'
        );
      }

      /* =========================================================
         STEP 6: CUSTOMER DETAILS
         ========================================================= */
      function renderCustomerDetails() {
        var c = formData.customer;
        var minDate = getTodayIso();

        function inputField(id, name, label, type, value, placeholder, required, extraAttrs) {
          var err = fieldErrors[name] || '';
          var borderClass = err ? 'border-error focus:border-error focus:ring-error/20' : 'border-soft-sand-beige focus:border-antique-ochre-gold focus:ring-antique-ochre-gold/25';
          return (
            '<div class="flex flex-col gap-1.5">' +
              '<label for="' + id + '" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">' +
                escapeHtml(label) + (required ? ' <span class="text-error">*</span>' : ' <span class="text-warm-chestnut-brown font-normal text-body-sm">(Optional)</span>') +
              '</label>' +
              '<input id="' + id + '" name="' + name + '" type="' + type + '" value="' + escapeHtml(value) + '" placeholder="' + escapeHtml(placeholder) + '" ' +
              (required ? 'required ' : '') + (extraAttrs || '') + ' ' +
              'class="w-full px-gutter-md py-2.5 rounded bg-pure-white border text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/55 focus:ring-2 focus:outline-none transition-colors duration-state-change ' + borderClass + '">' +
              (err ? '<span role="alert" class="font-body text-body-sm text-error" data-design-text-token="body-sm">' + escapeHtml(err) + '</span>' : '') +
            '</div>'
          );
        }

        return (
          '<section class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-md sm:p-gutter-lg md:p-gutter-xl shadow-sm">' +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md sm:gap-gutter-lg">' +
              inputField('cust-fullName', 'fullName', 'Full Name', 'text', c.fullName, 'e.g. Ananya Krishnan', true, '') +
              inputField('cust-mobile', 'mobile', 'Mobile Number', 'tel', c.mobile, 'e.g. 9876543210', true, 'inputmode="numeric" maxlength="14"') +
              inputField('cust-email', 'email', 'Email Address', 'email', c.email, 'e.g. ananya@example.com', true, 'inputmode="email"') +
              inputField('cust-eventDate', 'eventDate', 'Event Date', 'date', c.eventDate, '', true, 'min="' + minDate + '"') +
              inputField('cust-eventLocation', 'eventLocation', 'Event Location (City)', 'text', c.eventLocation, 'e.g. Chennai, Tamil Nadu', true, '') +
              inputField('cust-venue', 'venue', 'Event Venue', 'text', c.venue, 'e.g. Taj Coromandel / Residence', true, '') +
              '<div class="flex flex-col gap-1.5">' +
                '<label for="cust-preferredContactTime" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">' +
                  'Preferred Contact Time <span class="text-warm-chestnut-brown font-normal text-body-sm">(Optional)</span>' +
                '</label>' +
                '<select id="cust-preferredContactTime" name="preferredContactTime" class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none">' +
                  '<option value=""' + (c.preferredContactTime === '' ? ' selected' : '') + '>Anytime during business hours</option>' +
                  '<option value="Morning (9 AM – 12 PM)"' + (c.preferredContactTime === 'Morning (9 AM – 12 PM)' ? ' selected' : '') + '>Morning (9 AM – 12 PM)</option>' +
                  '<option value="Afternoon (12 PM – 4 PM)"' + (c.preferredContactTime === 'Afternoon (12 PM – 4 PM)' ? ' selected' : '') + '>Afternoon (12 PM – 4 PM)</option>' +
                  '<option value="Evening (4 PM – 8 PM)"' + (c.preferredContactTime === 'Evening (4 PM – 8 PM)' ? ' selected' : '') + '>Evening (4 PM – 8 PM)</option>' +
                '</select>' +
              '</div>' +
              inputField('cust-specialInstructions', 'specialInstructions', 'Special Instructions', 'text', c.specialInstructions, 'e.g. Gate entry details or dress code', false, '') +
              '<div class="md:col-span-2 flex flex-col gap-1.5">' +
                '<label for="cust-additionalNotes" class="font-label text-label-lg text-dark-roast-charcoal" data-design-text-token="label-lg">' +
                  'Additional Notes <span class="text-warm-chestnut-brown font-normal text-body-sm">(Optional)</span>' +
                '</label>' +
                '<textarea id="cust-additionalNotes" name="additionalNotes" rows="3" placeholder="Tell us about your ceremony schedule, multi-day events, or anything else..." ' +
                'class="w-full px-gutter-md py-2.5 rounded bg-pure-white border border-soft-sand-beige text-body-md text-dark-roast-charcoal placeholder:text-warm-chestnut-brown/55 focus:border-antique-ochre-gold focus:ring-2 focus:ring-antique-ochre-gold/25 focus:outline-none">' +
                  escapeHtml(c.additionalNotes) +
                '</textarea>' +
              '</div>' +
            '</div>' +
          '</section>'
        );
      }

      /* =========================================================
         STEP 7: REQUIREMENT SUMMARY
         ========================================================= */
      function renderRequirementSummary() {
        var evObj = getEventById(formData.event);
        var pkgObj = getPackageById(formData.package);
        var bdgObj = getBudgetById(formData.budget);
        var srvList = formData.services.map(function (id) { return getServiceById(id); }).filter(Boolean);
        var featList = formData.additionalFeatures.map(function (id) { return getFeatureById(id); }).filter(Boolean);
        var c = formData.customer;

        function editBtn(stepTarget) {
          return (
            '<button type="button" data-action="jump-step" data-step="' + stepTarget + '" ' +
            'class="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-pure-white border border-soft-sand-beige text-deep-espresso-brown font-label text-label-sm hover:border-antique-ochre-gold hover:bg-gold-tint transition-colors duration-state-change">' +
              '<span class="material-symbols-outlined text-body-sm" aria-hidden="true">edit</span>' +
              '<span data-design-text-token="label-sm">Edit</span>' +
            '</button>'
          );
        }

        var srvBadges = srvList.map(function (s) {
          return '<span class="inline-flex items-center px-3 py-1 rounded-full bg-gold-tint border border-antique-ochre-gold/40 text-dark-roast-charcoal font-body text-body-sm" data-design-text-token="body-sm">' + escapeHtml(s.name) + '</span>';
        }).join('');

        var featBadges = featList.length
          ? featList.map(function (f) {
              return '<span class="inline-flex items-center px-3 py-1 rounded-full bg-warm-champagne-beige/60 border border-soft-sand-beige text-dark-roast-charcoal font-body text-body-sm" data-design-text-token="body-sm">' + escapeHtml(f.name) + '</span>';
            }).join('')
          : '<span class="font-body text-body-sm text-warm-chestnut-brown" data-design-text-token="body-sm">No additional features selected.</span>';

        return (
          '<section class="flex flex-col gap-gutter-lg">' +
            '<div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">' +
              /* Section 1: Event Details */
              '<article class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">' +
                '<header class="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-soft-sand-beige">' +
                  '<h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">1. Event Details</h2>' +
                  editBtn(1) +
                '</header>' +
                '<dl class="grid grid-cols-2 gap-gutter-sm text-body-sm">' +
                  '<div><dt class="text-warm-chestnut-brown">Selected Event</dt><dd class="font-medium text-dark-roast-charcoal">' + (evObj ? escapeHtml(evObj.name) : '—') + '</dd></div>' +
                  '<div><dt class="text-warm-chestnut-brown">Event Date</dt><dd class="font-medium text-dark-roast-charcoal tabular-nums">' + escapeHtml(c.eventDate || '—') + '</dd></div>' +
                  '<div><dt class="text-warm-chestnut-brown">Location</dt><dd class="font-medium text-dark-roast-charcoal">' + escapeHtml(c.eventLocation || '—') + '</dd></div>' +
                  '<div><dt class="text-warm-chestnut-brown">Venue</dt><dd class="font-medium text-dark-roast-charcoal">' + escapeHtml(c.venue || '—') + '</dd></div>' +
                '</dl>' +
              '</article>' +

              /* Section 2: Photography & Videography */
              '<article class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">' +
                '<header class="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-soft-sand-beige">' +
                  '<h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">2. Photography &amp; Videography</h2>' +
                  editBtn(2) +
                '</header>' +
                '<div class="flex flex-wrap gap-gutter-xs">' + srvBadges + '</div>' +
              '</article>' +

              /* Section 3: Additional Features */
              '<article class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">' +
                '<header class="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-soft-sand-beige">' +
                  '<h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">3. Additional Features</h2>' +
                  editBtn(3) +
                '</header>' +
                '<div class="flex flex-wrap gap-gutter-xs">' + featBadges + '</div>' +
                (formData.specialRequirements ? '<p class="font-body text-body-sm text-warm-chestnut-brown pt-1"><strong>Special Requirements:</strong> ' + escapeHtml(formData.specialRequirements) + '</p>' : '') +
              '</article>' +

              /* Section 4 & 5: Package & Budget */
              '<div class="flex flex-col gap-gutter-md">' +
                '<article class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex items-center justify-between gap-gutter-sm">' +
                  '<div>' +
                    '<h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">4. Selected Package</h2>' +
                    '<p class="font-body text-body-md text-deep-espresso-brown font-medium mt-0.5" data-design-text-token="body-md">' + (pkgObj ? escapeHtml(pkgObj.name + ' Package') : '—') + '</p>' +
                  '</div>' +
                  editBtn(4) +
                '</article>' +

                '<article class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex items-center justify-between gap-gutter-sm">' +
                  '<div>' +
                    '<h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">5. Budget Preference</h2>' +
                    '<p class="font-headline text-headline-sm text-antique-ochre-gold tabular-nums mt-0.5" data-design-text-token="headline-sm">' + (bdgObj ? escapeHtml(bdgObj.label) : '—') + '</p>' +
                  '</div>' +
                  editBtn(5) +
                '</article>' +
              '</div>' +
            '</div>' +

            /* Section 6: Customer Information */
            '<article class="bg-pure-white border border-soft-sand-beige rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">' +
              '<header class="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-soft-sand-beige">' +
                '<h2 class="font-headline text-headline-sm text-dark-roast-charcoal" data-design-text-token="headline-sm">6. Customer Information</h2>' +
                editBtn(6) +
              '</header>' +
              '<dl class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md text-body-sm">' +
                '<div><dt class="text-warm-chestnut-brown">Full Name</dt><dd class="font-medium text-dark-roast-charcoal">' + escapeHtml(c.fullName) + '</dd></div>' +
                '<div><dt class="text-warm-chestnut-brown">Mobile Number</dt><dd class="font-medium text-dark-roast-charcoal tabular-nums">' + escapeHtml(c.mobile) + '</dd></div>' +
                '<div><dt class="text-warm-chestnut-brown">Email Address</dt><dd class="font-medium text-dark-roast-charcoal break-all">' + escapeHtml(c.email) + '</dd></div>' +
                (c.preferredContactTime ? '<div><dt class="text-warm-chestnut-brown">Preferred Contact Time</dt><dd class="font-medium text-dark-roast-charcoal">' + escapeHtml(c.preferredContactTime) + '</dd></div>' : '') +
                (c.specialInstructions ? '<div><dt class="text-warm-chestnut-brown">Special Instructions</dt><dd class="font-medium text-dark-roast-charcoal">' + escapeHtml(c.specialInstructions) + '</dd></div>' : '') +
                (c.additionalNotes ? '<div class="sm:col-span-3"><dt class="text-warm-chestnut-brown">Additional Notes</dt><dd class="font-medium text-dark-roast-charcoal">' + escapeHtml(c.additionalNotes) + '</dd></div>' : '') +
              '</dl>' +
            '</article>' +

            /* Confirmation & Submit */
            '<div class="bg-warm-champagne-beige/50 border border-soft-sand-beige rounded-lg p-gutter-lg flex flex-col gap-gutter-md">' +
              '<label class="flex items-start gap-gutter-sm cursor-pointer">' +
                '<input id="confirm-checkbox" type="checkbox" ' + (formData.confirmed ? 'checked' : '') + ' class="mt-0.5 w-5 h-5 rounded border-soft-sand-beige text-antique-ochre-gold focus:ring-antique-ochre-gold">' +
                '<span class="font-body text-body-md text-dark-roast-charcoal" data-design-text-token="body-md">I confirm that the information provided above is correct.</span>' +
              '</label>' +
              '<button id="btn-submit-requirements" type="button" data-action="submit-enquiry" ' +
              'class="w-full py-3.5 px-gutter-xl rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-label text-label-lg font-semibold tracking-wide shadow-sm hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold focus-visible:ring-offset-2 transition-colors duration-state-change">' +
                '<span data-design-text-token="label-lg">SUBMIT MY REQUIREMENTS</span>' +
              '</button>' +
            '</div>' +
          '</section>'
        );
      }

      /* =========================================================
         STEP 8: SUBMISSION SUCCESS SCREEN
         ========================================================= */
      function renderSubmissionSuccess() {
        var evObj = getEventById(formData.event);
        var pkgObj = getPackageById(formData.package);
        var bdgObj = getBudgetById(formData.budget);

        return (
          '<section class="max-w-2xl mx-auto bg-pure-white border border-soft-sand-beige rounded-xl p-gutter-xl shadow-sm text-center flex flex-col items-center gap-gutter-lg">' +
            '<div class="w-16 h-16 rounded-full bg-gold-tint border-2 border-antique-ochre-gold text-antique-ochre-gold inline-flex items-center justify-center">' +
              '<span class="material-symbols-outlined text-display-lg" aria-hidden="true">photo_camera</span>' +
            '</div>' +
            '<div>' +
              '<h1 class="font-display text-display-lg-mobile md:text-display-lg text-dark-roast-charcoal text-balance mb-gutter-xs" data-design-text-token="display-lg">Thank You for Trusting Memories 9!</h1>' +
              '<p class="font-headline text-headline-sm text-antique-ochre-gold" data-design-text-token="headline-sm">Your memories deserve to be captured beautifully.</p>' +
            '</div>' +
            '<p class="font-body text-body-md text-warm-chestnut-brown text-pretty max-w-xl" data-design-text-token="body-md">' +
              'Your event requirements have been successfully submitted. Our Relationship Manager will contact you shortly to understand your expectations and assist you with the best possible quotation.' +
            '</p>' +
            '<div class="w-full bg-soft-cream-ivory border border-soft-sand-beige rounded-lg p-gutter-lg text-left">' +
              '<dl class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">' +
                '<div>' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Enquiry Reference Number</dt>' +
                  '<dd class="font-headline text-headline-sm text-deep-espresso-brown tabular-nums mt-0.5" data-design-text-token="headline-sm">' + escapeHtml(enquiryRefNumber) + '</dd>' +
                '</div>' +
                '<div>' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Submission Status</dt>' +
                  '<dd class="mt-1"><span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-tint text-success font-label text-label-sm" data-design-text-token="label-sm"><span class="material-symbols-outlined text-body-sm" aria-hidden="true">check_circle</span>Enquiry Submitted</span></dd>' +
                '</div>' +
                '<div>' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Selected Event</dt>' +
                  '<dd class="font-body text-body-md text-dark-roast-charcoal font-medium mt-0.5" data-design-text-token="body-md">' + (evObj ? escapeHtml(evObj.name) : '—') + '</dd>' +
                '</div>' +
                '<div>' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Selected Package</dt>' +
                  '<dd class="font-body text-body-md text-dark-roast-charcoal font-medium mt-0.5" data-design-text-token="body-md">' + (pkgObj ? escapeHtml(pkgObj.name + ' Package') : '—') + '</dd>' +
                '</div>' +
                '<div class="sm:col-span-2">' +
                  '<dt class="font-label text-label-sm text-warm-chestnut-brown uppercase tracking-wider" data-design-text-token="label-sm">Preferred Budget</dt>' +
                  '<dd class="font-body text-body-md text-dark-roast-charcoal font-medium tabular-nums mt-0.5" data-design-text-token="body-md">' + (bdgObj ? escapeHtml(bdgObj.label) : '—') + '</dd>' +
                '</div>' +
              '</dl>' +
            '</div>' +
            '<p class="font-body text-body-sm text-warm-chestnut-brown text-pretty" data-design-text-token="body-sm">' +
              'Frontend demonstration preview: This enquiry summary is not a confirmed booking and has not been transmitted to a live backend database yet. Only an authorised Relationship Manager can confirm your booking.' +
            '</p>' +
            '<button type="button" data-action="reset-flow" ' +
            'class="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded bg-antique-ochre-gold text-on-antique-ochre-gold font-label text-label-lg shadow-sm hover:bg-gold-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold transition-colors duration-state-change">' +
              '<span class="material-symbols-outlined text-title-md" aria-hidden="true">home</span>' +
              '<span data-design-text-token="label-lg">Back to Memories 9</span>' +
            '</button>' +
          '</section>'
        );
      }

      /* =========================================================
         VALIDATION & NAVIGATION LOGIC
         ========================================================= */
      function canProceedStep(step) {
        if (step === 1) return Boolean(formData.event);
        if (step === 2) return formData.services.length > 0;
        if (step === 3) return true; // Optional step
        if (step === 4) return Boolean(formData.package);
        if (step === 5) return Boolean(formData.budget);
        if (step === 6) return true; // Validated explicitly on Continue
        return true;
      }

      function validateCustomerDetails() {
        var c = formData.customer;
        fieldErrors = {};

        if (!c.fullName || c.fullName.trim().length < 2) {
          fieldErrors.fullName = 'Please enter your full name (at least 2 characters).';
        }
        var cleanMobile = (c.mobile || '').replace(/[\\s\\-+]/g, '').replace(/^91/, '');
        if (!/^[6-9]\\d{9}$/.test(cleanMobile)) {
          fieldErrors.mobile = 'Please enter a valid 10-digit Indian mobile number.';
        }
        if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test((c.email || '').trim())) {
          fieldErrors.email = 'Please enter a valid email address.';
        }
        if (!c.eventDate) {
          fieldErrors.eventDate = 'Please select your event date.';
        } else if (c.eventDate < getTodayIso()) {
          fieldErrors.eventDate = 'Event date cannot be in the past.';
        }
        if (!c.eventLocation || c.eventLocation.trim().length < 2) {
          fieldErrors.eventLocation = 'Please enter your event city or location.';
        }
        if (!c.venue || c.venue.trim().length < 2) {
          fieldErrors.venue = 'Please enter your event venue.';
        }

        return Object.keys(fieldErrors).length === 0;
      }

      function syncNavigationFooter() {
        if (currentStep > 7) {
          elNavFooter.classList.add('hidden');
          return;
        }
        elNavFooter.classList.remove('hidden');

        if (currentStep === 1) {
          elBtnBack.classList.add('hidden');
        } else {
          elBtnBack.classList.remove('hidden');
        }

        if (currentStep === 7) {
          elBtnContinue.classList.add('hidden');
        } else {
          elBtnContinue.classList.remove('hidden');
          elBtnContinueLabel.textContent = currentStep === 3 && formData.additionalFeatures.length === 0 ? 'Skip / Continue' : 'Continue';
          elBtnContinue.disabled = !canProceedStep(currentStep);
        }
      }

      function renderCurrentStep() {
        showValidation('');
        renderProgressIndicator();

        if (currentStep <= 7) {
          var meta = STEPS_META[currentStep - 1];
          document.getElementById('hero-copy').classList.remove('hidden');
          elStepHeading.textContent = meta.heading;
          elStepSubtitle.textContent = meta.subtitle;
        } else {
          document.getElementById('hero-copy').classList.add('hidden');
        }

        var html = '';
        if (currentStep === 1) html = renderEventSelection();
        else if (currentStep === 2) html = renderPhotographyServiceSelection();
        else if (currentStep === 3) html = renderAdditionalEventFeatures();
        else if (currentStep === 4) html = renderDeliverablesPackages();
        else if (currentStep === 5) html = renderBudgetSelection();
        else if (currentStep === 6) html = renderCustomerDetails();
        else if (currentStep === 7) html = renderRequirementSummary();
        else html = renderSubmissionSuccess();

        elStepContent.classList.remove('step-enter');
        void elStepContent.offsetWidth;
        elStepContent.innerHTML = html;
        elStepContent.classList.add('step-enter');

        syncNavigationFooter();
      }

      /* =========================================================
         EVENT DELEGATION
         ========================================================= */
      elStepContent.addEventListener('click', function (e) {
        var target = e.target.closest('[data-action]');
        if (!target) return;
        var action = target.getAttribute('data-action');

        if (action === 'select-event') {
          formData.event = target.getAttribute('data-event-id');
          renderCurrentStep();
        } else if (action === 'toggle-service') {
          var srvId = target.getAttribute('data-service-id');
          var idx = formData.services.indexOf(srvId);
          if (idx === -1) formData.services.push(srvId);
          else formData.services.splice(idx, 1);
          renderCurrentStep();
        } else if (action === 'toggle-feature') {
          var featId = target.getAttribute('data-feature-id');
          var fIdx = formData.additionalFeatures.indexOf(featId);
          if (fIdx === -1) formData.additionalFeatures.push(featId);
          else formData.additionalFeatures.splice(fIdx, 1);
          renderCurrentStep();
        } else if (action === 'select-package') {
          formData.package = target.getAttribute('data-package-id');
          renderCurrentStep();
        } else if (action === 'select-budget') {
          formData.budget = target.getAttribute('data-budget-id');
          renderCurrentStep();
        } else if (action === 'jump-step') {
          var nextStep = parseInt(target.getAttribute('data-step'), 10);
          if (nextStep >= 1 && nextStep <= 7) {
            currentStep = nextStep;
            renderCurrentStep();
            scrollToTop();
          }
        } else if (action === 'submit-enquiry') {
          if (!formData.confirmed) {
            showValidation('Please confirm that the information provided above is correct before submitting.');
            return;
          }
          if (!validateCustomerDetails() || !formData.event || !formData.services.length || !formData.package || !formData.budget) {
            showValidation('Some required details are missing. Please review each section before submitting.');
            return;
          }
          enquiryRefNumber = generateEnquiryRef();
          currentStep = 8;
          renderCurrentStep();
          scrollToTop();
        } else if (action === 'reset-flow') {
          formData = createInitialFormData();
          fieldErrors = {};
          enquiryRefNumber = '';
          currentStep = 1;
          renderCurrentStep();
          scrollToTop();
        }
      });

      // Keyboard accessibility for role="button" cards
      elStepContent.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          var card = e.target.closest('[role="button"][data-action]');
          if (card) {
            e.preventDefault();
            card.click();
          }
        }
      });

      // Live input binding for Step 3 & Step 6 & Step 7 checkbox
      elStepContent.addEventListener('input', function (e) {
        var el = e.target;
        if (el.id === 'special-requirements-input') {
          formData.specialRequirements = el.value;
        } else if (el.name && formData.customer.hasOwnProperty(el.name)) {
          formData.customer[el.name] = el.value;
          if (fieldErrors[el.name]) {
            delete fieldErrors[el.name];
          }
        }
      });

      elStepContent.addEventListener('change', function (e) {
        var el = e.target;
        if (el.id === 'confirm-checkbox') {
          formData.confirmed = el.checked;
          if (el.checked) showValidation('');
        } else if (el.name && formData.customer.hasOwnProperty(el.name)) {
          formData.customer[el.name] = el.value;
        }
      });

      elBtnBack.addEventListener('click', function () {
        if (currentStep > 1) {
          currentStep -= 1;
          renderCurrentStep();
          scrollToTop();
        }
      });

      elBtnContinue.addEventListener('click', function () {
        if (currentStep === 1 && !formData.event) {
          showValidation('Please select your special occasion to continue.');
          return;
        }
        if (currentStep === 2 && formData.services.length === 0) {
          showValidation('Please select at least one photography or videography service.');
          return;
        }
        if (currentStep === 4 && !formData.package) {
          showValidation('Please select a deliverables package to continue.');
          return;
        }
        if (currentStep === 5 && !formData.budget) {
          showValidation('Please select your preferred budget range to continue.');
          return;
        }
        if (currentStep === 6 && !validateCustomerDetails()) {
          renderCurrentStep();
          showValidation('Please fix the highlighted customer details before reviewing your summary.');
          return;
        }
        if (currentStep < 7) {
          currentStep += 1;
          renderCurrentStep();
          scrollToTop();
        }
      });

      // Initial render
      renderCurrentStep();
    })();
  </script>


</body></html>`;

export default function EventBookingExperience() {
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
      title="event booking experience"
      style={{ width: '100%', height: '100vh', border: 'none', overflow: 'hidden', display: 'block' }}
    />
  );
}
