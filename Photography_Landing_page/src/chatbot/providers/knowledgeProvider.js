/**
 * Replaceable Knowledge Provider interface for Memories 9.
 *
 * Separates data retrieval from WebLLM inference so backend APIs can be
 * connected without rewriting the AI engine or UI.
 *
 * Backend integration status:
 * - GET /api/events/categories      -> Pending backend verification
 * - GET /api/products/catalog       -> Pending backend verification
 * - GET /api/customer/profile       -> Pending backend verification (requires Bearer JWT)
 * - GET /api/customer/event-enquiries -> Pending backend verification (requires Bearer JWT)
 * - GET /api/customer/event-bookings  -> Pending backend verification (requires Bearer JWT)
 * - GET /api/customer/product-orders  -> Pending backend verification (requires Bearer JWT)
 */

import { KNOWLEDGE_TOPICS } from '../knowledge/businessKnowledge';

const PUBLIC_EVENT_CATEGORIES = [
  'Wedding',
  'Pre-Wedding',
  'Engagement',
  'Maternity',
  'Birthday',
  'Corporate',
];

const PUBLIC_PRODUCT_CATEGORIES = [
  'Handcrafted Photo Albums',
  'Framed Fine-Art Prints',
  'Photo Keepsakes',
];

/**
 * Frontend-only provider using verified public business information.
 * Strictly enforces guest vs authenticated boundaries and never fabricates
 * live prices, availability, or private customer records.
 */
export class FrontendKnowledgeProvider {
  constructor({ isAuthenticated = false } = {}) {
    this.isAuthenticated = Boolean(isAuthenticated);
  }

  async getEventCategories() {
    return {
      source: 'verified_public_docs',
      liveBackendConnected: false,
      categories: PUBLIC_EVENT_CATEGORIES,
    };
  }

  async getProducts() {
    return {
      source: 'verified_public_docs',
      liveBackendConnected: false,
      categories: PUBLIC_PRODUCT_CATEGORIES,
      note: 'Live product variants and INR pricing are available in the Products Store (/products/).',
    };
  }

  async getCustomerProfile() {
    if (!this.isAuthenticated) {
      return { authorized: false, reason: 'Authentication required to view customer profile.' };
    }
    return {
      authorized: true,
      liveBackendConnected: false,
      note: 'Customer profile is managed in the My Profile dashboard tab; backend API adapter is pending verification.',
    };
  }

  async getCustomerEnquiries() {
    if (!this.isAuthenticated) {
      return { authorized: false, reason: 'Authentication required to view enquiries.' };
    }
    return {
      authorized: true,
      liveBackendConnected: false,
      note: 'Live enquiries and quotations are viewed in My Enquiries; backend API adapter is pending verification.',
    };
  }

  async getCustomerBookings() {
    if (!this.isAuthenticated) {
      return { authorized: false, reason: 'Authentication required to view bookings.' };
    }
    return {
      authorized: true,
      liveBackendConnected: false,
      note: 'Confirmed bookings and 8-stage progress are viewed in My Bookings; backend API adapter is pending verification.',
    };
  }

  async getCustomerOrders() {
    if (!this.isAuthenticated) {
      return { authorized: false, reason: 'Authentication required to view orders.' };
    }
    return {
      authorized: true,
      liveBackendConnected: false,
      note: 'Product orders and dispatch tracking are viewed in My Orders; backend API adapter is pending verification.',
    };
  }

  async getBusinessFAQs() {
    return Object.values(KNOWLEDGE_TOPICS).map((t) => ({
      id: t.id,
      title: t.title,
      summary: t.content,
    }));
  }
}

/**
 * Backend-ready API adapter template (not enabled until endpoints and
 * Supabase JWT session are verified in this frontend).
 */
export class ApiKnowledgeProvider {
  constructor({ baseUrl = '', getAccessToken }) {
    this.baseUrl = baseUrl;
    this.getAccessToken = getAccessToken;
  }

  async _fetchJson(path, { requiresAuth = false } = {}) {
    const headers = { Accept: 'application/json' };
    if (requiresAuth) {
      const token = typeof this.getAccessToken === 'function' ? await this.getAccessToken() : null;
      if (!token) {
        throw new Error('Authentication required.');
      }
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(`${this.baseUrl}${path}`, { headers });
    if (!res.ok) {
      throw new Error(`API request failed (${res.status})`);
    }
    return res.json();
  }

  getEventCategories() {
    return this._fetchJson('/api/events/categories');
  }

  getProducts() {
    return this._fetchJson('/api/products/catalog');
  }

  getCustomerProfile() {
    return this._fetchJson('/api/customer/profile', { requiresAuth: true });
  }

  getCustomerEnquiries() {
    return this._fetchJson('/api/customer/event-enquiries', { requiresAuth: true });
  }

  getCustomerBookings() {
    return this._fetchJson('/api/customer/event-bookings', { requiresAuth: true });
  }

  getCustomerOrders() {
    return this._fetchJson('/api/customer/product-orders', { requiresAuth: true });
  }

  async getBusinessFAQs() {
    return Object.values(KNOWLEDGE_TOPICS).map((t) => ({
      id: t.id,
      title: t.title,
      summary: t.content,
    }));
  }
}
