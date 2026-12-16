import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import ProductGrid from '../components/ProductGrid';
import Icon from '../components/Icon';

const HERO_SLIDES = [
  {
    src: './images/hero-slide-1-premium-albums.jpg',
    alt: 'Bride and groom in traditional wedding attire seated in a temple mandapam',
    thumb: './images/thumb-hero-slide-1-premium-albums.jpg',
    thumbLabel: 'Albums',
    icon: 'auto_stories',
    label: 'MEMORIES 9 | PREMIUM ALBUM COLLECTION',
    heading: 'Every Memory Deserves a Beautiful Beginning.',
    description:
      'Discover our premium handcrafted photo albums, designed to turn your most precious moments into timeless keepsakes.',
    cta: 'Explore Premium Albums',
    to: '/shop?cat=Albums',
  },
  {
    src: './images/hero-slide-2-print-quality.jpg',
    alt: 'Printed photographs of family, wedding and baby moments on a wooden table',
    thumb: './images/thumb-hero-slide-2-print-quality.jpg',
    thumbLabel: 'Prints',
    icon: 'print',
    label: 'MEMORIES 9 | SIGNATURE PRINT QUALITY',
    heading: 'Feel the Beauty of Every Print.',
    description:
      'Experience exceptional printing, rich colours and beautifully finished photographic sheets that bring every detail to life.',
    cta: 'Discover Our Prints',
    to: '/shop?q=prints',
  },
  {
    src: './images/hero-slide-3-polaroids.jpg',
    alt: 'Polaroid prints with wooden clips, twine and jasmine on a wooden table',
    thumb: './images/thumb-hero-slide-3-polaroids.jpg',
    thumbLabel: 'Polaroids',
    icon: 'photo_library',
    label: 'MEMORIES 9 | POLAROID COLLECTION',
    heading: 'Little Prints. Endless Memories.',
    description:
      'Turn your favourite photographs into beautiful Polaroids. Perfect for decorating your space, sharing memories and creating personal collections.',
    cta: 'Shop Polaroids',
    to: '/shop?cat=Polaroids',
  },
  {
    src: './images/hero-slide-4-customized-collection.jpg',
    alt: 'Photo album, desk calendar, framed print and polaroids on a wooden table',
    thumb: './images/thumb-hero-slide-4-customized-collection.jpg',
    thumbLabel: 'Custom',
    icon: 'brush',
    label: 'MEMORIES 9 | CUSTOMIZED COLLECTION',
    heading: 'Made Personal. Made to Last.',
    description:
      'Create something uniquely yours with personalized photo albums, calendars, prints and meaningful gifts.',
    cta: 'Customize Yours',
    to: '/collections',
  },
];

const OCCASIONS = [
  {
    title: 'Wedding Memories',
    slug: 'wedding',
    desc: 'Celebrate love and preserve every beautiful wedding moment.',
    img: './images/occasion-wedding.jpg',
    alt: 'Indian wedding couple candid photography',
  },
  {
    title: 'Puberty Memories',
    slug: 'puberty',
    desc: 'Capture and treasure this meaningful traditional milestone.',
    img: './images/occasion-puberty.jpg',
    alt: 'Traditional Indian ceremony photography',
  },
  {
    title: 'Maternity Memories',
    slug: 'maternity',
    desc: 'Preserve the beautiful journey of motherhood.',
    img: './images/occasion-maternity.jpg',
    alt: 'Elegant maternity photoshoot',
  },
  {
    title: 'Newborn Memories',
    slug: 'newborn',
    desc: 'Treasure the precious first moments of a newborn.',
    img: './images/occasion-newborn.jpg',
    alt: 'Professional newborn baby photography',
  },
  {
    title: 'Family Memories',
    slug: 'family',
    desc: "Keep your family's happiest moments close forever.",
    img: './images/occasion-family.jpg',
    alt: 'Multigenerational family portrait',
  },
  {
    title: 'Celebration Memories',
    slug: 'celebration',
    desc: 'Make birthdays, anniversaries and special celebrations unforgettable.',
    img: './images/occasion-celebration.jpg',
    alt: 'Birthday and anniversary celebration',
  },
  {
    title: 'Academic Memories',
    slug: 'academic',
    desc: 'Celebrate achievements, graduations and academic milestones.',
    img: './images/occasion-academic.jpg',
    alt: 'Graduation and convocation photography',
  },
  {
    title: 'Corporate Memories',
    slug: 'corporate',
    desc: 'Capture professional events, conferences and company achievements.',
    img: './images/occasion-corporate.jpg',
    alt: 'Corporate event photography',
  },
  {
    title: 'Festival Memories',
    slug: 'festival',
    desc: 'Preserve the joy, traditions and colours of every festival.',
    img: './images/occasion-festival.jpg',
    alt: 'Indian traditional festival celebration',
  },
];

