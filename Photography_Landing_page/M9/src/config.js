const assetModules = import.meta.glob('./assets/*.png', { eager: true, import: 'default' });
const asset = (name) => assetModules[`./assets/${name}`];

const pub = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export const EVENTS_CONFIG = [
  { id: 'wedding',     name: 'Wedding Memories',     description: 'Sacred rituals, joyful ceremonies, and timeless wedding celebrations.',          image: pub('/wedding C.png') },
  { id: 'puberty',     name: 'Puberty Memories',     description: 'Traditional coming-of-age ceremonies captured with grace and respect.',           image: pub('/puberty C.png') },
  { id: 'maternity',   name: 'Maternity Memories',   description: 'Gentle portraits celebrating motherhood and the anticipation of new life.',        image: pub('/maternity C.png') },
  { id: 'newborn',     name: 'Newborn Memories',     description: 'Tender early-days keepsakes of your little one in calm comfort.',                 image: pub('/new born C.png') },
  { id: 'family',      name: 'Family Memories',      description: 'Warm multi-generational portraits and candid moments together.',                  image: pub('/family C.png') },
  { id: 'celebration', name: 'Celebration Memories', description: 'Birthdays, anniversaries, and milestones filled with warmth and laughter.',       image: pub('/Celebration  C.png') },
  { id: 'academic',    name: 'Academic Memories',    description: 'Graduations, convocations, and proud educational milestones.',                    image: pub('/acadamic C.png') },
  { id: 'corporate',   name: 'Corporate Memories',   description: 'Conferences, leadership summits, and milestone company events.',                  image: pub('/corperate C.png') },
  { id: 'festival',    name: 'Festival Memories',    description: 'Vibrant cultural gatherings, pujas, and festive family traditions.',              image: pub('/Ganesh Chaturthi C.png') },
];

