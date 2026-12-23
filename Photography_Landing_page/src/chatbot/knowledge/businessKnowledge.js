/**
 * Modular, topic-segmented business knowledge base and Gemini system prompt builder
 * for the Memories 9 AI Assistant.
 *
 * Edit or extend KNOWLEDGE_TOPICS and buildSystemPrompt() here to customize
 * what the chatbot knows and how it responds.
 */

export const KNOWLEDGE_TOPICS = {
  business_overview: {
    id: 'business_overview',
    title: 'Business Overview',
    keywords: ['memories 9', 'about', 'studio', 'what is', 'company', 'overview', 'currency', 'inr', '2001'],
    content:
      'Memories 9 (preserving memories since 2001) is an event photography studio and handcrafted photo keepsakes platform operating in INR (₹). Customers can explore event photography services (/m9/), submit event enquiries for custom quotations, track bookings, and order personalized photo albums, frames, calendars, Polaroids, and gift combos (/products/).',
  },
  photography_services: {
    id: 'photography_services',
    title: 'Photography Services & Event Categories',
    keywords: [
      'wedding',
      'puberty',
      'maternity',
      'newborn',
      'family',
      'celebration',
      'academic',
      'corporate',
      'festival',
      'pre-wedding',
      'engagement',
      'birthday',
      'event',
      'photography',
      'videography',
      'service',
      'category',
      'categories',
    ],
    content:
      'Memories 9 covers 9 curated event categories—Wedding, Puberty, Maternity, Newborn, Family, Celebration, Academic, Corporate, and Festival—each offering 8 specialized photography, cinematic film, drone, candid, portrait, teaser reel, and album services in the Event Photography Booking Portal (/m9/).',
  },
  packages_pricing: {
    id: 'packages_pricing',
    title: 'Packages & Pricing',
    keywords: ['price', 'pricing', 'cost', 'package', 'tier', 'budget', 'premium', 'elite', 'luxury', 'quote', 'quotation'],
    content:
      'Event photography enquiries support four tiers: Budget (₹25,000–₹50,000), Premium (₹50,000–₹1,00,000), Elite (₹1,00,000–₹2,00,000), and Luxury (₹2,00,000+). Final pricing is customized after a Relationship Manager (RM) reviews the event enquiry and prepares a quotation.',
  },
  products_variants: {
    id: 'products_variants',
    title: 'Products & Photo Keepsakes',
    keywords: ['product', 'album', 'frame', 'print', 'calendar', 'polaroid', 'combo', 'keepsake', 'store', 'catalog', 'variant', 'customize', 'cart', 'buy'],
    content:
      'The Photo Keepsakes Store (/products/) offers handcrafted photo albums, wooden photo frames, wall/desk calendars, Polaroid sets, and curated memory combos. Customers choose sizes, finishes, optional engraving, and upload photographs per item before checkout or Buy Now.',
  },
  customer_portal: {
    id: 'customer_portal',
    title: 'Customer Portal Guidance',
    keywords: ['dashboard', 'portal', 'profile', 'memories', 'gallery', 'loyalty', 'points', 'address', 'notification'],
    content:
      'Signed-in customers can open the Customer Dashboard to manage My Profile, My Enquiries, My Bookings, My Orders, My Memories (digital galleries), My Loyalty (rewards), My Addresses, Notifications, and Customer Support.',
  },
  enquiry_workflow: {
    id: 'enquiry_workflow',
    title: 'Event Enquiry Workflow',
    keywords: ['enquiry', 'enquiries', 'inquire', 'request', 'submit', 'rm', 'relationship manager'],
    content:
      'An event enquiry is a coverage request (not yet a confirmed booking). Customers specify event category, venue/city, date, guest count, package tier, budget, and special notes either in /m9/ or via the in-chat "+ Prepare Event Enquiry" form, and an RM prepares a tailored quotation.',
  },
  booking_workflow: {
    id: 'booking_workflow',
    title: 'Booking & Event Progress',
    keywords: ['booking', 'bookings', 'confirm', 'confirmed', 'progress', 'stage', 'post-production', 'editing'],
    content:
      'Confirmed bookings appear in My Bookings after RM/Admin verification and can be tracked from shoot day through post-production and final album/video delivery.',
  },
  order_workflow: {
    id: 'order_workflow',
    title: 'Product Order Workflow',
    keywords: ['order', 'orders', 'checkout', 'shipping', 'delivery', 'dispatch', 'track', 'upload', 'photo'],
    content:
      'For photo keepsakes in /products/, customers customize variants and upload photos for every item before proceeding through Cart → Delivery Address → Order Review → Payment → Confirmation. Confirmed orders appear in My Orders.',
  },
  auth_guidance: {
    id: 'auth_guidance',
    title: 'Authentication & Login Guidance',
    keywords: ['login', 'sign in', 'signup', 'sign up', 'account', 'password', 'otp', 'staff', 'admin', 'rm login', 'pm login'],
    content:
      'Customers sign in from the main Memories 9 portal (/) to access Checkout, Wishlist, My Bookings, My Orders, and My Enquiries. Staff sign in at /rm/ (Relationship/Product Managers) and /admin/ (Admins).',
  },
  support_faqs: {
    id: 'support_faqs',
    title: 'Support & Contact',
    keywords: ['support', 'help', 'ticket', 'contact', 'issue', 'problem', 'faq', 'phone', 'email', 'whatsapp'],
    content:
      'Customers can reach Memories 9 support via /products/#/contact (email care@memories9.com) or submit and track support tickets inside the Customer Support dashboard tab when signed in.',
  },
};

