import { useEffect } from 'react';

export default function useM9Head() {
  useEffect(() => {
    if (document.getElementById('m9-tailwind')) return;

    const tw = document.createElement('script');
    tw.id = 'm9-tailwind';
    tw.src = 'https://cdn.tailwindcss.com?plugins=forms,container-queries';
    document.head.appendChild(tw);

    const twConfig = document.createElement('script');
    twConfig.id = 'm9-tailwind-config';
    twConfig.textContent = `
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
            },
            borderRadius: {
              'sm': '4px', 'DEFAULT': '8px', 'md': '12px',
              'lg': '16px', 'xl': '24px', 'full': '9999px',
            },
            spacing: {
              'gutter-xs': '4px', 'gutter-sm': '8px', 'gutter-md': '16px',
              'gutter-lg': '24px', 'gutter-xl': '32px', 'section': '48px', 'page-margin': '24px',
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
              'brand-script': ['36px', { lineHeight: '44px', fontWeight: '400' }],
              'brand-script-mobile': ['28px', { lineHeight: '34px', fontWeight: '400' }],
              'display-lg': ['40px', { lineHeight: '48px', letterSpacing: '-0.5px', fontWeight: '700' }],
              'display-lg-mobile': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '700' }],
              'headline-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '600' }],
              'headline-md': ['22px', { lineHeight: '30px', fontWeight: '600' }],
              'headline-sm': ['18px', { lineHeight: '26px', fontWeight: '600' }],
              'title-md': ['16px', { lineHeight: '24px', fontWeight: '600' }],
              'title-sm': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
              'body-lg': ['16px', { lineHeight: '24px', fontWeight: '400' }],
              'body-md': ['14px', { lineHeight: '22px', fontWeight: '400' }],
              'body-sm': ['12px', { lineHeight: '18px', letterSpacing: '0.1px', fontWeight: '400' }],
              'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '500' }],
              'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '500' }],
            },
            transitionDuration: { 'state-change': '180ms', 'surface-enter': '250ms', 'surface-exit': '150ms' },
            transitionTimingFunction: {
              'state-change': 'ease-out',
              'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
              'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
            },
          },
        },
      };
    `;
    document.head.appendChild(twConfig);

    const fonts = document.createElement('link');
    fonts.rel = 'stylesheet';
    fonts.href = 'https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:wght@600;700&family=Poppins:wght@400;500;600&display=swap';
    document.head.appendChild(fonts);

    const icons = document.createElement('link');
    icons.rel = 'stylesheet';
    icons.href = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block';
    document.head.appendChild(icons);

    const style = document.createElement('style');
    style.textContent = `
      .material-symbols-outlined {
        display: inline-block; width: 1em; height: 1em;
        line-height: 1 !important; box-sizing: content-box;
        overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle;
      }
      @keyframes fadeSlideIn {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .step-enter { animation: fadeSlideIn 250ms cubic-bezier(0.2, 0, 0, 1) forwards; }
      @media (prefers-reduced-motion: reduce) { .step-enter { animation: none; } }
    `;
    document.head.appendChild(style);
  }, []);
}
