import React, { useEffect, useRef, useState } from 'react';
import ExperienceSelectionCards from '../components/ExperienceSelectionCards';
import SiteFooter from '../components/SiteFooter';
import { prefetchAuthVideo } from '../components/AuthLayout';
import { useSharedCustomerProfile } from '../shared/customerProfileStore';
import CustomerAvatar from '../dashboard/components/CustomerAvatar';

const HERO_SLIDES = [
  {
    eyebrow: 'MORE THAN PHOTOGRAPHY',
    headlineLines: ['One Vision.', 'Countless Memories.'],
    description:
      'Discover our world of photography and event experiences, where every occasion gets its own story.',
    primaryCta: 'Discover Memories 9',
    secondaryCta: 'Book Your Event',
  },
  {
    eyebrow: 'THE ART OF PRESERVING MEMORIES',
    headlineLines: ['Every Moment', 'Deserves to Be Remembered.'],
    description:
      'From timeless wedding traditions to unforgettable celebrations, we capture the emotions that make every moment last forever.',
    primaryCta: 'Explore Our Work',
    secondaryCta: 'Book Your Event',
  },
  {
    eyebrow: 'LOVE • CONNECTION • STORYTELLING',
    headlineLines: ['Your Story.', 'Our Perspective.'],
    description:
      'Every love story has its own magic. We turn your beautiful moments into timeless visual experiences.',
    primaryCta: 'Explore Our Work',
    secondaryCta: 'Book Your Event',
  },
  {
    eyebrow: 'CELEBRATING NEW BEGINNINGS',
    headlineLines: ["Life's Most", 'Beautiful Chapters.'],
    description:
      'From the anticipation of a new beginning to the joy of family, preserve the milestones that mean everything.',
    primaryCta: 'Explore Our Work',
    secondaryCta: 'Book Your Event',
  },
  {
    eyebrow: 'FAMILY • TRADITION • CELEBRATION',
    headlineLines: ['Together Is Where', 'Memories Begin.'],
    description:
      'From intimate family gatherings to grand celebrations, we capture the happiness that brings everyone together.',
    primaryCta: 'Explore Our Work',
    secondaryCta: 'Book Your Event',
  },
];

const HERO_IMAGES = [
  {
    src: './images/hero/hero-ballroom-v2.jpg',
    alt: 'Grand chandelier ballroom backdrop featuring Memories 9 wedding, birthday, graduation, maternity, family, corporate, and festival photo cards',
  },
  {
    src: './images/hero/hero-1.jpg',
    alt: 'Bride and groom smiling together under a floral wedding mandap illuminated by warm fairy lights',
  },
  {
    src: './images/hero/hero-2.jpg',
    alt: 'Couple holding hands in a romantic pre-wedding portrait overlooking a lake at sunset',
  },
  {
    src: './images/hero/hero-3.jpg',
    alt: 'Expecting mother in a flowing maroon dress during a golden-hour outdoor maternity portrait',
  },
  {
    src: './images/hero/hero-4.jpg',
    alt: 'Multi-generational family laughing and celebrating together at a festive courtyard dinner',
  },
];

const PLACEHOLDER_TESTIMONIALS = [
  {
    initial: 'A',
    name: 'Aarav & Meera (Placeholder)',
    location: 'Udaipur · Wedding Coverage',
    quote:
      '"Every candid moment from our three-day celebration was captured with warmth and grace. Our heirloom linen album feels timeless."',
  },
  {
    initial: 'P',
    name: 'Priya Nair (Placeholder)',
    location: 'New Delhi · Family & Prints',
    quote:
      '"We turned old family photographs into framed archival prints and a custom calendar. The print quality and colour depth are remarkable."',
  },
  {
    initial: 'R',
    name: 'Rohan Kulkarni (Placeholder)',
    location: 'Mumbai · Corporate & Events',
    quote:
      '"Professional from the first enquiry to final delivery. Having one trusted studio since 2001 makes every milestone effortless."',
  },
  {
    initial: 'S',
    name: 'Sneha & Vikram (Placeholder)',
    location: 'Jaipur · Maternity & Newborn',
    quote:
      '"The studio team made us feel completely at ease during our maternity and newborn sessions. Every portrait is a treasure."',
  },
  {
    initial: 'K',
    name: 'Kavita Deshmukh (Placeholder)',
    location: 'Pune · Heirloom Albums',
    quote:
      '"Our parents’ 50th anniversary album was handcrafted with such care. The linen binding and gold embossing exceeded expectations."',
  },
  {
    initial: 'D',
    name: 'Devansh Patel (Placeholder)',
    location: 'Ahmedabad · Family Celebrations',
    quote:
      '"From booking to receiving our keepsake box, the experience was seamless. Truly a studio that understands family memories."',
  },
];