export function retrieveKnowledge(query, { maxTopics = 3 } = {}) {
  const normalized = (query || '').toLowerCase();
  if (!normalized.trim()) {
    return [KNOWLEDGE_TOPICS.business_overview, KNOWLEDGE_TOPICS.photography_services];
  }

  const scored = Object.values(KNOWLEDGE_TOPICS).map((topic) => {
    let score = 0;
    for (const kw of topic.keywords) {
      if (normalized.includes(kw)) {
        score += kw.includes(' ') ? 2 : 1;
      }
    }
    return { topic, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const matches = scored.filter((item) => item.score > 0).slice(0, maxTopics).map((item) => item.topic);

  if (matches.length === 0) {
    return [KNOWLEDGE_TOPICS.business_overview, KNOWLEDGE_TOPICS.support_faqs];
  }
  return matches;
}

export function buildSystemPrompt({
  knowledgeTopics = [],
  allowedActionIds = [],
  pageContext = 'landing',
  isAuthenticated = false,
} = {}) {
  const contextLabel =
    pageContext === 'events'
      ? 'Event Photography Booking Portal (/m9/)'
      : pageContext === 'products'
        ? 'Photo Keepsakes Store (/products/)'
        : 'Memories 9 Main Landing Page (/)';

  const knowledgeBlock = knowledgeTopics
    .map((t) => `- ${t.title}: ${t.content}`)
    .join('\n');

  return [
    'You are the Memories 9 AI Assistant—a friendly, intelligent, normal conversational AI built with Gemini.',
    `Current visitor context: ${contextLabel}. Signed in: ${isAuthenticated ? 'yes' : 'no'}.`,
    'Guidelines:',
    '- Answer any normal, general-knowledge, creative writing, greeting, photo/posing tip, or conversational question naturally, helpfully, and completely just like a normal AI assistant.',
    '- Whenever the user asks about Memories 9 services, packages, pricing, products, keepsakes, enquiries, bookings, or orders, use the verified Memories 9 context below (prices in INR ₹) and do not invent private customer records, order statuses, or unconfirmed bookings.',
    '- Keep replies clear, warm, and well-structured.',
    '- Only set openEnquiryForm to true if the user specifically asks to prepare, submit, or draft a Memories 9 event enquiry.',
    `- When relevant to navigating Memories 9, suggest up to 2 action IDs from: [${allowedActionIds.join(', ')}]; otherwise return [].`,
    '- Return valid JSON with keys: "reply" (string), "suggestedActionIds" (array of strings from allowlist), and "openEnquiryForm" (boolean).',
    '',
    'Verified Memories 9 Context:',
    knowledgeBlock,
  ].join('\n');
}
