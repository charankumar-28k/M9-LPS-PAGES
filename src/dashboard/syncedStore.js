import { useEffect, useRef, useState } from 'react';

const ENQUIRIES_KEY = 'm9_synced_enquiries';
const ORDERS_KEY = 'm9_synced_orders';
const WISHLIST_KEY = 'm9_synced_wishlist';
const CART_COUNT_KEY = 'm9_synced_cart_count';
const SESSION_KEY = 'm9_customer_session';
const RM_QUOTATIONS_KEY = 'memories9_quotations_v1';

function formatQuoteInr(q) {
  if (!q) return 'Pending Quotation';
  const raw =
    typeof q.finalPayable === 'number' && q.finalPayable > 0
      ? q.finalPayable
      : Number(String(q.amount || '0').replace(/[^0-9]/g, '')) || 0;
  return raw > 0 ? `₹${raw.toLocaleString('en-IN')}` : q.amount || 'Pending Quotation';
}

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function fetchAdminSyncState() {
  const endpoints = ['/api/admin/sync'];
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    endpoints.push('http://localhost:4101/api/admin/sync');
  }

  for (const ep of endpoints) {
    try {
      const res = await fetch(ep, { headers: { accept: 'application/json' } });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Try next endpoint
    }
  }
  return null;
}

function mapAdminOrdersToCustomerData(adminOrders, adminQuotations = []) {
  const serverEnquiries = [];
  const serverOrders = [];
  const nonDraftQuotes = (Array.isArray(adminQuotations) ? adminQuotations : []).filter(
    (q) => q && q.status !== 'Draft'
  );

  for (const ord of adminOrders || []) {
    if (!ord) continue;
    const isProductOrder =
      ord.syncedFrom === 'products' ||
      ord.enquiryDetails?.source === 'Media to Products Store';
    const isEventBooking =
      ord.syncedFrom === 'm9-booking' ||
      ord.syncedFrom === 'service' ||
      ord.enquiryDetails?.source === 'Book Any Event Website';

    if (isProductOrder) {
      const id = ord.orderId || ord.id;
      const pmName = ord.assignedPm?.name;
      const rmName = ord.assignedRm?.name;
      const stageLabel =
        ord.stageLabel ||
        (ord.status === 'New' ? 'Order placed' : ord.status || 'Order placed');
      serverOrders.push({
        id,
        title: ord.eventType || 'Photo Keepsake Order',
        date: ord.eventDate || 'Ordered Today',
        specs: ord.notes || ord.enquiryDetails?.selectedServices?.join(', ') || 'Handcrafted Photo Keepsake',
        status: pmName
          ? `${stageLabel} · PM: ${pmName}`
          : rmName
          ? `${stageLabel} · RM: ${rmName}`
          : stageLabel,
        badgeClass:
          ord.status === 'Completed' || ord.currentStageIndex >= 9
            ? 'bg-success-tint text-on-success-tint'
            : 'bg-accent-tint text-on-accent-tint',
        amount: ord.budget || ord.payment?.totalAmount || '₹2,668',
        estimatedDelivery: 'In 7–10 business days',
        courier: ord.courier || 'BlueDart Express (Scheduled)',
        trackingId: ord.trackingId || 'Pending Dispatch',
        currentStageIndex:
          typeof ord.currentStageIndex === 'number'
            ? ord.currentStageIndex
            : ord.status === 'Completed'
            ? 9
            : ord.status === 'In Progress'
            ? 4
            : 1,
        img: './images/thumb-album.jpg',
        syncedFrom: 'products',
      });
    } else if (isEventBooking) {
      const id = ord.linkedEnquiryId || ord.orderId || ord.id;
      const rmName = ord.assignedRm?.name;
      const matchedQuote =
        ord.quotation ||
        nonDraftQuotes.find(
          (q) =>
            q.enquiryId === id ||
            q.enquiryId === ord.orderId ||
            (q.customer &&
              ord.customerName &&
              q.customer.trim().toLowerCase() === ord.customerName.trim().toLowerCase())
        ) ||
        null;

      const statusText = matchedQuote
        ? matchedQuote.status === 'Approved'
          ? 'Quotation Approved'
          : 'Quotation Shared'
        : rmName
        ? ord.status === 'Completed'
          ? 'Confirmed'
          : ord.status === 'In Progress'
          ? 'RM Assigned · In Progress'
          : `RM Assigned (${rmName})`
        : 'Submitted to Admin';

      serverEnquiries.push({
        id,
        title: ord.eventType || 'Custom Event Photography',
        date: ord.eventDate || 'Upcoming Date',
        location: [ord.venue, ord.city].filter(Boolean).join(', ') || 'Location TBD',
        status: statusText,
        badgeClass:
          ord.status === 'Completed' || matchedQuote?.status === 'Approved'
            ? 'bg-success-tint text-on-success-tint'
            : matchedQuote || rmName
            ? 'bg-accent-tint text-on-accent-tint'
            : 'bg-warning-tint text-on-warning-tint',
        rm: rmName || matchedQuote?.sentBy || 'Pending Assignment',
        notes:
          ord.assignedRm?.note ||
          ord.notes ||
          'Submitted from Book Any Event flow.',
        quoteAmount: matchedQuote ? formatQuoteInr(matchedQuote) : ord.budget || 'Pending Quotation',
        quotation: matchedQuote,
        syncedFrom: 'service',
      });
    }
  }

  return { serverEnquiries, serverOrders, serverQuotations: nonDraftQuotes };
}

