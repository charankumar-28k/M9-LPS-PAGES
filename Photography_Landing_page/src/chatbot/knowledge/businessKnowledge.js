/**
 * Modular, topic-segmented business knowledge base for Memories 9.
 * Derived from CHATBOT_TRAINING_KNOWLEDGE_BASE.md.
 *
 * IMPORTANT: This module contains verified public business workflows and rules only.
 * It does NOT contain live prices, availability, or private customer records.
 */

export const KNOWLEDGE_TOPICS = {
  business_overview: {
    id: 'business_overview',
    title: 'Business Overview',
    keywords: ['memories 9', 'about', 'studio', 'what is', 'company', 'overview', 'currency', 'inr'],
    content:
      'Memories 9 is a photography studio, event booking, and handcrafted photo keepsakes platform operating in INR (₹). Customers can explore event photography services, request event quotations, track confirmed bookings, and order handcrafted photo albums, frames, and keepsakes.',
  },
  photography_services: {
    id: 'photography_services',
    title: 'Photography Services & Event Categories',
    keywords: ['wedding', 'pre-wedding', 'engagement', 'maternity', 'birthday', 'corporate', 'event', 'photography', 'service', 'category', 'categories'],
    content:
      'Memories 9 offers event photography across categories such as Wedding, Pre-Wedding, Engagement, Maternity, Birthday, and Corporate events. Live active categories and availability are managed in the Event Photography Booking Portal (/m9/).',
  },
  packages_pricing: {
    id: 'packages_pricing',
    title: 'Packages & Pricing',
    keywords: ['price', 'pricing', 'cost', 'package', 'tier', 'budget', 'premium', 'elite', 'luxury', 'quote', 'quotation'],
    content:
      'Event photography enquiries support package tiers: Budget, Premium, Elite, and Luxury. Exact pricing is not fixed in chat; customers submit an event enquiry and receive a customized quotation from an assigned Relationship Manager (RM).',
  },
  products_variants: {
    id: 'products_variants',
    title: 'Products & Photo Keepsakes',
    keywords: ['product', 'album', 'frame', 'print', 'keepsake', 'store', 'catalog', 'variant', 'cart', 'buy'],
    content:
      'The Photo Keepsakes & Products Store (/products/) offers handcrafted photo albums, fine-art prints, frames, and keepsakes with product variants. Live catalog items, variants, and prices are served from the store.',
  },
  customer_portal: {
    id: 'customer_portal',
    title: 'Customer Portal Guidance',
    keywords: ['dashboard', 'portal', 'profile', 'memories', 'gallery', 'loyalty', 'points', 'address', 'notification'],
    content:
      'Authenticated customers have access to the Customer Dashboard with tabs for Overview, My Profile, My Enquiries, My Bookings, My Orders, My Memories (private digital galleries), My Loyalty (Gold Atelier points), My Addresses, Notifications, and Customer Support.',
  },
  enquiry_workflow: {
    id: 'enquiry_workflow',
    title: 'Event Enquiry Workflow',
    keywords: ['enquiry', 'enquiries', 'inquire', 'request', 'submit', 'rm', 'relationship manager'],
    content:
      'An event enquiry is a request for photography coverage (not a confirmed booking). Customers provide event category, venue/city, event date, guest count, package tier, budget, and special requirements. An assigned Relationship Manager (RM) reviews the enquiry and prepares a quotation.',
  },
  booking_workflow: {
    id: 'booking_workflow',
    title: 'Booking & Event Progress',
    keywords: ['booking', 'bookings', 'confirm', 'confirmed', 'progress', 'stage', 'post-production', 'editing'],
    content:
      'A booking is only confirmed after RM/Admin verification (including payment proof verification). Confirmed bookings appear in My Bookings and are tracked through an 8-stage event progress workflow through post-production and delivery.',
  },
  order_workflow: {
    id: 'order_workflow',
    title: 'Product Order Workflow',
    keywords: ['order', 'orders', 'checkout', 'shipping', 'delivery', 'dispatch', 'track'],
    content:
      'Customers add keepsakes to their cart in /products/, proceed through checkout, and initiate payment. Confirmed product orders can be tracked in My Orders through production and dispatch.',
  },
  auth_guidance: {
    id: 'auth_guidance',
    title: 'Authentication & Login Guidance',
    keywords: ['login', 'sign in', 'signup', 'sign up', 'account', 'password', 'otp', 'staff', 'admin', 'rm login', 'pm login'],
    content:
      'Customers sign in via the customer portal to access private enquiries, bookings, orders, memories, and support. Staff members (Relationship Managers and Product Managers) sign in separately at /rm/login, and Studio Admins at /admin/.',
  },
  support_faqs: {
    id: 'support_faqs',
    title: 'Support & FAQs',
    keywords: ['support', 'help', 'ticket', 'contact', 'issue', 'problem', 'faq'],
    content:
      'Authenticated customers can raise and track support tickets in the Customer Support tab or connect with their dedicated Relationship Manager.',
  },
  security_restrictions: {
    id: 'security_restrictions',
    title: 'Security & Privacy Restrictions',
    keywords: ['privacy', 'security', 'data', 'private', 'draft', 'internal', 'notes'],
    content:
      'Guest users cannot access private customer enquiries, bookings, orders, profiles, quotations, or notifications. Internal RM/Admin notes and Draft quotations are never exposed to customers.',
  },
};

/**
 * Retrieve relevant knowledge snippets for a user query.
 * Keeps prompt size bounded and avoids dumping the entire knowledge base.
 */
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