const FEATURED_PRODUCT_IDS = ['p14', 'p19', 'p20', 'p25', 'p28'];
const NEWEST_ARRIVALS = FEATURED_PRODUCT_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean);

const TESTIMONIALS_TOP = [
  {
    name: 'Ananya R.',
    avatar: './images/avatar-ananya-r.svg',
    quote: '“Beautiful quality and amazing service. Our album is simply perfect!”',
  },
  {
    name: 'Karthik S.',
    avatar: './images/avatar-karthik-s.svg',
    quote: '“Loved the photo frames! The print and finish quality is excellent.”',
  },
  {
    name: 'Priya M.',
    avatar: './images/avatar-priya-m.svg',
    quote: '“Very professional and timely delivery. Highly recommend Memories 9!”',
  },
  {
    name: 'Rahul V.',
    avatar: './images/avatar-rahul-v.svg',
    quote: '“Great craftsmanship and attention to detail. Totally worth it!”',
  },
];

const TESTIMONIALS_BOTTOM = [
  {
    name: 'Meera K.',
    avatar: './images/avatar-meera-k.svg',
    quote: '“The desk calendars made wonderful gifts for our entire family!”',
  },
  {
    name: 'Vikram D.',
    avatar: './images/avatar-vikram-d.svg',
    quote: '“Archival print colors are so rich and true to life. Truly heirloom quality.”',
  },
  {
    name: 'Sneha P.',
    avatar: './images/avatar-sneha-p.svg',
    quote: '“Packaging was so thoughtful and safe. Opening it felt like a celebration.”',
  },
  {
    name: 'Arjun N.',
    avatar: './images/avatar-arjun-n.svg',
    quote: '“Ordered our wedding album and three frames—every piece exceeded expectations.”',
  },
];

const SLIDE_MS = 6000;

