import React from 'react';

const QUICK_LINKS = [
  ['About Memories 9', '/products/#/about'],
  ['Our Story', '/products/#/about?section=story'],
  ['Shop Products', '/products/#/shop'],
  ['Shop by Occasions', '/products/#/collections'],
  ['My Orders', '/?dashboard=orders'],
  ['Loyalty Rewards', '/?dashboard=loyalty'],
  ['Contact Us', '/products/#/contact'],
  ['FAQs', '/products/#/contact?section=faq'],
  ['Privacy Policy', '/products/#/policies?section=privacy'],
  ['Terms & Conditions', '/products/#/policies?section=terms'],
  ['Cancellation Policy', '/products/#/policies?section=cancellation'],
];

const FACILITIES = [
  {
    icon: 'diamond',
    title: 'Premium Collections',
    desc: 'Beautifully curated photography products.',
  },
  {
    icon: 'layers',
    title: 'Quality Craftsmanship',
    desc: 'Attention to detail in printing, finishing and presentation.',
  },
  {
    icon: 'local_shipping',
    title: 'Faster Delivery',
    desc: 'A customer-focused delivery experience.',
  },
];

export default function SiteFooter() {
  return (
    <footer className="bg-[#6B4B2E] text-[#FBF8F3] border-t border-[#B88846]/40" id="footer">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        <div>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-[21px] text-[#FBF8F3] font-extrabold uppercase tracking-[0.16em] block mb-2 whitespace-nowrap"
          >
            MEMORIES 9
          </a>
          <p className="text-body-sm text-[#B88846] font-medium mb-3">
            Every Picture Holds a Story. Every Story Deserves to Last.
          </p>
          <p className="text-body-sm text-[#F3E6D3] mb-6 leading-relaxed">
            Personalized photography products and premium keepsakes crafted with care to preserve your most beautiful memories.
          </p>
          <ul className="space-y-3 text-body-sm text-[#F3E6D3] mb-6">
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#B88846] text-[18px]" aria-hidden="true">
                mail
              </span>
              <a className="hover:text-[#B88846] transition-colors" href="mailto:care@memories9.com">
                care@memories9.com
              </a>
            </li>
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#B88846] text-[18px]" aria-hidden="true">
                call
              </span>
              <a className="hover:text-[#B88846] transition-colors" href="tel:+919876543210">
                +91 98765 43210
              </a>
            </li>
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#B88846] text-[18px]" aria-hidden="true">
                chat
              </span>
              <a className="hover:text-[#B88846] transition-colors" href="/products/#/contact">
                WhatsApp Support Available
              </a>
            </li>
          </ul>
          <div>
            <h4 className="text-label-sm text-[#FBF8F3] uppercase tracking-wider mb-3">
              FOLLOW US
            </h4>
            <div className="flex items-center gap-3">
              {[
                ['Instagram', 'IG', 'https://instagram.com'],
                ['Facebook', 'FB', 'https://facebook.com'],
                ['YouTube', 'YT', 'https://youtube.com'],
              ].map(([aria, short, href]) => (
                <a
                  key={short}
                  aria-label={aria}
                  className="w-9 h-9 rounded-full border border-[#B88846]/60 text-[#F3E6D3] flex items-center justify-center hover:bg-[#B88846] hover:text-[#FBF8F3] transition-colors text-xs font-medium"
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {short}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-body text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FBF8F3] mb-5 pb-2 border-b border-[#B88846]/40">
            OUR FACILITIES
          </h3>
          <div className="bg-[#FBF8F3]/10 border border-[#B88846]/60 rounded-xl p-5 mb-6">
            <h4 className="text-title-md font-semibold text-[#FBF8F3] mb-2 tracking-wide">
              WHY CUSTOMERS TRUST MEMORIES 9
            </h4>
            <p className="text-body-sm text-[#F3E6D3] leading-relaxed">
              Premium photography products, thoughtful craftsmanship and customer-focused service help us preserve your most precious memories.
            </p>
          </div>
          <div className="space-y-4">
            {FACILITIES.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#B88846] text-[20px] mt-0.5" aria-hidden="true">
                  {item.icon}
                </span>
                <div>
                  <h4 className="text-label-lg text-[#FBF8F3]">{item.title}</h4>
                  <p className="text-body-sm text-[#F3E6D3]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-body text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FBF8F3] mb-5 pb-2 border-b border-[#B88846]/40">
            QUICK LINKS
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
            {[QUICK_LINKS.slice(0, 6), QUICK_LINKS.slice(6)].map((group, idx) => (
              <ul key={idx} className="space-y-2.5 text-body-sm text-[#F3E6D3]">
                {group.map(([label, href]) => (
                  <li key={label}>
                    <a
                      className="inline-flex items-center gap-2 whitespace-nowrap hover:text-[#B88846] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88846] rounded transition-colors"
                      href={href}
                    >
                      <span className="material-symbols-outlined text-[#B88846] text-[16px] shrink-0" aria-hidden="true">
                        chevron_right
                      </span>
                      <span>{label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#3F2512] border-t border-[#B88846]/40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 text-center space-y-1">
          <p className="text-body-sm text-[#F3E6D3]">
            © 2026 MEMORIES 9. All Rights Reserved.
          </p>
          <p className="text-body-sm text-[#F3E6D3]/80">
            Every Picture Holds a Story. Every Story Deserves to Last.
          </p>
        </div>
      </div>
    </footer>
  );
}
