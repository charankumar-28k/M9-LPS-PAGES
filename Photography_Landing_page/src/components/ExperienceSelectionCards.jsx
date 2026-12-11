import React, { useEffect, useState } from 'react';

const EVENT_SLIDESHOW_IMAGES = [
  { src: '/images/events/event-1.png', alt: 'Indian wedding couple showered with flower petals' },
  { src: '/images/events/event-2.jpg', alt: 'Couple portrait by the water with pink lotus flowers' },
  { src: '/images/events/event-3.jpg', alt: 'Traditional celebration portrait with marigold garlands and lamps' },
  { src: '/images/events/event-4.jpg', alt: 'First birthday baby portrait with woodland backdrop' },
  { src: '/images/events/event-5.jpg', alt: 'Maternity couple portrait in traditional attire' },
];

const PRODUCT_SLIDESHOW_IMAGES = [
  { src: '/images/products/product-1.jpg', alt: 'Custom desk photo calendar with family portrait' },
  { src: '/images/products/product-2.jpg', alt: 'Handcrafted green leather keepsake box with instant photo prints' },
  { src: '/images/products/product-3.jpg', alt: 'Gold-foiled linen heirloom photo album on travertine stone' },
  { src: '/images/products/product-4.jpg', alt: 'Personalised oak photo frames with family portraits' },
];

const EXPERIENCES = [
  {
    id: 'event',
    title: 'Book Any Event',
    subtitle: 'Weddings, milestones, portraits & corporate celebrations',
    images: EVENT_SLIDESHOW_IMAGES,
  },
  {
    id: 'products',
    title: 'Any Media to Products',
    subtitle: 'Heirloom albums, framed fine-art prints, calendars & keepsakes',
    images: PRODUCT_SLIDESHOW_IMAGES,
  },
];

export default function ExperienceSelectionCards({
  onSelect,
  highlightedJourney = null,
  showSubtitles = false,
}) {
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => prev + 1);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
      {EXPERIENCES.map((exp) => {
        const activeIdx = slideIndex % exp.images.length;
        const isHighlighted = highlightedJourney === exp.id;

        return (
          <button
            key={exp.id}
            type="button"
            onClick={() => onSelect(exp.id)}
            className={`group relative h-[280px] sm:h-[380px] w-full text-left rounded-lg overflow-hidden border transition-all duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-ochre-gold ${
              isHighlighted
                ? 'border-antique-ochre-gold ring-2 ring-antique-ochre-gold/40 shadow-lg'
                : 'border-soft-sand-beige hover:border-antique-ochre-gold/70'
            }`}
          >
            {exp.images.map((img, idx) => (
              <img
                key={img.src}
                src={img.src}
                alt={img.alt}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                  idx === activeIdx ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}

            <div className="absolute inset-0 bg-gradient-to-t from-dark-roast-charcoal/85 via-dark-roast-charcoal/30 to-transparent" />

            {isHighlighted && (
              <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-antique-ochre-gold text-pure-white font-body text-label-sm shadow-sm">
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  check_circle
                </span>
                <span>Selected Earlier</span>
              </span>
            )}

            <div className="relative z-10 h-full p-5 sm:p-8 flex flex-col justify-end gap-2">
              {showSubtitles && (
                <p className="font-body text-body-sm text-warm-champagne-beige/90">
                  {exp.subtitle}
                </p>
              )}
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-4">
                <h2 className="font-headline text-[22px] leading-tight sm:text-headline-lg text-pure-white">
                  {exp.title}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full border border-antique-ochre-gold/75 bg-dark-roast-charcoal/40 backdrop-blur-xs font-body text-label-md text-pure-white group-hover:bg-antique-ochre-gold/25 transition-colors duration-state-change shrink-0">
                  Click Here →
                </span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