export default function HomePage() {
  const { adminProducts } = useStore();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [activeAboutCard, setActiveAboutCard] = useState(null);
  const newestArrivals = useMemo(
    () => [...adminProducts, ...NEWEST_ARRIVALS].slice(0, 5),
    [adminProducts]
  );

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_MS);
    return () => clearInterval(timer);
  }, [paused, current]);

  const activeSlide = HERO_SLIDES[current];

  return (
    <main>
      {/* Hero Carousel */}
      <section
        className="w-full relative overflow-hidden bg-[#EBE4D8] flex items-end min-h-[520px] max-h-[900px]"
        style={{ height: '100svh' }}
        id="hero"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="absolute inset-0">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.src}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out z-0 ${
                idx === current ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <div
                style={{
                  animationPlayState: paused ? 'paused' : 'running',
                  animationDuration: `${SLIDE_MS + 1400}ms`,
                }}
                className={`w-full h-full ${idx === current ? 'animate-hero-kenburns' : ''}`}
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  className="w-full h-full object-cover object-[70%_center] sm:object-center"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="absolute inset-0 pointer-events-none z-10 hero-scrim" />

        <div
          key={current}
          className="relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-14 lg:px-16 hero-content pt-28 sm:pt-16"
        >
          <div className="max-w-xl sm:max-w-[560px] flex flex-col items-start text-left transition-all duration-250 ease-in opacity-100 translate-x-0">
            <span
              style={{ animationDelay: '70ms' }}
              className="animate-hero-text-enter hero-pill inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 font-primaryFont text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.14em] text-white mb-4"
            >
              <Icon name={activeSlide.icon} className="hero-pill-icon" />
              <span>{activeSlide.label}</span>
            </span>

            <h1
              style={{ animationDelay: '160ms' }}
              className="animate-hero-text-enter font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg font-extrabold text-white hero-title mb-4 tracking-[-0.03em] leading-[1.08]"
            >
              {activeSlide.heading}
            </h1>

            <p
              style={{ animationDelay: '260ms' }}
              className="animate-hero-text-enter max-w-[48ch] font-body-md sm:font-body-lg text-body-md sm:text-body-lg text-[#FBF8F3]/90 hero-desc mb-7 leading-[1.62]"
            >
              {activeSlide.description}
            </p>

            <div
              style={{ animationDelay: '360ms' }}
              className="animate-hero-text-enter flex flex-wrap items-center gap-3"
            >
              <Link
                className="hero-cta bg-[#B88846] hover:bg-[#3F2512] text-white font-label-lg text-label-lg font-semibold tracking-[0.02em] px-7 py-3.5 rounded-lg inline-flex items-center justify-center gap-2.5 transition-colors duration-200 shadow-md"
                to={activeSlide.to}
              >
                <span>{activeSlide.cta}</span>
                <Icon name="arrow_forward" className="w-4 h-4" />
              </Link>
              <Link className="hero-ghost" to="/collections">
                <Icon name="collections_bookmark" />
                <span>View Collections</span>
              </Link>
            </div>
          </div>
        </div>

        <button
          aria-label="Previous slide"
          onClick={() => setCurrent((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-[#FBF8F3]/90 border border-[#E8DAC7] text-[#3F2512] items-center justify-center hover:bg-[#B88846] hover:text-white hover:border-[#B88846] transition-colors shadow-md"
          type="button"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <button
          aria-label="Next slide"
          onClick={() => setCurrent((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-[#FBF8F3]/90 border border-[#E8DAC7] text-[#3F2512] items-center justify-center hover:bg-[#B88846] hover:text-white hover:border-[#B88846] transition-colors shadow-md"
          type="button"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
            aria-hidden="true"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>

        <div className="absolute bottom-7 left-5 sm:left-14 lg:left-16 z-30 flex items-center gap-2.5" id="hero-dots">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.label}
              aria-label={`Slide ${idx + 1}: ${s.label}`}
              onClick={() => setCurrent(idx)}
              className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 ${
                idx === current
                  ? 'w-14 bg-[#3F2512]/20 shadow-sm'
                  : 'w-6 bg-[#3F2512]/25 hover:bg-[#3F2512]/45'
              }`}
              type="button"
            >
              {idx === current && (
                <span
                  key={`bar-${current}`}
                  style={{
                    animationPlayState: paused ? 'paused' : 'running',
                    animationDuration: `${SLIDE_MS}ms`,
                    background: '#B88846',
                  }}
                  className="animate-hero-progress block h-full w-full rounded-full"
                />
              )}
            </button>
          ))}
        </div>

        <div className="hero-count" aria-hidden="true">
          <b>{String(current + 1).padStart(2, '0')}</b>
          <span>/ 04</span>
        </div>

        <div id="hero-thumbs" className="hero-thumbs">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.thumb}
              type="button"
              onClick={() => setCurrent(idx)}
              className={`hero-thumb${idx === current ? ' is-active' : ''}`}
              aria-label={`Show slide ${idx + 1}`}
            >
              <img src={s.thumb} alt="" loading="lazy" />
              <span className="hero-thumb-meta">
                <Icon name={s.icon} />
                {s.thumbLabel}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* About Band */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="about-band rounded-2xl border border-[#E8DAC7]/80 p-6 sm:p-8 lg:p-10">
          <div className="about-bg" aria-hidden="true">
            <i style={{ backgroundImage: 'url(./images/hero-wedding-album.png)' }} />
            <i style={{ backgroundImage: 'url(./images/hero-slide-2-print-quality.jpg)' }} />
            <i style={{ backgroundImage: 'url(./images/hero-slide-3-polaroids.jpg)' }} />
            <i style={{ backgroundImage: 'url(./images/hero-slide-4-customized-collection.jpg)' }} />
          </div>
          <div className="about-scrim" aria-hidden="true" />
          <div className="max-w-3xl mb-8">
            <h2 className="font-headline-lg text-headline-lg text-[#3F2512] mb-2">
              More Than Prints. We Preserve Your Memories.
            </h2>
            <p className="font-body-md text-body-md text-[#6B4B2E]">
              At Memories 9, we believe every photograph deserves to be treasured. We transform meaningful moments into beautifully crafted keepsakes through printing excellence, premium materials and attention to detail.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: 'support_agent', title: '24/7 Customer Care', desc: 'Always Here When You Need Us.' },
              { icon: 'workspace_premium', title: 'Premium Quality', desc: 'Luxury Products, Exceptional Standards.' },
              { icon: 'wood_frame', title: 'Fine Wood Craft', desc: 'Beautiful Frames, Built to Last.' },
              { icon: 'brush', title: 'Perfect Paint Finish', desc: 'Elegant Coating, Lasting Beauty.' },
            ].map((item) => {
              const isOpen = activeAboutCard === item.title;
              return (
                <div
                  key={item.title}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isOpen}
                  onClick={() => setActiveAboutCard((prev) => (prev === item.title ? null : item.title))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveAboutCard((prev) => (prev === item.title ? null : item.title));
                    }
                  }}
                  className={`rounded-xl bg-[#FBF8F3]/75 backdrop-blur-md border border-[#B88846]/50 p-6 flex flex-col items-start shadow-[0_8px_32px_rgba(184,136,70,0.18)] hover:shadow-[0_14px_38px_rgba(184,136,70,0.34)] transition-all duration-300 ${
                    isOpen ? 'is-open' : ''
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-[#F3E6D3]/90 border border-[#B88846]/60 flex items-center justify-center text-[#B88846] mb-4 shadow-sm">
                    <Icon name={item.icon} />
                  </div>
                  <span className="about-card-cue" aria-hidden="true">
                    <Icon name="expand_more" className="w-4 h-4" />
                  </span>
                  <h3 className="font-headline-sm text-headline-sm text-[#3F2512]">{item.title}</h3>
                  <div className="about-card-content">
                    <div>
                      <p className="font-body-sm text-body-sm text-[#6B4B2E]">{item.desc}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Shop by Occasions */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12" id="occasions">
        <div className="max-w-3xl mb-8">
          <h2 className="font-headline-lg text-headline-lg text-[#3F2512] mb-2">Shop by Occasions</h2>
          <p className="font-body-md text-body-md text-[#6B4B2E]">
            Every occasion deserves to be remembered. Explore our photography collections and preserve every special milestone.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {OCCASIONS.map((occ) => (
            <Link
              key={occ.title}
              className="group relative overflow-hidden rounded-xl border border-[#E8DAC7] block aspect-[16/10]"
              to={`/shop?occasion=${occ.slug}`}
            >
              <img
                src={occ.img}
                alt={occ.alt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1712]/85 via-[#1E1712]/35 to-transparent group-hover:from-[#3F2512]/85 transition-colors duration-300" />
              <div className="absolute inset-0 bg-[#B88846]/0 group-hover:bg-[#B88846]/15 transition-colors duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-3">
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-white mb-1">{occ.title}</h3>
                  <p className="font-body-sm text-body-sm text-[#F3E6D3]">{occ.desc}</p>
                </div>
                <span className="w-9 h-9 rounded-full bg-white/15 border border-white/30 text-white flex items-center justify-center flex-shrink-0 group-hover:bg-[#B88846] group-hover:border-[#B88846] group-hover:translate-x-1 transition-all duration-300">
                  <Icon name="arrow_forward" className="text-lg" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            className="inline-flex items-center gap-2 bg-[#B88846] text-white font-label-lg text-label-lg px-7 py-3 rounded-lg hover:bg-[#3F2512] transition-colors"
            to="/collections"
          >
            Explore All Occasions →
          </Link>
        </div>
      </section>

      {/* Product Collections Grid */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10" id="collections">
        <div className="mb-8">
          <h2 className="font-headline-lg text-headline-lg text-[#3F2512]">
            Find the Perfect Way to Preserve Your Memories.
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-6 m9-perfect-grid">
          {[
            {
              title: 'PHOTO FRAMES',
              desc: 'Frame the moments that mean the most.',
              img: './images/hq-product-03-12-x-18-wooden-photo-frame.jpg',
              pos: '50% 50%',
              to: '/shop?cat=Frames',
            },
            {
              title: 'PHOTO CALENDARS',
              desc: 'Make every month a memory worth remembering.',
              img: './images/hq-product-10-6-page-calendar.jpg',
              pos: '50% 72%',
              to: '/shop?cat=Calendars',
            },
            {
              title: 'PREMIUM ALBUMS',
              desc: 'Turn your favourite photographs into timeless albums.',
              img: './images/hq-product-13-a3-premium-album.jpg',
              pos: '50% 42%',
              to: '/shop?cat=Albums',
            },
            {
              title: 'PHOTO PRINTS',
              desc: 'Bring your photographs to life with premium-quality prints.',
              img: './images/hq-product-07-20-polaroid-photos.jpg',
              pos: '50% 35%',
              to: '/shop?q=prints',
            },
          ].map((col) => (
            <Link
              key={col.title}
              className="group bg-[#FFFFFF] border border-[#E8DAC7] rounded-xl p-5 flex flex-col hover:border-[#B88846] transition-colors"
              to={col.to}
            >
              <div className="overflow-hidden rounded-lg mb-4 aspect-[4/3] bg-surface-container-low">
                <img
                  src={col.img}
                  alt={col.title}
                  decoding="async"
                  style={{ objectPosition: col.pos }}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <h3 className="font-headline-sm text-headline-sm text-[#3F2512] mb-1">{col.title}</h3>
              <p className="font-body-sm text-body-sm text-[#6B4B2E]">{col.desc}</p>
            </Link>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-center gap-3">
          <Link
            aria-label="Explore All Products"
            className="w-16 h-16 rounded-full bg-[#B88846] text-white flex items-center justify-center shadow-[0_6px_20px_rgba(184,136,70,0.35)] hover:bg-[#3F2512] hover:scale-105 transition-all duration-300"
            to="/shop"
          >
            <Icon name="arrow_forward" className="text-2xl" />
          </Link>
          <span className="font-label-lg text-label-lg text-[#3F2512]">Explore All Products</span>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10" id="newest-arrivals">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            New Arrivals – Beautifully Made for Your Memories.
          </h2>
          <Link
            className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary hover:underline shrink-0"
            to="/shop"
          >
            View All New Arrivals →
          </Link>
        </div>
        <ProductGrid
          products={newestArrivals}
          className="m9-product-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5"
        />
      </section>

      {/* Experience the Art of Preserving Memories */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12" id="journey">
        <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 relative">
            <div className="rounded-xl overflow-hidden border border-outline-variant aspect-[4/3]">
              <img
                src="./images/hq-product-25-suitcase-type-album.jpg"
                alt="An open Memories 9 suitcase-style photo album with a premium green cover"
                style={{ objectPosition: '50% 45%' }}
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden sm:block absolute -bottom-5 -right-4 w-44 h-32 rounded-xl overflow-hidden border-2 border-surface-container-lowest shadow-md">
              <img
                src="./images/hq-product-19-hardcover-album.jpg"
                alt="Memories 9 hardcover album with gold foil tree emblem"
                style={{ objectPosition: '50% 40%' }}
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-4">
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-4">
              Experience the Art of Preserving Memories.
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mb-8">
              From the moment you select your favourite photographs to the final beautifully crafted product, every detail matters. At Memories 9, we bring together quality materials, thoughtful design and printing excellence to preserve the memories you treasure.
            </p>
            <div className="space-y-5 mb-8">
              {[
                {
                  icon: 'diamond',
                  title: 'Premium Collections',
                  desc: 'Beautifully curated photography products.',
                },
                {
                  icon: 'layers',
                  title: 'Quality and Craftsmanship',
                  desc: 'Attention to detail in printing, finishing and product presentation.',
                },
                {
                  icon: 'local_shipping',
                  title: 'Faster Delivery',
                  desc: 'A customer-focused experience from order placement to delivery.',
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-surface-container-highest border border-outline-variant flex items-center justify-center text-primary flex-shrink-0">
                    <Icon name={item.icon} />
                  </div>
                  <div>
                    <h3 className="font-title-md text-title-md text-on-surface">{item.title}</h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              className="bg-primary-container text-on-primary font-label-lg text-label-lg px-6 py-3 rounded-lg inline-flex items-center gap-2 hover:bg-primary transition-colors"
              to="/about"
            >
              Discover Our Story
              <Icon name="arrow_forward" className="text-base" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Marquee */}
      <section className="w-full py-12 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mb-8">
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Stories That Make Us Smile.
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Real experiences. Beautiful memories. Happy customers.
          </p>
        </div>

        <div className="marquee-wrapper space-y-5">
          {[
            { items: TESTIMONIALS_TOP, cls: 'animate-marquee-left' },
            { items: TESTIMONIALS_BOTTOM, cls: 'animate-marquee-right' },
          ].map((row, rIdx) => (
            <div key={rIdx} className={`${row.cls} gap-5 px-4`}>
              {[...row.items, ...row.items].map((t, idx) => (
                <div
                  key={`${t.name}-${idx}`}
                  className="w-80 flex-shrink-0 bg-surface-container-lowest border border-outline-variant rounded-xl p-5"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="w-11 h-11 rounded-full object-cover border border-outline-variant"
                    />
                    <div>
                      <p className="font-title-md text-title-md text-on-surface">{t.name}</p>
                      <div className="flex text-primary-container text-sm">
                        {[0, 1, 2, 3, 4].map((star) => (
                          <Icon key={star} name="star" filled className="text-base" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{t.quote}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
