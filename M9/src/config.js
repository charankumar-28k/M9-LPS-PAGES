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

export const EVENT_SERVICES_MAP = {
  wedding: [
    {
      id: 'wedding-traditional-photography',
      name: 'Traditional Wedding Photography',
      icon: 'photo_camera',
      description: 'Classic, posed coverage of every sacred wedding ritual, ceremony, and family group.',
      images: [pub('/event%20landing%20page/wedding%20photography/traditional_wedding_photography.png'), asset('Traditional Photography.png'), pub('/Traditional Photography -1.jpg')],
    },
    {
      id: 'wedding-candid-photography',
      name: 'Candid Wedding Photography',
      icon: 'auto_awesome',
      description: 'Unscripted, emotional storytelling capturing genuine wedding expressions and moments.',
      images: [pub('/event%20landing%20page/wedding%20photography/Candid_Wedding_Photography.png'), asset('Candid Photography.png'), pub('/Candid Photography-1.jpg'), pub('/Candid Photography-2.jpg')],
    },
    {
      id: 'wedding-cinematic-films',
      name: 'Cinematic Wedding Films',
      icon: 'theaters',
      description: 'Richly colour-graded, narrative-driven wedding film crafted like a timeless short feature.',
      images: [pub('/event%20landing%20page/wedding%20photography/Cinematic_Wedding_Films.png'), asset('Cinematic Wedding Film.png'), pub('/hero-2.jpg')],
    },
    {
      id: 'wedding-pre-wedding-photoshoot',
      name: 'Pre-Wedding Photoshoot',
      icon: 'favorite',
      description: 'Styled romantic couple session at scenic locations ahead of your wedding day.',
      images: [pub('/event%20landing%20page/wedding%20photography/Pre-Wedding_Photoshoot.png'), asset('Pre-Wedding Photography.png'), pub('/wedding M.jpg')],
    },
    {
      id: 'wedding-drone-photography',
      name: 'Wedding Drone Photography',
      icon: 'flight',
      description: 'Sweeping aerial perspectives of your wedding venue, baraat processions, and mandap.',
      images: [pub('/event%20landing%20page/wedding%20photography/Wedding_Drone_Photography.png'), asset('Drone - Helicopter Shots.png'), pub('/Drone-1.jpg'), pub('/Drone-1.png')],
    },
    {
      id: 'wedding-bridal-groom-portraits',
      name: 'Bridal & Groom Portraits',
      icon: 'portrait',
      description: 'Editorial bridal and groom portraits highlighting attire, jewellery, and golden-hour light.',
      images: [pub('/event%20landing%20page/wedding%20photography/Bridal__Groom_Portraits.png'), asset('Couple Portrait Photography.png'), pub('/Couple Portrait Photography-1.jpg'), pub('/Couple Portrait Photography-2.jpg')],
    },
    {
      id: 'wedding-reels-teaser-videos',
      name: 'Wedding Reels & Teaser Videos',
      icon: 'play_circle',
      description: 'Crisp, shareable wedding highlight reels and teaser edits set to curated music.',
      images: [pub('/event%20landing%20page/wedding%20photography/Wedding_Reels__Teaser_Videos.png'), asset('Event Teaser Video.png'), pub('/Event Teaser Video-1.jpg'), pub('/EVENT HIGHLIGHT -1.jpg')],
    },
    {
      id: 'wedding-albums-photo-books',
      name: 'Wedding Albums & Photo Books',
      icon: 'menu_book',
      description: 'Bespoke layflat heirloom wedding albums and photo books printed on archival paper.',
      images: [pub('/event%20landing%20page/wedding%20photography/Wedding_Albums__Photo_Books.png'), asset('Album Design & Printing.png'), pub('/Album Design & Printing-1.jpg'), pub('/Album Design & Printing-2.jpg')],
    },
  ],
  puberty: [
    {
      id: 'puberty-traditional-ceremony-photography',
      name: 'Traditional Ceremony Photography',
      icon: 'photo_camera',
      description: 'Respectful, classic coverage of every traditional coming-of-age ceremony ritual.',
      images: [pub('/event%20landing%20page/puberty%20photography/Traditional_Ceremony_Photography.png'), asset('Traditional Photography.png'), pub('/puberty C.png'), pub('/Traditional Photography -1.jpg')],
    },
    {
      id: 'puberty-candid-event-photography',
      name: 'Candid Event Photography',
      icon: 'auto_awesome',
      description: 'Natural, heartwarming candid moments of joy, blessings, and celebrations.',
      images: [pub('/event%20landing%20page/puberty%20photography/Candid_Event_Photography.png'), asset('Candid Photography.png'), pub('/Candid Photography-1.jpg'), pub('/Candid Photography-2.jpg')],
    },
    {
      id: 'puberty-half-saree-portrait-photoshoot',
      name: 'Half-Saree Portrait Photoshoot',
      icon: 'portrait',
      description: 'Graceful editorial half-saree portraits celebrating tradition, poise, and elegance.',
      images: [pub('/event%20landing%20page/puberty%20photography/Half-Saree_Portrait_Photoshoot.png'), pub('/puberty C.png'), asset('Couple Portrait Photography.png'), pub('/Couple Portrait Photography-1.jpg')],
    },
    {
      id: 'puberty-themed-studio-photoshoot',
      name: 'Themed Studio Photoshoot',
      icon: 'lightbulb',
      description: 'Custom-lit studio portrait setups styled with floral, heritage, or modern backdrops.',
      images: [pub('/event%20landing%20page/puberty%20photography/Themed_Studio_Photoshoot.png'), asset('Stage Photography Setup.png'), pub('/puberty C.png')],
    },
    {
      id: 'puberty-family-group-portraits',
      name: 'Family & Group Portraits',
      icon: 'groups',
      description: 'Guided portraits with parents, elders, relatives, and close friends.',
      images: [pub('/event%20landing%20page/puberty%20photography/Family___Group_Portraits.png'), asset('Family Portrait Photography.png'), pub('/family C.png')],
    },
    {
      id: 'puberty-cinematic-event-videography',
      name: 'Cinematic Event Videography',
      icon: 'movie_filter',
      description: 'Documentary and cinematic multi-angle video coverage of the entire celebration.',
      images: [pub('/event%20landing%20page/puberty%20photography/Cinematic_Event_Videography.png'), asset('Candid Videography.png'), pub('/Candid Videography -1.jpg'), asset('Traditional Videography.png')],
    },
    {
      id: 'puberty-highlight-reels-teaser-videos',
      name: 'Highlight Reels & Teaser Videos',
      icon: 'play_circle',
      description: 'Fast-turnaround highlight reels and atmospheric teaser edits ready to share.',
      images: [pub('/event%20landing%20page/puberty%20photography/Highlight_Reels___Teaser_Videos.png'), asset('Event Highlight Videos.png'), pub('/EVENT HIGHLIGHT -1.jpg'), pub('/Event Teaser Video-1.jpg')],
    },
    {
      id: 'puberty-premium-event-albums',
      name: 'Premium Event Albums',
      icon: 'menu_book',
      description: 'Hand-bound archival event albums designed to preserve every ceremony memory.',
      images: [pub('/event%20landing%20page/puberty%20photography/Premium_Event_Albums.png'), asset('Album Design & Printing.png'), pub('/Album Design & Printing-1.jpg'), pub('/Album Design & Printing-2.jpg')],
    },
  ],
  maternity: [
    {
      id: 'maternity-solo-photoshoot',
      name: 'Solo Maternity Photoshoot',
      icon: 'pregnant_woman',
      description: 'Graceful solo portrait sessions celebrating motherhood with soft, flattering lighting.',
      images: [pub('/event%20landing%20page/Maternity%20Photography/Solo_Maternity_Photoshoot.png'), asset('Maternity Photography.png'), pub('/Maternity Photography-1.jpg')],
    },
    {
      id: 'maternity-couple-photoshoot',
      name: 'Couple Maternity Photoshoot',
      icon: 'favorite',
      description: 'Intimate couple portraits capturing the warmth and anticipation of parents-to-be.',
      images: [pub('/event%20landing%20page/Maternity%20Photography/Couple_Maternity_Photoshoot.png'), pub('/Maternity Photography-2.jpg'), asset('Couple Portrait Photography.png'), pub('/Couple Portrait Photography-1.jpg')],
    },
    {
      id: 'maternity-traditional-photoshoot',
      name: 'Traditional Maternity Photoshoot',
      icon: 'photo_camera',
      description: 'Traditional silk saree, bangle ceremony, and cultural maternity portrait sessions.',
      images: [pub('/event%20landing%20page/Maternity%20Photography/Traditional_Maternity_Photoshoot.png'), pub('/maternity C.png'), asset('Traditional Photography.png'), pub('/Traditional Photography -1.jpg')],
    },
    {
      id: 'maternity-luxury-gown-photoshoot',
      name: 'Luxury Gown Photoshoot',
      icon: 'auto_awesome',
      description: 'Editorial maternity sessions featuring flowing luxury gowns and dramatic styling.',
      images: [pub('/event%20landing%20page/Maternity%20Photography/Luxury_Gown_Photoshoot.png'), pub('/Maternity Photography-3.jpg'), asset('Maternity Photography.png')],
    },
    {
      id: 'maternity-outdoor-nature-photoshoot',
      name: 'Outdoor Nature Photoshoot',
      icon: 'spa',
      description: 'Golden-hour maternity sessions set amidst serene gardens, lakesides, or nature.',
      images: [pub('/event%20landing%20page/Maternity%20Photography/Outdoor_Nature_Photoshoot.png'), pub('/Maternity Photography-1.jpg'), pub('/hero-2.jpg')],
    },
    {
      id: 'maternity-creative-concept-photoshoot',
      name: 'Creative Concept Photoshoot',
      icon: 'lightbulb',
      description: 'Bespoke artistic concepts, silhouettes, and fine-art maternity compositions.',
      images: [pub('/event%20landing%20page/Maternity%20Photography/Creative_Concept_Photoshoot.png'), pub('/Maternity Photography-2.jpg'), asset('Stage Photography Setup.png')],
    },
    {
      id: 'maternity-announcement-photography',
      name: 'Maternity Announcement Photography',
      icon: 'celebration',
      description: 'Story-led announcement portraits with props and keepsake framing for loved ones.',
      images: [pub('/event%20landing%20page/Maternity%20Photography/Maternity_Announcement_Photography.png'), pub('/Maternity Photography-3.jpg'), asset('Photo Frame Collections.png')],
    },
    {
      id: 'maternity-cinematic-film',
      name: 'Maternity Cinematic Film',
      icon: 'theaters',
      description: 'Gentle, emotional cinematic keepsake film preserving this special chapter.',
      images: [pub('/event%20landing%20page/Maternity%20Photography/Maternity_Cinematic_Film.png'), asset('Candid Videography.png'), pub('/Candid Videography -1.jpg')],
    },
  ],
  newborn: [
    {
      id: 'newborn-studio-photoshoot',
      name: 'Newborn Studio Photoshoot',
      icon: 'child_care',
      description: 'Warm, hygienic, baby-safe studio sessions designed for calm newborn comfort.',
      images: [pub('/event%20landing%20page/newborn%20photography/Newborn_Studio_Photoshoot.png'), asset('Newborn Photography.png'), pub('/new born C.png')],
    },
    {
      id: 'newborn-themed-photoshoot',
      name: 'Themed Newborn Photoshoot',
      icon: 'auto_awesome',
      description: 'Curated wraps, baskets, and gentle themed setups tailored for your little one.',
      images: [pub('/event%20landing%20page/newborn%20photography/Themed_Newborn_Photoshoot.png'), pub('/new born C.png'), asset('Newborn Photography.png')],
    },
    {
      id: 'newborn-lifestyle-photography',
      name: 'Lifestyle Newborn Photography',
      icon: 'home',
      description: 'Unhurried, natural at-home photography capturing baby in familiar nursery spaces.',
      images: [pub('/event%20landing%20page/newborn%20photography/Lifestyle_Newborn_Photography.png'), asset('Candid Photography.png'), pub('/new born C.png')],
    },
    {
      id: 'newborn-parent-baby-portraits',
      name: 'Parent & Baby Portraits',
      icon: 'favorite',
      description: 'Tender portraits of mother, father, and newborn baby together.',
      images: [pub('/event%20landing%20page/newborn%20photography/Parent___Baby_Portraits.png'), asset('Couple Portrait Photography.png'), pub('/new born C.png')],
    },
    {
      id: 'newborn-sibling-family-portraits',
      name: 'Sibling & Family Newborn Portraits',
      icon: 'groups',
      description: 'Heartwarming portraits welcoming the newest arrival with siblings and family.',
      images: [pub('/event%20landing%20page/newborn%20photography/Sibling___Family_Newborn_Portraits.png'), asset('Family Portrait Photography.png'), pub('/family C.png')],
    },
    {
      id: 'newborn-milestone-photography',
      name: 'Newborn Milestone Photography',
      icon: 'photo_camera',
      description: 'Documenting tiny details and early monthly milestones as your baby grows.',
      images: [pub('/event%20landing%20page/newborn%20photography/Newborn_Milestone_Photography.png'), asset('Newborn Photography.png'), pub('/Candid Photography-1.jpg')],
    },
    {
      id: 'newborn-announcement-photography',
      name: 'Newborn Announcement Photography',
      icon: 'celebration',
      description: 'Charming birth announcement portraits ready to share with family and friends.',
      images: [pub('/event%20landing%20page/newborn%20photography/Newborn_Announcement_Photography.png'), pub('/new born C.png'), pub('/Instant Photography -1.jpg')],
    },
    {
      id: 'newborn-keepsake-albums-frames',
      name: 'Newborn Keepsake Albums & Frames',
      icon: 'filter_frames',
      description: 'Museum-grade framed prints and bespoke albums preserving baby’s earliest days.',
      images: [pub('/event%20landing%20page/newborn%20photography/Newborn_Keepsake_Albums___Frames.png'), asset('Photo Frame Collections.png'), asset('Album Design & Printing.png')],
    },
  ],
  family: [
    {
      id: 'family-traditional-portraits',
      name: 'Traditional Family Portraits',
      icon: 'photo_camera',
      description: 'Classic, timeless family portraits crafted for heirloom display.',
      images: [pub('/event%20landing%20page/Family%20Photography/Traditional_Family_Portraits.png'), asset('Family Portrait Photography.png'), pub('/family C.png')],
    },
    {
      id: 'family-outdoor-photoshoot',
      name: 'Outdoor Family Photoshoot',
      icon: 'park',
      description: 'Relaxed outdoor golden-hour family sessions in parks, gardens, or heritage spots.',
      images: [pub('/event%20landing%20page/Family%20Photography/Outdoor_Family_Photoshoot.png'), pub('/family C.png'), pub('/hero-4.jpg')],
    },
    {
      id: 'family-lifestyle-photography',
      name: 'Lifestyle Family Photography',
      icon: 'auto_awesome',
      description: 'Candid everyday moments filled with natural laughter and genuine connection.',
      images: [pub('/event%20landing%20page/Family%20Photography/Lifestyle_Family_Photography.png'), asset('Candid Photography.png'), pub('/Candid Photography-1.jpg')],
    },
    {
      id: 'family-generational-portraits',
      name: 'Generational Family Portraits',
      icon: 'groups',
      description: 'Multi-generational portraits bringing grandparents, parents, and children together.',
      images: [pub('/event%20landing%20page/Family%20Photography/Generational_Family_Portraits.png'), pub('/hero-4.jpg'), asset('Family Portrait Photography.png')],
    },
    {
      id: 'family-kids-parents-photoshoot',
      name: 'Kids & Parents Photoshoot',
      icon: 'child_friendly',
      description: 'Playful, expressive portrait sessions celebrating parents and children.',
      images: [pub('/event%20landing%20page/Family%20Photography/Kids__Parents_Photoshoot.png'), pub('/Candid Photography-2.jpg'), pub('/family C.png')],
    },
    {
      id: 'family-reunion-photography',
      name: 'Family Reunion Photography',
      icon: 'celebration',
      description: 'Full-event coverage of family reunions, dinners, and milestone get-togethers.',
      images: [pub('/event%20landing%20page/Family%20Photography/Family_Reunion_Photography.png'), asset('Event Photography.png'), pub('/EP-1.jpg'), pub('/hero-4.jpg')],
    },
    {
      id: 'family-cinematic-films',
      name: 'Family Cinematic Films',
      icon: 'theaters',
      description: 'Documentary-style family films preserving voices, stories, and togetherness.',
      images: [pub('/event%20landing%20page/Family%20Photography/Family_Cinematic_Films.png'), asset('Candid Videography.png'), pub('/Candid Videography -1.jpg')],
    },
    {
      id: 'family-premium-albums-frames',
      name: 'Premium Family Albums & Frames',
      icon: 'filter_frames',
      description: 'Bespoke framed wall collections and linen-bound family heirloom albums.',
      images: [pub('/event%20landing%20page/Family%20Photography/Premium_Family_Albums__Frames.png'), asset('Photo Frame Collections.png'), asset('Album Design & Printing.png')],
    },
  ],
  celebration: [
    {
      id: 'celebration-birthday-party-photography',
      name: 'Birthday Party Photography',
      icon: 'cake',
      description: 'Vibrant coverage of birthday milestones, cake-cutting, decor, and candid fun.',
      images: [pub('/event%20landing%20page/celebration%20photography/Birthday_Party_Photography.png'), pub('/Celebration  C.png'), asset('Candid Photography.png')],
    },
    {
      id: 'celebration-anniversary-photoshoots',
      name: 'Anniversary Photoshoots',
      icon: 'favorite',
      description: 'Romantic couple and family sessions celebrating milestone wedding anniversaries.',
      images: [pub('/event%20landing%20page/celebration%20photography/Anniversary_Photoshoots.png'), asset('Couple Portrait Photography.png'), pub('/Couple Portrait Photography-1.jpg')],
    },
    {
      id: 'celebration-baby-shower-photography',
      name: 'Baby Shower Photography',
      icon: 'child_care',
      description: 'Warm coverage of baby shower rituals, games, decor, and family blessings.',
      images: [pub('/event%20landing%20page/celebration%20photography/Baby_Shower_Photography.png'), asset('Maternity Photography.png'), pub('/Maternity Photography-1.jpg')],
    },
    {
      id: 'celebration-engagement-photography',
      name: 'Engagement Photography',
      icon: 'diamond',
      description: 'Posed and candid coverage of ring ceremonies, portraits, and family celebrations.',
      images: [pub('/event%20landing%20page/celebration%20photography/Engagement_Photography.png'), asset('Pre-Wedding Photography.png'), pub('/Couple Portrait Photography-2.jpg')],
    },
    {
      id: 'celebration-graduation-photography',
      name: 'Graduation Celebration Photography',
      icon: 'school',
      description: 'Celebratory party and portrait coverage honouring academic achievements.',
      images: [pub('/event%20landing%20page/celebration%20photography/Graduation_Celebration_Photography.png'), pub('/acadamic C.png'), asset('Event Photography.png')],
    },
    {
      id: 'celebration-private-party-photography',
      name: 'Private Party Photography',
      icon: 'celebration',
      description: 'Discreet, high-energy coverage of housewarming, cocktail, and private gatherings.',
      images: [pub('/event%20landing%20page/celebration%20photography/Private_Party_Photography.png'), pub('/Celebration  C.png'), pub('/EP-2.jpg')],
    },
    {
      id: 'celebration-cinematic-films',
      name: 'Cinematic Celebration Films',
      icon: 'theaters',
      description: 'Polished cinematic video capturing speeches, music, and celebration energy.',
      images: [pub('/event%20landing%20page/celebration%20photography/Cinematic_Celebration_Films.png'), asset('Full-Length Event Film.png'), pub('/Full-Length Event Film -1.jpg')],
    },
    {
      id: 'celebration-social-media-reels-highlights',
      name: 'Social Media Reels & Highlights',
      icon: 'play_circle',
      description: 'Vertical and landscape highlight reels ready to share across social platforms.',
      images: [pub('/event%20landing%20page/celebration%20photography/Social_Media_Reels__Highlights.png'), asset('Event Highlight Videos.png'), pub('/EVENT HIGHLIGHT -1.jpg')],
    },
  ],
  academic: [
    {
      id: 'academic-graduation-convocation-photography',
      name: 'Graduation & Convocation Photography',
      icon: 'school',
      description: 'Official stage, degree conferral, and proud cap-and-gown convocation coverage.',
      images: [pub('/event%20landing%20page/Academic%20photography/Graduation__Convocation_Photography_.png'), pub('/acadamic C.png'), asset('Event Photography.png')],
    },
    {
      id: 'academic-school-college-annual-day',
      name: 'School & College Annual Day Photography',
      icon: 'event',
      description: 'Comprehensive stage performances, cultural showcases, and crowd coverage.',
      images: [pub('/event%20landing%20page/Academic%20photography/School__College_Annual_Day_Photography_.png'), asset('Stage Photography Setup.png'), pub('/EP-3.jpg')],
    },
    {
      id: 'academic-student-portrait-photography',
      name: 'Student Portrait Photography',
      icon: 'portrait',
      description: 'Crisp individual graduation and academic portraits with studio lighting.',
      images: [pub('/event%20landing%20page/Academic%20photography/Student_Portrait_Photography.png'), pub('/acadamic C.png'), asset('Traditional Photography.png')],
    },
    {
      id: 'academic-class-batch-photography',
      name: 'Class & Batch Photography',
      icon: 'groups',
      description: 'Structured class, department, and graduating batch group photographs.',
      images: [pub('/event%20landing%20page/Academic%20photography/Class__Batch_Photography_.png'), asset('Family Portrait Photography.png'), pub('/EP-4.jpg')],
    },
    {
      id: 'academic-farewell-photography',
      name: 'Farewell Photography',
      icon: 'auto_awesome',
      description: 'Candid and portrait coverage preserving cherished campus farewell memories.',
      images: [pub('/event%20landing%20page/Academic%20photography/Farewell_Photography_.png'), asset('Candid Photography.png'), pub('/Candid Photography-2.jpg')],
    },
    {
      id: 'academic-award-ceremony-photography',
      name: 'Academic Award Ceremony Photography',
      icon: 'workspace_premium',
      description: 'Timely stage capture of medal presentations, trophies, and honourees.',
      images: [pub('/event%20landing%20page/Academic%20photography/Academic_Award_Ceremony_Photography.png'), asset('Event Photography.png'), pub('/EP-5.jpg')],
    },
    {
      id: 'academic-campus-event-photography',
      name: 'Campus Event Photography',
      icon: 'photo_camera',
      description: 'Coverage of college fests, symposiums, sports days, and campus life.',
      images: [pub('/event%20landing%20page/Academic%20photography/Campus_Event_Photography_.png'), pub('/EP-1.jpg'), pub('/Event Photography-2.jpg')],
    },
    {
      id: 'academic-graduation-cinematic-films',
      name: 'Graduation Cinematic Films',
      icon: 'theaters',
      description: 'Inspirational convocation highlight films preserving speeches and milestones.',
      images: [pub('/event%20landing%20page/Academic%20photography/Graduation_Cinematic_Films_.png'), asset('Event Videography.png'), pub('/Event videography-1.jpg')],
    },
  ],
  corporate: [
    {
      id: 'corporate-headshots',
      name: 'Corporate Headshots',
      icon: 'badge',
      description: 'Consistent, studio-lit executive and employee headshots for leadership and teams.',
      images: [pub('/event%20landing%20page/Corporate%20Photography/Corporate_Headshots.png'), pub('/corperate C.png'), asset('Stage Photography Setup.png')],
    },
    {
      id: 'corporate-event-photography',
      name: 'Corporate Event Photography',
      icon: 'business_center',
      description: 'Polished coverage of galas, product launches, townhalls, and corporate milestones.',
      images: [pub('/event%20landing%20page/Corporate%20Photography/Corporate_Event_Photography.png'), asset('Event Photography.png'), pub('/Event Photography-1.jpg'), pub('/EP-2.jpg')],
    },
    {
      id: 'corporate-conference-seminar-photography',
      name: 'Conference & Seminar Photography',
      icon: 'podium',
      description: 'Keynotes, panel discussions, audience engagement, and networking moments.',
      images: [pub('/event%20landing%20page/Corporate%20Photography/Conference__Seminar_Photography.png'), pub('/Event Photography-2.jpg'), pub('/EP-3.jpg')],
    },
    {
      id: 'corporate-team-photography',
      name: 'Corporate Team Photography',
      icon: 'groups',
      description: 'Coordinated department and leadership team portraits on-site or in studio.',
      images: [pub('/event%20landing%20page/Corporate%20Photography/Corporate_Team_Photography.png'), pub('/corperate C.png'), asset('Family Portrait Photography.png')],
    },
    {
      id: 'corporate-office-workplace-photography',
      name: 'Office & Workplace Photography',
      icon: 'apartment',
      description: 'Authentic workplace culture, architecture, and collaborative environment imagery.',
      images: [pub('/event%20landing%20page/Corporate%20Photography/Office__Workplace_Photography.png'), pub('/Event Photography-3.jpg'), pub('/EP-4.jpg')],
    },
    {
      id: 'corporate-product-branding-photography',
      name: 'Product & Branding Photography',
      icon: 'inventory_2',
      description: 'Sharp commercial product and brand storytelling photography for campaigns.',
      images: [pub('/event%20landing%20page/Corporate%20Photography/Product__Branding_Photography.png'), pub('/EP-5.jpg'), asset('Instant Photography - On-Spot Prints.png')],
    },
    {
      id: 'corporate-promotional-videos',
      name: 'Corporate Promotional Videos',
      icon: 'video_camera_front',
      description: 'Crisp multi-angle brand films, testimonials, and conference recap videos.',
      images: [pub('/event%20landing%20page/Corporate%20Photography/Corporate_Promotional_Videos.png'), asset('Event Videography.png'), pub('/Event videography-1.jpg'), pub('/EV-1.jpg')],
    },
    {
      id: 'corporate-drone-photography',
      name: 'Corporate Drone Photography',
      icon: 'flight',
      description: 'High-resolution aerial visuals of corporate campuses, facilities, and outdoor events.',
      images: [pub('/event%20landing%20page/Corporate%20Photography/Corporate_Drone_Photography.png'), asset('Drone Cinematography.png'), pub('/Drone-1.jpg'), pub('/Drone-1.png')],
    },
  ],
  festival: [
    {
      id: 'festival-traditional-photography',
      name: 'Traditional Festival Photography',
      icon: 'photo_camera',
      description: 'Rich, vibrant coverage of pujas, rituals, lamps, and traditional festivities.',
      images: [pub('/event%20landing%20page/Festival%20Photography/Traditional_Festival_Photography.png'), pub('/Ganesh Chaturthi C.png'), asset('Traditional Photography.png'), pub('/Traditional Photography -1.jpg')],
    },
    {
      id: 'festival-festive-family-photoshoots',
      name: 'Festive Family Photoshoots',
      icon: 'groups',
      description: 'Warm festive portraits dressed in ethnic attire celebrating together at home.',
      images: [pub('/event%20landing%20page/Festival%20Photography/Festive_Family_Photoshoots.png'), asset('Family Portrait Photography.png'), pub('/family C.png')],
    },
    {
      id: 'festival-portrait-sessions',
      name: 'Festival Portrait Sessions',
      icon: 'portrait',
      description: 'Individual and couple festive portraits bathed in warm diyas and natural light.',
      images: [pub('/event%20landing%20page/Festival%20Photography/Festival_Portrait_Sessions.png'), asset('Couple Portrait Photography.png'), pub('/Couple Portrait Photography-1.jpg')],
    },
    {
      id: 'festival-event-coverage',
      name: 'Festival Event Coverage',
      icon: 'celebration',
      description: 'Complete community and society festival coverage from morning rituals to evening.',
      images: [pub('/event%20landing%20page/Festival%20Photography/Festival_Event_Coverage.png'), pub('/Ganesh Chaturthi C.png'), asset('Event Photography.png'), pub('/EP-1.jpg')],
    },
    {
      id: 'festival-decoration-photography',
      name: 'Festival Decoration Photography',
      icon: 'auto_awesome',
      description: 'Detailed shots of mandaps, rangolis, floral art, lighting, and festive setups.',
      images: [pub('/event%20landing%20page/Festival%20Photography/Festival_Decoration_Photography.png'), pub('/Ganesh Chaturthi C.png'), asset('Candid Photography.png')],
    },
    {
      id: 'festival-cultural-performance-photography',
      name: 'Cultural Performance Photography',
      icon: 'theater_comedy',
      description: 'Dynamic action shots of classical dance, music, processions, and stage acts.',
      images: [pub('/event%20landing%20page/Festival%20Photography/Cultural_Performance_Photography.png'), asset('Stage Photography Setup.png'), pub('/Candid Photography-1.jpg')],
    },
    {
      id: 'festival-cinematic-videos',
      name: 'Festival Cinematic Videos',
      icon: 'theaters',
      description: 'Atmospheric cinematic films capturing devotional music, colour, and celebrations.',
      images: [pub('/event%20landing%20page/Festival%20Photography/Festival_Cinematic_Videos.png'), asset('Candid Videography.png'), pub('/Candid Videography -1.jpg')],
    },
    {
      id: 'festival-reels-social-media-content',
      name: 'Festival Reels & Social Media Content',
      icon: 'play_circle',
      description: 'Energetic festival reels and short edits crafted for instant social sharing.',
      images: [pub('/event%20landing%20page/Festival%20Photography/Festival_Reels__Social_Media_Content.png'), asset('Event Teaser Video.png'), pub('/Event Teaser Video-1.jpg'), pub('/EVENT HIGHLIGHT -1.jpg')],
    },
  ],
};

export const SERVICES_CONFIG = Object.values(EVENT_SERVICES_MAP).flat();

export const EVENT_RECOMMENDED = Object.fromEntries(
  Object.entries(EVENT_SERVICES_MAP).map(([eventId, list]) => [eventId, list.map((s) => s.id)])
);

export function getServicesForEvent(eventId) {
  if (!eventId || !Array.isArray(EVENT_SERVICES_MAP[eventId])) {
    return [];
  }
  return EVENT_SERVICES_MAP[eventId];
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