function mergeById(primary, secondary) {
  const seen = new Map();
  for (const item of primary) {
    if (item?.id && !seen.has(item.id)) {
      seen.set(item.id, item);
    }
  }
  for (const item of secondary) {
    if (item?.id && !seen.has(item.id)) {
      seen.set(item.id, item);
    }
  }
  return Array.from(seen.values());
}

export function readSyncedSnapshot(serverData = null) {
  const localEnquiries = safeReadJson(ENQUIRIES_KEY, []);
  const localOrders = safeReadJson(ORDERS_KEY, []);
  const wishlist = safeReadJson(WISHLIST_KEY, []);
  const session = safeReadJson(SESSION_KEY, null);
  let cartCount = 0;
  try {
    const rawCart = localStorage.getItem(CART_COUNT_KEY);
    cartCount = rawCart ? Number(rawCart) || 0 : 0;
  } catch {
    cartCount = 0;
  }

  const safeLocalEnquiries = Array.isArray(localEnquiries) ? localEnquiries : [];
  const safeLocalOrders = Array.isArray(localOrders) ? localOrders : [];
  const localRmQuotations = safeReadJson(RM_QUOTATIONS_KEY, []);
  const safeLocalQuotes = Array.isArray(localRmQuotations)
    ? localRmQuotations.filter((q) => q && q.status !== 'Draft')
    : [];

  const quotations = serverData?.serverQuotations?.length
    ? mergeById(serverData.serverQuotations, safeLocalQuotes)
    : safeLocalQuotes;

  const enquiries = serverData?.serverEnquiries?.length
    ? mergeById(serverData.serverEnquiries, safeLocalEnquiries)
    : safeLocalEnquiries;
  const orders = serverData?.serverOrders?.length
    ? mergeById(serverData.serverOrders, safeLocalOrders)
    : safeLocalOrders;

  return {
    enquiries,
    orders,
    quotations,
    wishlist: Array.isArray(wishlist) ? wishlist : [],
    cartCount,
    session,
  };
}

export function useSyncedDashboardData() {
  const serverDataRef = useRef(null);
  const [snapshot, setSnapshot] = useState(() => readSyncedSnapshot(null));

  useEffect(() => {
    let active = true;

    const pullFromServer = async () => {
      const data = await fetchAdminSyncState();
      if (!active || !data?.admin) return;
      const mapped = mapAdminOrdersToCustomerData(
        data.admin.m9_user_orders || [],
        data.admin.m9_user_quotations || []
      );
      serverDataRef.current = mapped;
      setSnapshot(readSyncedSnapshot(mapped));
    };

    const refreshLocal = () => setSnapshot(readSyncedSnapshot(serverDataRef.current));

    pullFromServer();
    const timer = window.setInterval(pullFromServer, 4000);
    window.addEventListener('storage', refreshLocal);
    window.addEventListener('focus', pullFromServer);

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('m9_portal_sync_v1');
      channel.onmessage = () => pullFromServer();
    }

    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener('storage', refreshLocal);
      window.removeEventListener('focus', pullFromServer);
      if (channel) channel.close();
    };
  }, []);

  return snapshot;
}

const BASELINE_RECENT_ACTIVITY = [
  {
    id: 'ord-ORD-2026-0841',
    icon: 'inventory_2',
    title: 'Heirloom Linen Photo Album',
    meta: 'ORD-2026-0841 · Design & Editing',
    time: '28 Nov 2026',
    sortTime: new Date('2026-11-28').getTime(),
    actionTab: 'orders',
  },
  {
    id: 'ord-ORD-2026-0795',
    icon: 'local_shipping',
    title: 'Framed Fine-Art Print (18×24 in)',
    meta: 'ORD-2026-0795 · Dispatched',
    time: '19 Nov 2026',
    sortTime: new Date('2026-11-19').getTime(),
    actionTab: 'orders',
  },
  {
    id: 'bk-BK-2026-0189',
    icon: 'event_available',
    title: 'Wedding & Sangeet Coverage',
    meta: 'BK-2026-0189 · Editing in Progress',
    time: '14 Nov 2026',
    sortTime: new Date('2026-11-14').getTime(),
    actionTab: 'bookings',
  },
  {
    id: 'bk-BK-2025-0914',
    icon: 'event_available',
    title: 'First Birthday Celebration',
    meta: 'BK-2025-0914 · Delivered',
    time: '18 Oct 2025',
    sortTime: new Date('2025-10-18').getTime(),
    actionTab: 'bookings',
  },
];

function parseActivityTimestamp(item, fallbackIndex) {
  const raw = item?.updatedAt || item?.createdAt || item?.date;
  if (raw) {
    const parsed = Date.parse(raw);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Date.now() - fallbackIndex * 1000;
}

export function getRecentActivity(orders = [], enquiries = [], limit = 4) {
  const items = [];
  (orders || []).forEach((ord, idx) => {
    items.push({
      id: `ord-${ord.id}`,
      icon: 'inventory_2',
      title: ord.title || 'Product Order',
      meta: `${ord.id} · ${ord.status || 'Order placed'}`,
      time: ord.date || 'Recent',
      sortTime: parseActivityTimestamp(ord, idx),
      actionTab: 'orders',
    });
  });
  (enquiries || []).forEach((enq, idx) => {
    items.push({
      id: `enq-${enq.id}`,
      icon: 'event_available',
      title: enq.title || 'Event Enquiry',
      meta: `${enq.id} · ${enq.status || 'Submitted'}`,
      time: enq.date || 'Recent',
      sortTime: parseActivityTimestamp(enq, idx),
      actionTab: 'enquiries',
    });
  });
  const combined = [...items, ...BASELINE_RECENT_ACTIVITY];
  combined.sort((a, b) => b.sortTime - a.sortTime);
  return combined.slice(0, limit);
}