export const SERVICES_CONFIG = [
  { id: 'traditional-photo',   name: 'Traditional Photography',            icon: 'photo_camera',        description: 'Classic, posed coverage of every ceremony, ritual, and family group.',            images: [asset('Traditional Photography.png'), pub('/Traditional Photography -1.jpg')] },
  { id: 'traditional-video',   name: 'Traditional Videography',            icon: 'videocam',            description: 'Complete chronological video recording of your event from start to finish.',      images: [asset('Traditional Videography.png'), pub('/Traditional Videography-1.jpg')] },
  { id: 'candid-photo',        name: 'Candid Photography',                 icon: 'auto_awesome',        description: 'Unscripted, emotional storytelling capturing genuine expressions and details.',   images: [asset('Candid Photography.png'), pub('/Candid Photography-1.jpg'), pub('/Candid Photography-2.jpg')] },
  { id: 'candid-video',        name: 'Candid Videography',                 icon: 'movie_filter',        description: 'Artistic documentary-style video focused on natural moments and atmosphere.',     images: [asset('Candid Videography.png'), pub('/Candid Videography -1.jpg')] },
  { id: 'cinematic-film',      name: 'Cinematic Wedding Film',             icon: 'theaters',            description: 'Richly colour-graded, narrative-driven film crafted like a timeless short feature.', images: [asset('Cinematic Wedding Film.png'), pub('/hero-2.jpg')] },
  { id: 'drone-shots',         name: 'Drone / Helicopter Shots',           icon: 'flight',              description: 'Sweeping aerial perspectives of your venue, processions, and outdoor gatherings.', images: [asset('Drone - Helicopter Shots.png'), pub('/Drone-1.jpg'), pub('/Drone-1.png')] },
  { id: 'led-board',           name: 'LED Board Services',                 icon: 'tv',                  description: 'High-clarity venue LED display screens for live ceremony viewing and reels.',      images: [asset('LED Board Services.png'), pub('/LED Board Services-1.jpg')] },
  { id: 'pre-wedding',         name: 'Pre-Wedding Photography',            icon: 'favorite',            description: 'Styled romantic couple session at scenic locations ahead of the main day.',        images: [asset('Pre-Wedding Photography.png'), pub('/wedding M.jpg')] },
  { id: 'live-streaming',      name: 'Live Event Streaming',               icon: 'cast',                description: 'Private, reliable multi-camera broadcast for loved ones joining remotely.',        images: [asset('Live Event Streaming.png'), pub('/STREAM -1.jpg')] },
  { id: 'album-design',        name: 'Album Design & Printing',            icon: 'menu_book',           description: 'Bespoke layflat heirloom albums curated and printed on archival paper.',           images: [asset('Album Design & Printing.png'), pub('/Album Design & Printing-1.jpg'), pub('/Album Design & Printing-2.jpg')] },
  { id: 'photo-frames',        name: 'Photo Frame Collections',            icon: 'filter_frames',       description: 'Museum-grade framed prints ready to display in your home.',                      images: [asset('Photo Frame Collections.png'), pub('/hero-4.jpg')] },
  { id: 'highlight-videos',    name: 'Event Highlight Videos',             icon: 'play_circle',         description: 'Crisp, shareable highlight reels set to curated music.',                          images: [asset('Event Highlight Videos.png'), pub('/EVENT HIGHLIGHT -1.jpg')] },
  { id: 'couple-portrait',     name: 'Couple Portrait Photography',        icon: 'portrait',            description: 'Editorial portrait sessions celebrating connection, attire, and light.',           images: [asset('Couple Portrait Photography.png'), pub('/Couple Portrait Photography-1.jpg'), pub('/Couple Portrait Photography-2.jpg')] },
  { id: 'instant-prints',      name: 'Instant Photography / On-Spot Prints', icon: 'print',             description: 'Immediate on-venue photo prints for guests to take home as keepsakes.',          images: [asset('Instant Photography - On-Spot Prints.png'), pub('/Instant Photography -1.jpg'), pub('/Instant Photography -2.jpg')] },
  { id: 'maternity-portrait',  name: 'Maternity Photography',              icon: 'pregnant_woman',      description: 'Soft, flattering portrait sessions tailored for expectant mothers.',              images: [asset('Maternity Photography.png'), pub('/Maternity Photography-1.jpg'), pub('/Maternity Photography-2.jpg'), pub('/Maternity Photography-3.jpg')] },
  { id: 'newborn-portrait',    name: 'Newborn Photography',                icon: 'child_care',          description: 'Gentle, unhurried studio or home sessions designed around baby comfort.',          images: [asset('Newborn Photography.png'), pub('/new born C.png')] },
  { id: 'family-portrait',     name: 'Family Portrait Photography',        icon: 'groups',              description: 'Guided multi-generational portraits balancing classic posing and warmth.',        images: [asset('Family Portrait Photography.png'), pub('/family C.png')] },
  { id: 'corporate-photo',     name: 'Event Photography',                  icon: 'business_center',     description: 'Polished coverage of keynotes, panels, networking, and brand moments.',           images: [asset('Event Photography.png'), pub('/Event Photography-1.jpg'), pub('/Event Photography-2.jpg'), pub('/Event Photography-3.jpg'), pub('/EP-1.jpg'), pub('/EP-2.jpg'), pub('/EP-3.jpg'), pub('/EP-4.jpg'), pub('/EP-5.jpg')] },
  { id: 'corporate-video',     name: 'Event Videography',                  icon: 'video_camera_front',  description: 'Crisp multi-angle audio and video capture for talks and summits.',                images: [asset('Event Videography.png'), pub('/Event videography-1.jpg'), pub('/Event videography-2.jpg'), pub('/EV-1.jpg'), pub('/EV-2.jpg')] },
];

