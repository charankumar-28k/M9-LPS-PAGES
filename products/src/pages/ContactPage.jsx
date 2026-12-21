import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { getUserDashboardUrl } from '../utils/dashboardUrl';

const FAQ_ITEMS = [
  {
    q: 'How can I place an order?',
    a: 'Browse our Shop or Collections, select your preferred keepsake or photo product, customize it if applicable, and add it to your cart. Proceed to checkout to complete your order.',
  },
  {
    q: 'What photo products does Memories 9 offer?',
    a: 'We craft bespoke hardcover photo albums (A4, A3, and Signature Pad editions), fine wooden photo frames, wall and desk calendars, Polaroid-style print sets, and curated gift combos.',
  },
  {
    q: 'How can I customize my products?',
    a: 'Open any product and click Customize & Upload Photos to choose sizes, frame finishes, design templates, custom captions, and upload your high-resolution photographs directly.',
  },
  {
    q: 'How can I track my order?',
    a: 'Visit My Orders in your User Dashboard or use Order Tracking under the Shop menu to follow design proof approval, production, and dispatch updates.',
  },
  {
    q: 'How do I earn loyalty points?',
    a: 'You earn Memories 9 Loyalty points equal to 1% of eligible keepsake and photography package order values once your order is confirmed.',
  },
  {
    q: 'How can I redeem my loyalty points?',
    a: 'During checkout, apply your available loyalty balance directly toward eligible photo-product orders, or manage perks in your User Dashboard Loyalty tab.',
  },
  {
    q: 'How can I contact customer support?',
    a: 'Reach our 24/7 Customer Care team anytime by email at care@memories9.com, by phone or WhatsApp at +91 98765 43210, or via the enquiry form above.',
  },
];

