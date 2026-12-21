import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';
import { getHomeLandingUrl, getUserDashboardUrl } from '../utils/dashboardUrl';

export default function Footer() {
  return (
    <footer className="bg-[#6B4B2E] text-[#FBF8F3] border-t border-[#B88846]/40 mt-10" id="footer">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        <div>
          <a
            className="m9-prod-brand text-[#FBF8F3] block mb-2 whitespace-nowrap"
            href={getHomeLandingUrl()}
            aria-label="Memories 9 Home"
          >
            Memories 9
          </a>
          <p className="font-body-sm text-body-sm text-[#B88846] font-medium mb-3">
            Every Picture Holds a Story. Every Story Deserves to Last.
          </p>
          <p className="font-body-sm text-body-sm text-[#F3E6D3] mb-6 leading-relaxed">
            Personalized photography products and premium keepsakes crafted with care to preserve your most beautiful memories.
          </p>
          <ul className="space-y-3 font-body-sm text-body-sm text-[#F3E6D3] mb-6">
            <li className="flex items-center gap-3">
              <Icon name="mail" className="text-[#B88846] text-lg" />
              <a className="hover:text-[#B88846] transition-colors" href="mailto:care@memories9.com">
                care@memories9.com
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Icon name="call" className="text-[#B88846] text-lg" />
              <a className="hover:text-[#B88846] transition-colors" href="tel:+919876543210">
                +91 98765 43210
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Icon name="chat" className="text-[#B88846] text-lg" />
              <Link className="hover:text-[#B88846] transition-colors" to="/contact">
                WhatsApp Support Available
              </Link>
            </li>
          </ul>
          <div>
            <h4 className="font-label-sm text-label-sm text-[#FBF8F3] uppercase tracking-wider mb-3">
              FOLLOW US
            </h4>
            <div className="flex items-center gap-3">
              <a
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-[#B88846]/60 text-[#F3E6D3] flex items-center justify-center hover:bg-[#B88846] hover:text-[#FBF8F3] transition-colors text-xs font-medium"
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
              >
                IG
              </a>
              <a
                aria-label="Facebook"
                className="w-9 h-9 rounded-full border border-[#B88846]/60 text-[#F3E6D3] flex items-center justify-center hover:bg-[#B88846] hover:text-[#FBF8F3] transition-colors text-xs font-medium"
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
              >
                FB
              </a>
              <a
                aria-label="YouTube"
                className="w-9 h-9 rounded-full border border-[#B88846]/60 text-[#F3E6D3] flex items-center justify-center hover:bg-[#B88846] hover:text-[#FBF8F3] transition-colors text-xs font-medium"
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
              >
                YT
              </a>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FBF8F3] mb-5 pb-2 border-b border-[#B88846]/40">
            OUR FACILITIES
          </h3>
          <div className="bg-[#FBF8F3]/10 border border-[#B88846]/60 rounded-xl p-5 mb-6">
            <h4 className="font-title-md text-title-md text-[#FBF8F3] mb-2 tracking-wide">
              WHY CUSTOMERS TRUST MEMORIES 9
            </h4>
            <p className="font-body-sm text-body-sm text-[#F3E6D3] leading-relaxed">
              Premium photography products, thoughtful craftsmanship and customer-focused service help us preserve your most precious memories.
            </p>
          </div>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Icon name="diamond" className="text-[#B88846] text-xl mt-0.5" />
              <div>
                <h4 className="font-label-lg text-label-lg text-[#FBF8F3]">Premium Collections</h4>
                <p className="font-body-sm text-body-sm text-[#F3E6D3]">
                  Beautifully curated photography products.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon name="layers" className="text-[#B88846] text-xl mt-0.5" />
              <div>
                <h4 className="font-label-lg text-label-lg text-[#FBF8F3]">Quality Craftsmanship</h4>
                <p className="font-body-sm text-body-sm text-[#F3E6D3]">
                  Attention to detail in printing, finishing and presentation.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon name="local_shipping" className="text-[#B88846] text-xl mt-0.5" />
              <div>
                <h4 className="font-label-lg text-label-lg text-[#FBF8F3]">Faster Delivery</h4>
                <p className="font-body-sm text-body-sm text-[#F3E6D3]">
                  A customer-focused delivery experience.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-[#FBF8F3] mb-5 pb-2 border-b border-[#B88846]/40">
            QUICK LINKS
          </h3>
          {(() => {
            const leftLinks = [
              ['About Memories 9', '/about', false],
              ['Our Story', '/about?section=story', false],
              ['Shop Products', '/shop', false],
              ['Shop by Occasions', '/collections', false],
              ['My Orders', getUserDashboardUrl('orders'), true],
              ['Track Your Order', getUserDashboardUrl('orders'), true],
            ];
            const rightLinks = [
              ['Loyalty Rewards', getUserDashboardUrl('loyalty'), true],
              ['Contact Us', '/contact', false],
              ['FAQs', '/contact?section=faq', false],
              ['Privacy Policy', '/policies?section=privacy', false],
              ['Terms & Conditions', '/policies?section=terms', false],
              ['Cancellation Policy', '/policies?section=cancellation', false],
            ];
            const renderList = (items) => (
              <ul className="space-y-2.5 font-body-sm text-body-sm text-[#F3E6D3]">
                {items.map(([label, to, isExternal]) => (
                  <li key={label}>
                    {isExternal ? (
                      <a
                        className="inline-flex items-center gap-2 hover:text-[#B88846] transition-colors"
                        href={to}
                      >
                        <Icon name="chevron_right" className="text-[#B88846] text-base shrink-0" />
                        <span>{label}</span>
                      </a>
                    ) : (
                      <Link
                        className="inline-flex items-center gap-2 hover:text-[#B88846] transition-colors"
                        to={to}
                      >
                        <Icon name="chevron_right" className="text-[#B88846] text-base shrink-0" />
                        <span>{label}</span>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            );
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                {renderList(leftLinks)}
                {renderList(rightLinks)}
              </div>
            );
          })()}
        </div>
      </div>

      <div className="bg-[#3F2512] border-t border-[#B88846]/40">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 text-center space-y-1">
          <p className="font-body-sm text-body-sm text-[#F3E6D3]">
            © 2026 MEMORIES 9. All Rights Reserved.
          </p>
          <p className="font-body-sm text-body-sm text-[#F3E6D3]/80">
            Every Picture Holds a Story. Every Story Deserves to Last.
          </p>
        </div>
      </div>
    </footer>
  );
}