export const EVENT_RECOMMENDED = {
  wedding:     ['traditional-photo', 'traditional-video', 'candid-photo', 'candid-video', 'cinematic-film', 'drone-shots', 'led-board', 'pre-wedding', 'live-streaming', 'instant-prints'],
  puberty:     ['traditional-photo', 'traditional-video', 'candid-photo', 'candid-video', 'drone-shots', 'led-board', 'live-streaming', 'instant-prints'],
  maternity:   ['traditional-photo', 'candid-photo', 'maternity-portrait', 'family-portrait'],
  newborn:     ['traditional-photo', 'candid-photo', 'newborn-portrait', 'family-portrait', 'instant-prints'],
  family:      ['traditional-photo', 'candid-photo', 'family-portrait', 'instant-prints'],
  celebration: ['traditional-photo', 'traditional-video', 'candid-photo', 'candid-video', 'drone-shots', 'led-board', 'live-streaming', 'instant-prints'],
  academic:    ['traditional-photo', 'traditional-video', 'candid-photo', 'candid-video', 'live-streaming', 'instant-prints'],
  corporate:   ['traditional-photo', 'traditional-video', 'candid-photo', 'candid-video', 'drone-shots', 'led-board', 'live-streaming'],
  festival:    ['traditional-photo', 'traditional-video', 'candid-photo', 'candid-video', 'drone-shots', 'led-board', 'live-streaming', 'instant-prints'],
};

export function getServicesForEvent(eventId) {
  const ids = EVENT_RECOMMENDED[eventId];
  if (!Array.isArray(ids) || ids.length === 0) {
    return SERVICES_CONFIG;
  }
  return ids
    .map((id) => SERVICES_CONFIG.find((s) => s.id === id))
    .filter(Boolean);
}

export const FEATURES_CONFIG = [
  { id: 'led-wall',          name: 'LED Wall / Display Setup',      icon: 'monitor',          description: 'Large-format venue LED walls for seamless live feeds and photo montages.',      images: [asset('LED Board Services.png'), pub('/LED Board Services-1.jpg')] },
  { id: 'stage-setup',       name: 'Stage Photography Setup',       icon: 'lightbulb',        description: 'Studio-grade stage lighting rigs for crisp, flattering portraits on stage.',     images: [asset('Stage Photography Setup.png'), pub('/EV-1.jpg')] },
  { id: 'crane-jib',         name: 'Crane / Jib Camera Coverage',   icon: 'videocam',         description: 'Sweeping elevated camera movements across grand mandaps and halls.',             images: [asset('Crane - Jib Camera Coverage.png'), pub('/Crane -1.jpg')] },
  { id: 'drone-cinema',      name: 'Drone Cinematography',          icon: 'flight_takeoff',   description: 'Stabilised 4K aerial cinematography for dramatic venue reveals.',                images: [asset('Drone Cinematography.png'), pub('/Drone-1.jpg'), pub('/Drone-1.png')] },
  { id: 'live-stream-feat',  name: 'Live Event Streaming',          icon: 'podcasts',         description: 'Dedicated private streaming link with crisp audio for distant family.',          images: [asset('Live Event Streaming.png'), pub('/STREAM -1.jpg')] },
  { id: 'same-day-delivery', name: 'Same-Day Photo Delivery',       icon: 'bolt',             description: 'Curated same-day digital gallery ready to share before the night ends.',         images: [pub('/EP-5.jpg')] },
  { id: 'premium-album',     name: 'Premium Photo Album',           icon: 'auto_stories',     description: 'Hand-bound archival album with linen or velvet cover finishes.',                 images: [asset('Album Design & Printing.png'), pub('/Album Design & Printing-1.jpg'), pub('/Album Design & Printing-2.jpg')] },
  { id: 'custom-frames',     name: 'Custom Photo Frames',           icon: 'crop_original',    description: 'Bespoke wooden and antique-gold frames tailored to your interiors.',             images: [asset('Photo Frame Collections.png'), pub('/hero-4.jpg')] },
  { id: 'teaser-video',      name: 'Event Teaser Video',            icon: 'movie',            description: 'Fast-turnaround atmospheric teaser film capturing the event essence.',            images: [asset('Event Teaser Video.png'), pub('/Event Teaser Video-1.jpg')] },
  { id: 'full-film',         name: 'Full-Length Event Film',        icon: 'hd',               description: 'Comprehensive documentary-length edit preserving every speech and ritual.',      images: [asset('Full-Length Event Film.png'), pub('/Full-Length Event Film -1.jpg'), pub('/Full-Length Event Film-1.png'), pub('/Full-Length Event Film-2.jpg')] },
  { id: 'instant-printing',  name: 'Instant Photo Printing',        icon: 'local_printshop',  description: 'On-site print booth delivering crisp guest portraits in moments.',               images: [asset('Instant Photography - On-Spot Prints.png'), pub('/Instant Photography -1.jpg'), pub('/Instant Photography -2.jpg')] },
  { id: 'custom-gifts',      name: 'Customised Photo Gifts',        icon: 'card_giftcard',    description: 'Personalised photo keepsakes and thank-you cards for your guests.',             images: [pub('/Album Design & Printing-1.jpg'), pub('/Instant Photography -1.jpg')] },
];