export default function ContactPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    e.currentTarget.reset();
  };

  return (
    <main>
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
          <Link className="hover:text-primary transition-colors duration-200" to="/">Home</Link>
          <span className="text-outline">/</span>
          <span className="text-on-surface font-medium">Contact Us</span>
        </nav>
      </div>
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pb-12">
        <div className="relative w-full h-72 sm:h-80 rounded-xl overflow-hidden border border-outline-variant">
          <img src="./images/hq-product-19-hardcover-album.jpg" alt="Bespoke linen-bound photo albums and keepsakes" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-on-secondary-fixed/55 flex flex-col items-center justify-center text-center px-6 sm:px-8">
            <span className="font-accent-script text-accent-script text-primary-fixed mb-2">Here for Your Story</span>
            <h1 className="font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg text-on-primary max-w-2xl mb-4">We&#x27;d Love to Hear From You.</h1>
            <p className="font-body-md sm:font-body-lg text-body-md sm:text-body-lg text-inverse-on-surface max-w-xl">Have a question about our collections or need assistance with an order? Our team is here to help you.</p>
          </div>
        </div>
      </section>
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col items-start gap-3">
            <div className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container"><Icon name="mail" /></div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Email Support</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">For general enquiries and customer assistance.</p>
            <a className="font-label-lg text-label-lg text-primary mt-auto pt-2 hover:underline" href="mailto:care@memories9.com">care@memories9.com</a>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col items-start gap-3">
            <div className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container"><Icon name="call" /></div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Phone Support</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">For direct customer communication.</p>
            <a className="font-label-lg text-label-lg text-primary mt-auto pt-2 hover:underline" href="tel:+919876543210">+91 98765 43210</a>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col items-start gap-3">
            <div className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container"><Icon name="chat" /></div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">WhatsApp Support</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">For convenient customer assistance.</p>
            <p className="font-label-lg text-label-lg text-primary mt-auto pt-2">+91 98765 43210</p>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col items-start gap-3">
            <div className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container"><Icon name="location_on" /></div>
            <h2 className="font-headline-sm text-headline-sm text-on-surface">Business Location</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Visit or write to our studio.</p>
            <p className="font-label-lg text-label-lg text-primary mt-auto pt-2">Indiranagar, Bengaluru, India</p>
          </div>
        </div>
      </section>
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-surface-container-low p-6 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-outline-variant">
            <div>
              <span className="font-label-sm text-label-sm text-primary-container uppercase">Direct Enquiry</span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2 mb-4">Send Us a Message</h2>
              <p className="font-body-md text-body-md text-on-surface-variant mb-8">Tell us how we can assist you. Our team will get back to you.</p>
            </div>
            <div className="rounded-lg overflow-hidden border border-outline-variant h-64">
              <img src="./images/hq-product-25-suitcase-type-album.jpg" alt="Hand-bound linen photo album open on desk" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="lg:col-span-7 p-6 sm:p-10">
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-label-lg text-label-lg text-on-surface mb-2" htmlFor="fullName">Full Name <span className="text-primary-container">*</span></label>
                  <input className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary-container focus:ring-0" id="fullName" placeholder="Enter your full name" required type="text" defaultValue="" />
                </div>
                <div>
                  <label className="block font-label-lg text-label-lg text-on-surface mb-2" htmlFor="email">Email Address <span className="text-primary-container">*</span></label>
                  <input className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary-container focus:ring-0" id="email" placeholder="you@example.com" required type="email" defaultValue="" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-label-lg text-label-lg text-on-surface mb-2" htmlFor="mobile">Mobile Number <span className="text-primary-container">*</span></label>
                  <input className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary-container focus:ring-0" id="mobile" placeholder="+91 00000 00000" required type="tel" defaultValue="" />
                </div>
                <div>
                  <label className="block font-label-lg text-label-lg text-on-surface mb-2" htmlFor="enquiryType">Enquiry Type <span className="text-primary-container">*</span></label>
                  <select className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body-md text-body-md text-on-surface focus:border-primary-container focus:ring-0" id="enquiryType" required defaultValue="">
                    <option disabled value="">Select an enquiry type</option>
                    <option value="Product Enquiry">Product Enquiry</option>
                    <option value="Order Enquiry">Order Enquiry</option>
                    <option value="Payment Enquiry">Payment Enquiry</option>
                    <option value="Delivery Enquiry">Delivery Enquiry</option>
                    <option value="Customization Enquiry">Customization Enquiry</option>
                    <option value="Loyalty Points Enquiry">Loyalty Points Enquiry</option>
                    <option value="Event Photography Enquiry">Event Photography Enquiry</option>
                    <option value="General Enquiry">General Enquiry</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-label-lg text-label-lg text-on-surface mb-2" htmlFor="subject">Subject <span className="text-primary-container">*</span></label>
                  <input className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary-container focus:ring-0" id="subject" placeholder="How can we help?" required type="text" defaultValue="" />
                </div>
                <div>
                  <label className="block font-label-lg text-label-lg text-on-surface mb-2" htmlFor="orderId">Order ID <span className="font-body-sm text-body-sm text-on-surface-variant">(optional)</span></label>
                  <input className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary-container focus:ring-0" id="orderId" placeholder="e.g., M9-4821" type="text" defaultValue="" />
                </div>
              </div>
              <div>
                <label className="block font-label-lg text-label-lg text-on-surface mb-2" htmlFor="message">Message <span className="text-primary-container">*</span></label>
                <textarea className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary-container focus:ring-0" id="message" placeholder="Share the details of your enquiry..." required rows="4"></textarea>
              </div>
              {submitted && (
                <div className="rounded-lg border border-[#B88846]/50 bg-[#F3E6D3]/60 px-4 py-3 font-body-sm text-body-sm text-[#3F2512]">
                  Thank you for reaching out! Your message has been received and our team will respond shortly.
                </div>
              )}
              <div className="pt-2">
                <button className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg bg-primary-container text-on-primary font-label-lg text-label-lg hover:bg-primary active:scale-95 transition-all duration-200" type="submit">
                  <span>Send Message</span>
                  <Icon name="arrow_forward" className="text-lg" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-headline-lg text-headline-lg text-on-surface">Here to Make Your Experience Better.</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link className="group bg-surface-container-lowest border border-outline-variant rounded-xl p-8 flex flex-col items-start gap-4 hover:border-primary-container transition-colors duration-200" to="/shop">
            <div className="w-12 h-12 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container"><Icon name="photo_library" /></div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors duration-200">Product Assistance</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Get help choosing the right photography product</p>
            <span className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary mt-auto pt-2"><span>Visit Shop</span><Icon name="arrow_forward" className="text-base" /></span>
          </Link>
          <a className="group bg-surface-container-lowest border border-outline-variant rounded-xl p-8 flex flex-col items-start gap-4 hover:border-primary-container transition-colors duration-200" href={getUserDashboardUrl('orders')}>
            <div className="w-12 h-12 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container"><Icon name="local_shipping" /></div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors duration-200">Order Assistance</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Get support regarding order status, delivery and product customization</p>
            <span className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary mt-auto pt-2"><span>Go to My Orders</span><Icon name="arrow_forward" className="text-base" /></span>
          </a>
          <a className="group bg-surface-container-lowest border border-outline-variant rounded-xl p-8 flex flex-col items-start gap-4 hover:border-primary-container transition-colors duration-200" href={getUserDashboardUrl('loyalty')}>
            <div className="w-12 h-12 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-primary-container"><Icon name="stars" /></div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors duration-200">Loyalty Assistance</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">Get help understanding your Memories 9 rewards and loyalty points</p>
            <span className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary mt-auto pt-2"><span>View My Loyalty</span><Icon name="arrow_forward" className="text-base" /></span>
          </a>
        </div>
      </section>
      <section className="w-full max-w-4xl mx-auto px-4 sm:px-8 py-12" id="faq">
        <div className="text-center mb-10">
          <span className="font-label-sm text-label-sm text-primary-container uppercase">Quick Answers</span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mt-2">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-4">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">
                <button
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq((prev) => (prev === idx ? -1 : idx))}
                  className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 cursor-pointer"
                  type="button"
                >
                  <span className="font-title-md text-title-md text-on-surface">{item.q}</span>
                  <Icon name={isOpen ? 'expand_less' : 'expand_more'} className="text-primary-container shrink-0" />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 font-body-md text-body-md text-on-surface-variant">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 pb-16">
        <div className="bg-surface-container-low border border-outline-variant rounded-xl p-10 text-center">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-6">Stay Connected With Memories 9</h2>
          <div className="flex items-center justify-center gap-6">
            <a aria-label="Instagram" className="w-12 h-12 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center text-on-secondary-fixed hover:border-primary-container hover:text-primary-container transition-colors duration-200" target="_blank" rel="noreferrer" href="https://instagram.com"><Icon name="photo_camera" /></a>
            <a aria-label="Facebook" className="w-12 h-12 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center text-on-secondary-fixed hover:border-primary-container hover:text-primary-container transition-colors duration-200" target="_blank" rel="noreferrer" href="https://facebook.com"><Icon name="public" /></a>
            <a aria-label="YouTube" className="w-12 h-12 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center text-on-secondary-fixed hover:border-primary-container hover:text-primary-container transition-colors duration-200" target="_blank" rel="noreferrer" href="https://youtube.com"><Icon name="play_circle" /></a>
          </div>
        </div>
      </section>
    </main>
  );
}
