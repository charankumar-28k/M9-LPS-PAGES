import React, { useEffect, useState } from 'react';
import ExperienceSelectionCards from '../components/ExperienceSelectionCards';

const HERO_IMAGES = [
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrCfZbiQcAS6-The90Bdek9IiI2MHBDN1pVgeQbXHuTehnCSsvGC3kHNOuGSlASkekwVFxZeTqlJbchYrklqM76laVTqmp76wUKmUbvrDcXsKB4nB-lRl3teIRzcQ_Xo3saCNjMw9tFCfCH3WYp2TUIujlYzf91_gGUlHZKfe-7W3ng3NjqIgglUpwwOw5JknCrVE-lUlHEvQRioK3ppe36foimY0IF8Fh7lUpGwBk4Yy3aPg-GCryqn8VNzsxzK',
    alt: 'Multi-generational family sharing a warm candid moment in golden hour sunlight',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrBB7GXRwQInB5L97oE1FkDvAMixo7G8HGPHoV2bCCipqeJXQs_LNKona6Wu8I9noAtRMeiBQK5CEiQ0q_InDbG7oAudVZi5QQNkX_67vYQlWMEp4tWN5oQ5SK1cxBg1Wtt-5DpxU8WAh-COpHBtNmI3Et4Ui5sGpzTFP9RsYYX4bDnOHVpWwMXwJ28zUSPwaVjxxfMicGq3Gl-dY001UWnjTKjflUDBPDl-63m3GfxQ_2W897MHERPJJikvpxg8CQ',
    alt: 'Editorial wedding photography of a couple walking through a sunlit courtyard',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrDEJnqJCmxg-YHDFM-NVDoYlEMEsl5236BNgf3m86X8BwYCVDhQqGHS_FPcLGcQJ32-rFIOoEqEoX7_2bzm3B5TiLz3rSCQ4PsIuGPGCCTKb3zHjqoe82p0Kp6iycsVytqOGTdQOO6_Y1LHwM_mdLWOlE-AF6_IITUhlrNCZ55Zbm_UFMW8Y1QZIOXOW9jgcnLSbNO6ae45gEsjZplMmmovTHJ-Mg4ydqcNW41zPUDBvWZAlJWuvaKBGjI-kjv-sm0d',
    alt: 'Handcrafted linen photo album, wooden photo frames, and custom desk photo calendar',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrAXIm2rqCnI3JRLLh8sP9VzVeK11YkW-_eavsRPnxM8BBSYKEwY0t-7GOLBOQlVYQSneM6e8wrLQA6kdYpKVWgRVTW0dFwfYJjgQo5g-PaRVFgoeZBEfRAE4Plr8XSa_EU7HAzpa-VJxbtJj0_go2LggqNhK3yY6VgTcS0eAN6CX4r_68Xbv2eSj_B2OrkljMRNEOSL9IrX3RnW3OJqmeKkaxXqPv78rwkon_AylFFiHhTB2Ef3NYbrpyzTeCYQfzHW',
    alt: 'Master photography studio artisan inspecting an archival photo print and hand-bound album',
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

export default function LandingPage({ onNavigateLogin }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [testimonialPaused, setTestimonialPaused] = useState(false);
  const testimonialTouchX = React.useRef(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (testimonialPaused) return;
    const tTimer = setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % PLACEHOLDER_TESTIMONIALS.length);
    }, 5500);
    return () => clearInterval(tTimer);
  }, [testimonialPaused]);

  const stepTestimonial = (dir) => {
    setTestimonialIndex(
      (prev) => (prev + dir + PLACEHOLDER_TESTIMONIALS.length) % PLACEHOLDER_TESTIMONIALS.length
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-soft-cream-ivory text-dark-roast-charcoal font-body">
      <main className="flex-1">
        {/* 1. Full-Bleed Immersive Hero Section (with blended Header) */}
        <section
          aria-label="Memories 9 Showcase"
          className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] flex flex-col overflow-hidden bg-deep-espresso-brown"
        >
          {/* Crossfading Background Images */}
          {HERO_IMAGES.map((img, idx) => (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
                idx === currentIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}

          {/* Subtle Dark Translucent Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-dark-roast-charcoal/90 via-dark-roast-charcoal/70 to-dark-roast-charcoal/40" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-dark-roast-charcoal/75 to-transparent" />

          {/* Blended Top Navigation */}
          <header className="relative z-10 w-full">
            <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-5 sm:pt-6 pb-2 flex items-center justify-between gap-4 sm:gap-6">
              <a
                href="#top"
                onClick={(e) => e.preventDefault()}
                className="inline-flex items-baseline gap-2.5 sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold rounded"
              >
                <span className="font-brand text-brand-script-mobile sm:text-[42px] sm:leading-[48px] text-antique-ochre-gold drop-shadow-sm">
                  Memories 9
                </span>
                <span className="font-body text-label-md text-warm-champagne-beige/90">Since 2001</span>
              </a>

              <div className="flex items-center gap-4 shrink-0">
                {/* Top-right Sign In button removed */}
              </div>
            </div>
          </header>

          {/* Stationary Foreground Content & Business Stats */}
          <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-14 flex flex-col justify-between">
            <div className="max-w-2xl my-auto flex flex-col gap-4">
              <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-pure-white text-balance">
                Every Moment Deserves to Be Remembered.
              </h1>
              <p className="font-body text-body-md sm:text-body-lg text-warm-champagne-beige text-pretty max-w-xl">
                From life&apos;s most meaningful celebrations to everyday memories, we help you preserve the moments that matter.
              </p>
            </div>

            <div className="pt-5 border-t border-pure-white/20 flex flex-wrap items-center gap-8 sm:gap-12">
              <div>
                <p className="font-headline text-headline-md text-pure-white tabular-nums">2001</p>
                <p className="font-body text-label-sm text-warm-champagne-beige uppercase tracking-wider">
                  Established
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-md text-pure-white tabular-nums">2 Lakh+</p>
                <p className="font-body text-label-sm text-warm-champagne-beige uppercase tracking-wider">
                  Customers Worldwide
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-md text-pure-white tabular-nums">25+ Years</p>
                <p className="font-body text-label-sm text-warm-champagne-beige uppercase tracking-wider">
                  Photography &amp; Print Craft
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Main Service Sections (Full-Background Rectangular Image Cards) */}
        <section aria-label="Choose Your Experience" className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <ExperienceSelectionCards onSelect={onNavigateLogin} />
        </section>

        {/* 3. Storytelling Section (Experience The Journey) */}
        <section aria-label="Experience The Journey" className="w-full bg-pure-white border-y border-soft-sand-beige py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col gap-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-dark-roast-charcoal">
                Experience The Journey
              </h2>
              <span className="font-body text-label-md text-gold-deep">
                Memories 9 · Since 2001
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-6 rounded-lg overflow-hidden border border-soft-sand-beige">
                <img
                  src="https://lh3.googleusercontent.com/aida/ALJJyrBpvSiRcj1msGetwgxJ06YjLN1gQRHI47gPZpGKst40RLDmBS6oPvfXjzbhE_fzBscTCy0nXDEwgwxerxu8bN-bpcJl1DF5Bc4VCpkFF09720xMK2MtMrdFgoIhIGjYpvz4bV4oa52wUGzlhOKp7dPTPcacq703ewWJrFf0RGTJtcZqjdjSJKIod0ewu3CCRLuKWNz5e5XZDykagnJe_h8Kuhxo0PnWkYulXKgjiOb-cGNTiN7-az_cOlZUOXrE"
                  alt="Hands holding archival printed photographs beside a linen-bound photo album"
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

                <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-2">
                  <div className="bg-warm-champagne-beige/60 border border-soft-sand-beige rounded-md p-4 text-center">
                    <p className="font-headline text-headline-sm sm:text-headline-md text-deep-espresso-brown tabular-nums">
                      2001
                    </p>
                    <p className="font-body text-label-sm text-warm-chestnut-brown mt-1">
                      Established
                    </p>
                  </div>
                  <div className="bg-warm-champagne-beige/60 border border-soft-sand-beige rounded-md p-4 text-center">
                    <p className="font-headline text-headline-sm sm:text-headline-md text-deep-espresso-brown tabular-nums">
                      2 Lakh+
                    </p>
                    <p className="font-body text-label-sm text-warm-chestnut-brown mt-1">
                      Customers Worldwide
                    </p>
                  </div>
                  <div className="bg-warm-champagne-beige/60 border border-soft-sand-beige rounded-md p-4 text-center">
                    <p className="font-headline text-headline-sm sm:text-headline-md text-deep-espresso-brown tabular-nums">
                      25+
                    </p>
                    <p className="font-body text-label-sm text-warm-chestnut-brown mt-1">
                      Years of Craft
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Testimonials Section */}
        <section
          aria-label="Testimonials"
          onMouseEnter={() => setTestimonialPaused(true)}
          onMouseLeave={() => setTestimonialPaused(false)}
          onFocus={() => setTestimonialPaused(true)}
          onBlur={() => setTestimonialPaused(false)}
          className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col gap-8"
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
                aria-label="Previous testimonial"
                onClick={() => stepTestimonial(-1)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-pure-white border border-soft-sand-beige text-deep-espresso-brown hover:bg-warm-champagne-beige focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_left
                </span>
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => stepTestimonial(1)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-pure-white border border-soft-sand-beige text-deep-espresso-brown hover:bg-warm-champagne-beige focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </div>

          <div
            className="bg-pure-white border border-soft-sand-beige rounded-lg overflow-hidden"
            onTouchStart={(e) => {
              testimonialTouchX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (testimonialTouchX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? testimonialTouchX.current;
              const diff = testimonialTouchX.current - endX;
              if (Math.abs(diff) > 40) {
                stepTestimonial(diff > 0 ? 1 : -1);
              }
              testimonialTouchX.current = null;
            }}
          >
            <div
              className="testimonial-marquee"
              style={{
                animationPlayState: testimonialPaused ? 'paused' : 'running',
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

      {/* Restrained Heritage Footer */}
      <footer className="w-full bg-warm-champagne-beige border-t border-soft-sand-beige">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="font-brand text-brand-watermark text-antique-ochre-gold">Memories 9</span>
            <span className="font-body text-body-sm text-warm-chestnut-brown">
              Preserving Life&apos;s Cherished Moments Since 2001
            </span>
          </div>
          <p className="font-body text-label-md text-warm-chestnut-brown">
            Established 2001 · Over 2 Lakh Customers Worldwide
          </p>
        </div>
      </footer>
    </div>
  );
}
