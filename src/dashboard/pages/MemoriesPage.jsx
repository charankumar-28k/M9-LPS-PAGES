import React, { useState } from 'react';

const GALLERIES = [
  {
    id: 'gal-1',
    title: 'Udaipur Pre-Wedding',
    date: 'Nov 2026',
    count: 148,
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrBNt2z6gLCkE_Ve3rUVsvCRG61HV1-U975nwMJjfeINur_wdRKa0nD8S99-MBvJA-G5U9ObiEuppJpK-DME4xsE93W4mWbXURTeCPgA_8iftTtkp1-wMvB3QUrOwbGFH1t9vSbkQdpje0sr7e3osVcABx_ZCmE2jQJIO0l7NogOAAQavjha9vFfWlTHm1fUYcp0hEFZetIvXW3888ShghR8nolUQUU7X0TIO9Y1RyNGPy2ymncaBZUFL9FxLqa3gQ',
  },
  {
    id: 'gal-2',
    title: "Vihaan's First Year",
    date: 'Oct 2025',
    count: 86,
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrDUW-Smka6ujrx6OTL2H6m7GXzOkVswPTgFOoYasN8xjLm07gdEPnVezj7eFe83iKGjMneiTIQ6odv6oXm4mW5u_zree2UgQ1XFs07Z9vhahkNez4e0YjT0EkCw6WD-Uvhb3Hdocq0Hl6rhCRd9dLukk_cLd90Kwg7giDHuxX5XTc-nCs4nWf1_YYMKwrWL2T6rrWc_6YSmoo_a2ePKmJewETAgEIixXfbUcAREhYb5l4PPSffJz6jTLqSCVQ',
  },
  {
    id: 'gal-3',
    title: 'Jaipur Golden Hour',
    date: 'Feb 2025',
    count: 42,
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrDq2F2Yo7ki1iWR47UTkAWH7oNoJQAX20JUr7L9EPzMqHWMNl1eyL8e33PIwbepx6-k0vh99fXg1uREdZxSNIiK5bbX7DHz3DutOA02EAAQuXG_3b0VvD725gP1Mm3T4iaXsn_RCmBndd3XI2qYohodpb1R2n-nw-c-DhoC4ZgIpZG_58ddLE1DD0_Gm8UBLSX2drMrdviTzbpQwXT21gCt9GF5qvIp31Do66Q2Oye27KXEE3VdAWSqTkeGXEymV70iaQ',
  },
];

export default function MemoriesPage() {
  const [activeGallery, setActiveGallery] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const handleShare = (id) => {
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
        {GALLERIES.map((gal) => (
          <article
            key={gal.id}
            className="bg-[#FCFBF9] border border-[rgba(28,25,23,0.09)] rounded-3xl overflow-hidden flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:border-accent/40 hover:shadow-[0_6px_24px_rgba(0,0,0,0.05)] transition-all duration-200"
          >
            <div className="relative w-full h-48 bg-[#F5EFE6] overflow-hidden">
              {gal.img ? (
                <img
                  src={gal.img}
                  alt={gal.title}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.nextElementSibling) {
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              ) : null}
              <div
                style={{ display: gal.img ? 'none' : 'flex' }}
                className="w-full h-full flex-col items-center justify-center gap-2 text-gold-deep bg-gradient-to-br from-[#F5EFE6] to-[#EFECE6]"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[32px]">photo_library</span>
                <span className="text-[12px] font-medium text-secondary-text">{gal.count} High-Res Photos</span>
              </div>
            </div>
            <div className="p-5 flex flex-col gap-3">
              <div>
                <h2 className="font-headline text-headline-sm text-heading">{gal.title}</h2>
                <p className="text-body-sm text-secondary-text">
                  {gal.date} · {gal.count} High-Res Photos
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveGallery(gal)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-accent text-on-accent border border-accent text-[13px] font-semibold whitespace-nowrap hover:bg-gold-hover hover:text-pure-white transition-colors duration-state-change cursor-pointer"
                >
                  View Gallery
                </button>
                <button
                  type="button"
                  onClick={() => handleShare(gal.id)}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-5 py-2 rounded-xl bg-[#F7F6F3]/80 text-primary border border-black/[0.12] text-[13px] font-medium whitespace-nowrap hover:bg-white/80 hover:border-accent/40 transition-colors duration-state-change cursor-pointer shrink-0"
                >
                  {copiedId === gal.id ? 'Link Copied' : 'Share'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {activeGallery && (
        <div className="fixed inset-0 z-50 bg-heading/60 flex items-center justify-center p-4">
          <div className="bg-surface border border-border-beige rounded-lg max-w-lg w-full p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-sm text-heading">{activeGallery.title}</h3>
              <button
                type="button"
                onClick={() => setActiveGallery(null)}
                className="w-9 h-9 rounded border border-border-beige flex items-center justify-center text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>
            <img
              src={activeGallery.img}
              alt={activeGallery.title}
              className="w-full h-64 object-cover rounded border border-border-beige"
            />
            <p className="text-body-sm text-secondary-text">
              {activeGallery.count} archival photos available for full-resolution download.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