export default function LandingPage({
  isAuthenticated = false,
  userEmail = '',
  onNavigateLogin,
  onOpenDashboard,
  onSignOut,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [firstImageLoaded, setFirstImageLoaded] = useState(false);
  const [testimonialDirection, setTestimonialDirection] = useState('left');
  const [testimonialPaused, setTestimonialPaused] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const testimonialTouchX = React.useRef(null);
  const profileWrapRef = useRef(null);
  const profileCloseTimerRef = useRef(null);
  const { profile } = useSharedCustomerProfile();

  useEffect(() => {
    const onDocClick = (e) => {
      if (profileWrapRef.current && !profileWrapRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
      clearTimeout(profileCloseTimerRef.current);
    };
  }, []);

  const openProfileMenu = () => {
    clearTimeout(profileCloseTimerRef.current);
    setProfileMenuOpen(true);
  };

  const scheduleCloseProfileMenu = () => {
    clearTimeout(profileCloseTimerRef.current);
    profileCloseTimerRef.current = setTimeout(() => setProfileMenuOpen(false), 160);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const handleTestimonialDirection = (dir) => {
    setTestimonialPaused(false);
    setTestimonialDirection(dir);
  };

  return (
    <div className="min-h-screen flex flex-col bg-soft-cream-ivory text-dark-roast-charcoal font-body">
      <main className="flex-1">
        {/* 1. Full-Bleed Immersive Hero Section (with blended Header) */}
        <section
          aria-label="Memories 9 Showcase"
          className="relative w-full min-h-[100svh] sm:min-h-[600px] lg:min-h-screen flex flex-col overflow-hidden bg-deep-espresso-brown"
        >
          {/* Crossfading Background Images */}
          {HERO_IMAGES.map((img, idx) => (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              onLoad={idx === 0 ? () => setFirstImageLoaded(true) : undefined}
              className={`absolute inset-0 w-full h-full object-cover object-[75%_center] sm:object-center [backface-visibility:hidden] transition-opacity duration-[1200ms] ease-[cubic-bezier(0.4,0,0.2,1)] ${idx === currentIndex ? 'opacity-100 hero-ken-burns' : 'opacity-0'
                }`}
            />
          ))}

          {/* Subtle Neutral Black Overlay (left text scrim only; clear on right) */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.6)_0%,rgba(0,0,0,0.25)_35%,transparent_60%)]" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent" />
          <div className="sm:hidden absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

          {/* Previous / Next Hero Slide Buttons */}
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => setCurrentIndex((prev) => (prev - 1 + HERO_IMAGES.length) % HERO_IMAGES.length)}
            className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-dark-roast-charcoal/55 backdrop-blur-md border border-warm-champagne-beige/35 text-pure-white hover:border-antique-ochre-gold hover:text-antique-ochre-gold hover:bg-dark-roast-charcoal/80 items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">chevron_left</span>
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setCurrentIndex((prev) => (prev + 1) % HERO_IMAGES.length)}
            className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-dark-roast-charcoal/55 backdrop-blur-md border border-warm-champagne-beige/35 text-pure-white hover:border-antique-ochre-gold hover:text-antique-ochre-gold hover:bg-dark-roast-charcoal/80 items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">chevron_right</span>
          </button>

          {/* Blended Top Navigation */}
          <header className="relative z-30 w-full">
            <div className="max-w-7xl lg:max-w-none mx-auto lg:mx-0 px-5 sm:px-8 lg:px-12 pt-5 sm:pt-6 pb-2 flex items-center justify-between gap-4 sm:gap-6">
              <a
                href="#top"
                onClick={(e) => e.preventDefault()}
                className="flex flex-col items-start sm:inline-flex sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 outline-none shrink-0"
              >
                <span className="font-brand text-brand-script-mobile sm:text-[42px] sm:leading-[48px] text-antique-ochre-gold drop-shadow-sm whitespace-nowrap leading-none">
                  Memories 9
                </span>
                <span className="font-body text-[11px] sm:text-label-md text-warm-champagne-beige/90 whitespace-nowrap">
                  Since 2001
                </span>
              </a>

              <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                <a
                  href="mailto:care@memories9.com"
                  aria-label="Email Memories 9"
                  title="Email: care@memories9.com"
                  className="w-10 h-10 rounded-full bg-dark-roast-charcoal/55 backdrop-blur-md border border-warm-champagne-beige/30 text-warm-champagne-beige hover:border-antique-ochre-gold hover:text-antique-ochre-gold hover:bg-dark-roast-charcoal/80 flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    mail
                  </span>
                </a>

                <a
                  href="https://wa.me/919876543210"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Chat on WhatsApp"
                  title="WhatsApp: +91 98765 43210"
                  className="w-10 h-10 rounded-full bg-dark-roast-charcoal/55 backdrop-blur-md border border-warm-champagne-beige/30 text-warm-champagne-beige hover:border-antique-ochre-gold hover:text-[#25D366] hover:bg-dark-roast-charcoal/80 flex items-center justify-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-[19px] h-[19px] fill-current"
                    aria-hidden="true"
                  >
                    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.11.55 4.17 1.6 5.98L0 24l6.23-1.63a11.94 11.94 0 0 0 5.83 1.49h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.24-6.2-3.51-8.42ZM12.07 21.84h-.01a9.9 9.9 0 0 1-5.05-1.38l-.36-.22-3.7.97.99-3.61-.24-.37a9.89 9.89 0 0 1-1.52-5.27c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.92 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.11 3.22 5.11 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                  </svg>
                </a>

                {isAuthenticated ? (
                  <div
                    ref={profileWrapRef}
                    className="relative"
                    onMouseEnter={openProfileMenu}
                    onMouseLeave={scheduleCloseProfileMenu}
                  >
                    <button
                      type="button"
                      aria-label="Account profile"
                      aria-expanded={profileMenuOpen}
                      aria-haspopup="menu"
                      onClick={() => setProfileMenuOpen((v) => !v)}
                      className="flex items-center gap-2 h-10 pl-1 pr-3 rounded-full bg-dark-roast-charcoal/70 backdrop-blur-md border border-antique-ochre-gold/65 text-pure-white hover:border-antique-ochre-gold hover:bg-dark-roast-charcoal/90 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
                    >
                      <CustomerAvatar
                        src=""
                        name={profile.fullName || userEmail || 'Customer'}
                        sizeClass="w-8 h-8"
                        textSizeClass="text-[12px]"
                      />
                      <span className="hidden sm:inline font-body text-[13px] font-semibold tracking-wide max-w-[120px] truncate">
                        {(profile.fullName || 'Account').trim().split(/\s+/)[0]}
                      </span>
                      <span className="material-symbols-outlined text-[18px] text-antique-ochre-gold" aria-hidden="true">
                        expand_more
                      </span>
                    </button>

                    {profileMenuOpen && (
                      <div
                        role="menu"
                        aria-label="Account options"
                        className="absolute right-0 top-[calc(100%+10px)] w-60 max-w-[calc(100vw-2rem)] rounded-2xl bg-pure-white text-dark-roast-charcoal border border-border-beige shadow-xl z-50 overflow-hidden text-left"
                      >
                        <div className="px-4 py-3.5 border-b border-border-beige/70">
                          <p className="text-[14px] font-semibold text-dark-roast-charcoal truncate">
                            {profile.fullName || 'Welcome back'}
                          </p>
                          <p className="text-[12px] text-secondary-text break-all mt-0.5">
                            {userEmail || profile.email || 'Signed in to Memories 9'}
                          </p>
                        </div>

                        <div className="p-1.5 flex flex-col gap-0.5">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              onOpenDashboard?.('overview');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-dark-roast-charcoal hover:bg-soft-cream-ivory hover:text-antique-ochre-gold transition-colors cursor-pointer text-left"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              space_dashboard
                            </span>
                            <span>User Dashboard</span>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              onOpenDashboard?.('profile');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-dark-roast-charcoal hover:bg-soft-cream-ivory hover:text-antique-ochre-gold transition-colors cursor-pointer text-left"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              person
                            </span>
                            <span>My Profile</span>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setProfileMenuOpen(false);
                              onSignOut?.();
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              logout
                            </span>
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onMouseEnter={prefetchAuthVideo}
                    onFocus={prefetchAuthVideo}
                    onClick={() => onNavigateLogin && onNavigateLogin(null)}
                    className="h-10 px-4 sm:px-5 rounded-full bg-dark-roast-charcoal/65 backdrop-blur-md border border-antique-ochre-gold/65 text-pure-white hover:bg-antique-ochre-gold hover:text-dark-roast-charcoal hover:border-antique-ochre-gold font-body text-[13px] font-semibold tracking-wide whitespace-nowrap flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold"
                  >
                    Sign In
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Stationary Foreground Content & Business Stats */}
          <div className="relative z-10 flex-1 max-w-7xl lg:max-w-none w-full mx-auto lg:mx-0 px-5 sm:px-8 lg:px-12 pt-6 pb-5 sm:py-14 flex flex-col justify-end sm:justify-between">
            <div
              key={firstImageLoaded ? currentIndex : 'loading'}
              className={`max-w-[700px] mt-auto mb-1 sm:my-auto pt-4 pb-2 sm:py-4 flex flex-col gap-3 sm:gap-5 transition-opacity duration-200 ${firstImageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
            >
              <p className="hero-text-eyebrow font-body text-[11px] sm:text-[12px] lg:text-[13px] font-medium uppercase tracking-[2px] text-antique-ochre-gold">
                {HERO_SLIDES[currentIndex].eyebrow}
              </p>

              <h1
                aria-label={HERO_SLIDES[currentIndex].headlineLines.join(' ')}
                className="font-display text-[38px] sm:text-[46px] lg:text-[58px] leading-[1.08] font-semibold text-pure-white text-balance"
              >
                {(() => {
                  const accentWords = new Set(['Remembered.', 'Perspective.', 'Beautiful', 'Memories', 'Countless']);
                  let wordCounter = 0;
                  return HERO_SLIDES[currentIndex].headlineLines.map((line) => (
                    <span key={line} className="block" aria-hidden="true">
                      {line.split(' ').map((word, wIdx, arr) => {
                        const delay = wordCounter * 70;
                        wordCounter += 1;
                        const isAccent = accentWords.has(word);
                        return (
                          <span
                            key={`${word}-${wIdx}`}
                            className="inline-block hero-focus-word"
                            style={{ '--word-delay': `${delay}ms` }}
                          >
                            {isAccent ? (
                              <span className="bg-gradient-to-r from-[#fff9d6] via-[#f4c430] to-[#9e7312] bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(244,196,48,0.35)]">
                                {word}
                              </span>
                            ) : (
                              word
                            )}
                            {wIdx < arr.length - 1 ? '\u00A0' : ''}
                          </span>
                        );
                      })}
                    </span>
                  ));
                })()}
              </h1>

              <p
                className="hero-focus-sub font-body text-[15px] leading-[1.55] sm:text-body-lg lg:text-[18px] sm:leading-[1.6] text-pure-white/90 sm:text-warm-champagne-beige/90 max-w-[330px] sm:max-w-[540px] text-pretty"
                style={{
                  '--sub-delay': `${HERO_SLIDES[currentIndex].headlineLines.join(' ').split(' ').length * 70 + 250}ms`,
                }}
              >
                {HERO_SLIDES[currentIndex].description}
              </p>

              <div className="pt-2">
                <a
                  href="#choose-experience"
                  className="hero-focus-cta inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-dark-roast-charcoal/55 backdrop-blur-md border border-antique-ochre-gold/75 text-[13px] font-semibold text-pure-white hover:border-antique-ochre-gold sm:px-0 sm:py-0 sm:rounded-none sm:bg-transparent sm:backdrop-blur-none sm:border-0 sm:text-label-md sm:text-pure-white/90 sm:hover:text-pure-white transition-colors duration-200"
                >
                  <span>Scroll down</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    keyboard_double_arrow_down
                  </span>
                </a>
              </div>
            </div>

            <div className="mt-2 sm:mt-0 pt-2 sm:pt-5 grid grid-cols-[auto_1px_minmax(0,1fr)_1px_minmax(0,1fr)] sm:flex sm:flex-wrap items-center gap-3 sm:gap-8">
              <div className="min-w-0">
                <p className="font-headline text-[20px] leading-[24px] font-semibold sm:font-normal sm:text-headline-md text-pure-white tabular-nums">2001</p>
                <p className="font-body text-[9.5px] leading-[13px] sm:text-label-sm text-warm-champagne-beige uppercase tracking-wider mt-0.5 sm:mt-0">
                  Established
                </p>
              </div>
              <span aria-hidden="true" className="w-px h-9 sm:h-11 bg-antique-ochre-gold/80 shrink-0" />
              <div className="min-w-0">
                <p className="font-headline text-[20px] leading-[24px] font-semibold sm:font-normal sm:text-headline-md text-pure-white tabular-nums">2 Lakh+</p>
                <p className="font-body text-[9.5px] leading-[13px] sm:text-label-sm text-warm-champagne-beige uppercase tracking-wider mt-0.5 sm:mt-0">
                  Customers Worldwide
                </p>
              </div>
              <span aria-hidden="true" className="w-px h-9 sm:h-11 bg-antique-ochre-gold/80 shrink-0" />
              <div className="min-w-0">
                <p className="font-headline text-[20px] leading-[24px] font-semibold sm:font-normal sm:text-headline-md text-pure-white tabular-nums">25+ Years</p>
                <p className="font-body text-[9.5px] leading-[13px] sm:text-label-sm text-warm-champagne-beige uppercase tracking-wider mt-0.5 sm:mt-0">
                  Photography &amp; Print Craft
                </p>
              </div>
            </div>

            {/* Interactive Hero Carousel Dots */}
            <div className="mt-4 sm:mt-5 flex justify-center">
              <div
                role="tablist"
                aria-label="Hero showcase slides"
                className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15"
              >
              {HERO_IMAGES.map((img, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={img.src}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show slide ${idx + 1}: ${HERO_SLIDES[idx].headlineLines.join(' ')}`}
                    onClick={() => setCurrentIndex(idx)}
                    className="p-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded-full"
                  >
                    <span
                      className={`block h-3 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-9 bg-[#F4C430] shadow-[0_0_12px_rgba(244,196,48,0.8)]'
                          : 'w-3 bg-white/85 hover:bg-white'
                      }`}
                    />
                  </button>
                );
              })}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Main Service Sections (Full-Background Rectangular Image Cards) */}
        <section id="choose-experience" aria-label="Choose Your Experience" className="max-w-7xl lg:max-w-none mx-auto lg:mx-0 px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
          <ExperienceSelectionCards onSelect={onNavigateLogin} />
        </section>

        {/* 3. Storytelling Section (Experience The Journey) */}
        <section aria-label="Experience The Journey" className="w-full bg-pure-white py-12 sm:py-16">
          <div className="max-w-7xl lg:max-w-none mx-auto lg:mx-0 px-4 sm:px-8 lg:px-12 flex flex-col gap-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal">
                Experience The Journey
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-6 rounded-lg overflow-hidden border border-soft-sand-beige">
                <img
                  src="./images/experience-journey.jpg"
                  alt="Hands holding archival printed photographs beside a linen-bound Memories photo album"
                  className="w-full h-[300px] sm:h-[380px] object-cover"
                />
              </div>

              <div className="lg:col-span-6 flex flex-col gap-5">
                <h3 className="font-headline text-headline-md text-dark-roast-charcoal">
                  Where Every Detail Tells a Story
                </h3>
                <p className="font-body text-body-md text-warm-chestnut-brown text-pretty">
                  Since 2001, Memories 9 has been preserving life&apos;s most meaningful celebrations and everyday photographs into enduring heirlooms.
                </p>
                <p className="font-body text-body-md text-warm-chestnut-brown text-pretty">
                  From full-scale event photography to handcrafted linen albums, custom frames, and archival prints, every keepsake is crafted with care for families worldwide.
                </p>

                <div className="grid grid-cols-3 gap-2.5 sm:gap-4 pt-2 items-stretch">
                  {[
                    { value: '2001', label: 'Established' },
                    { value: '2 Lakh+', label: 'Customers Worldwide' },
                    { value: '25+', label: 'Years of Craft' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="group relative overflow-hidden flex flex-col items-center justify-center rounded-xl sm:rounded-lg px-2 py-3.5 sm:p-4 text-center border border-antique-ochre-gold/45 sm:border-soft-sand-beige bg-gradient-to-b from-warm-champagne-beige/95 via-warm-champagne-beige/65 to-pure-white sm:bg-none sm:bg-warm-champagne-beige/60 shadow-[0_8px_20px_-8px_rgba(184,136,70,0.32)] sm:shadow-none transition-all duration-300 ease-out sm:hover:-translate-y-1.5 hover:border-antique-ochre-gold hover:bg-warm-champagne-beige hover:shadow-[0_14px_30px_-10px_rgba(184,136,70,0.35)] active:scale-[0.98] sm:active:scale-100"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-antique-ochre-gold via-warm-champagne-beige to-antique-ochre-gold scale-x-100 sm:scale-x-0 sm:group-hover:scale-x-100 origin-center transition-transform duration-300 ease-out"
                      />
                      <p className="font-headline text-[19px] leading-tight whitespace-nowrap sm:text-headline-md font-bold sm:font-semibold text-deep-espresso-brown tabular-nums transition-all duration-300 sm:group-hover:scale-105 group-hover:text-gold-deep">
                        {stat.value}
                      </p>
                      <p className="font-body text-[11px] leading-[1.3] sm:text-label-sm text-warm-chestnut-brown mt-1.5 sm:mt-1 transition-colors duration-300 group-hover:text-deep-espresso-brown">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end pt-1">
                  <a
                    href="/products/#/about?section=story"
                    aria-label="Read The Story Behind Memories 9"
                    className="group inline-flex items-center gap-1.5 font-body text-label-md font-semibold text-gold-deep hover:text-antique-ochre-gold hover:underline transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded"
                  >
                    <span>Memories 9 · Since 2001</span>
                    <span
                      className="material-symbols-outlined text-title-md transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    >
                      arrow_forward
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Testimonials Section */}
        <section
          aria-label="Testimonials"
          className="max-w-7xl lg:max-w-none mx-auto lg:mx-0 px-4 sm:px-8 lg:px-12 py-12 sm:py-16 flex flex-col gap-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal">
                Testimonials
              </h2>
              <span className="font-body text-label-md text-gold-deep">
                Trusted by 2 Lakh+ customers worldwide (Placeholder Reviews)
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Scroll testimonials left"
                aria-pressed={testimonialDirection === 'left'}
                onClick={() => handleTestimonialDirection('left')}
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold ${
                  testimonialDirection === 'left'
                    ? 'bg-antique-ochre-gold border-antique-ochre-gold text-pure-white'
                    : 'bg-pure-white border-soft-sand-beige text-deep-espresso-brown hover:bg-warm-champagne-beige'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <button
                type="button"
                aria-label="Scroll testimonials right"
                aria-pressed={testimonialDirection === 'right'}
                onClick={() => handleTestimonialDirection('right')}
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold ${
                  testimonialDirection === 'right'
                    ? 'bg-antique-ochre-gold border-antique-ochre-gold text-pure-white'
                    : 'bg-pure-white border-soft-sand-beige text-deep-espresso-brown hover:bg-warm-champagne-beige'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>

          <div
            className="bg-pure-white border border-soft-sand-beige rounded-lg overflow-hidden"
            onMouseEnter={() => setTestimonialPaused(true)}
            onMouseLeave={() => setTestimonialPaused(false)}
            onTouchStart={(e) => {
              testimonialTouchX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (testimonialTouchX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? testimonialTouchX.current;
              const diff = testimonialTouchX.current - endX;
              if (Math.abs(diff) > 40) {
                handleTestimonialDirection(diff > 0 ? 'left' : 'right');
              }
              testimonialTouchX.current = null;
            }}
          >
            <div
              className="testimonial-marquee"
              style={{
                animationPlayState: testimonialPaused ? 'paused' : 'running',
                animationDirection: testimonialDirection === 'left' ? 'reverse' : 'normal',
              }}
            >
              {[...PLACEHOLDER_TESTIMONIALS, ...PLACEHOLDER_TESTIMONIALS].map((item, idx) => (
                <article
                  key={`${item.name}-${idx}`}
                  className="w-[300px] sm:w-[360px] md:w-[400px] shrink-0 p-6 sm:p-8 flex flex-col justify-between gap-6 border-r border-soft-sand-beige"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-1 text-antique-ochre-gold" aria-label="5 out of 5 stars">
                      {[0, 1, 2, 3, 4].map((star) => (
                        <svg
                          key={star}
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="w-4 h-4"
                          aria-hidden="true"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <p className="font-body text-body-md text-warm-chestnut-brown italic text-pretty leading-relaxed">
                      {item.quote}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <span className="w-10 h-10 rounded-full bg-deep-espresso-brown text-pure-white font-body text-label-lg flex items-center justify-center shrink-0">
                      {item.initial}
                    </span>
                    <div className="min-w-0">
                      <p className="font-body text-label-lg text-dark-roast-charcoal truncate">{item.name}</p>
                      <p className="font-body text-body-sm text-warm-chestnut-brown truncate">{item.location}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