export const PACKAGES_CONFIG = [
  {
    id: 'budget', name: 'Budget', icon: 'spa', featured: false,
    budgetId: '25k-50k', budgetLabel: '₹25,000 – ₹50,000', tier: 'Essential Investment',
    description: 'Essential photography and videography coverage for your special occasion.',
    highlights: ['Core event photography coverage', 'Essential video documentation', 'Digital gallery delivery', 'Dedicated studio coordination'],
  },
  {
    id: 'premium', name: 'Premium', icon: 'workspace_premium', featured: false,
    budgetId: '50k-100k', budgetLabel: '₹50,000 – ₹1,00,000', tier: 'Balanced Investment',
    description: 'Enhanced event coverage with a balanced collection of photography and video deliverables.',
    highlights: ['Traditional & candid photography', 'Balanced video & highlight edit', 'Curated online gallery', 'Heirloom album design option'],
  },
  {
    id: 'elite', name: 'Elite', icon: 'diamond', featured: false,
    budgetId: '100k-200k', budgetLabel: '₹1,00,000 – ₹2,00,000', tier: 'Signature Investment',
    description: 'Advanced creative coverage with premium photography and cinematic deliverables.',
    highlights: ['Expanded multi-artist crew', 'Cinematic storytelling edit', 'Creative portrait sessions', 'Priority post-production'],
  },
  {
    id: 'luxury', name: 'Luxury', icon: 'crown', featured: true,
    budgetId: '200k-300k', budgetLabel: '₹2,00,000+', tier: 'Bespoke Investment',
    description: 'An exclusive photography experience with comprehensive coverage and premium deliverables.',
    highlights: ['Signature lead creative team', 'Full Cinematic & documentary suite', 'Bespoke heirloom presentation', 'Dedicated Relationship Manager'],
  },
];

export const BUDGETS_CONFIG = [
  { id: '25k-50k',    label: '₹25,000 – ₹50,000',     tier: 'Essential Investment' },
  { id: '50k-100k',   label: '₹50,000 – ₹1,00,000',   tier: 'Balanced Investment' },
  { id: '100k-200k',  label: '₹1,00,000 – ₹2,00,000', tier: 'Signature Investment' },
  { id: '200k-300k',  label: '₹2,00,000+',            tier: 'Bespoke Investment' },
];

const EXCLUDED_FEATURE_IDS = new Set([
  'led-wall',
  'drone-cinema',
  'live-stream-feat',
  'same-day-delivery',
  'premium-album',
  'custom-frames',
  'full-film',
  'instant-printing',
  'custom-gifts',
]);

const SERVICE_NAMES_LOWER = new Set(SERVICES_CONFIG.map((s) => s.name.trim().toLowerCase()));

export const UNIQUE_FEATURES_CONFIG = FEATURES_CONFIG.filter(
  (feat) => !EXCLUDED_FEATURE_IDS.has(feat.id) && !SERVICE_NAMES_LOWER.has(feat.name.trim().toLowerCase())
);

export function getCombinedSelections(serviceIds = [], featureIds = []) {
  const seen = new Set();
  const items = [];
  for (const id of serviceIds) {
    const srv = SERVICES_CONFIG.find((s) => s.id === id);
    if (!srv) continue;
    const key = srv.name.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      items.push({ ...srv, kind: 'service' });
    }
  }
  for (const id of featureIds) {
    const feat = FEATURES_CONFIG.find((f) => f.id === id);
    if (!feat) continue;
    const key = feat.name.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      items.push({ ...feat, kind: 'feature' });
    }
  }
  return items;
}
