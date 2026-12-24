import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ensureRmSyncStarted,
  queueRmSync,
  readStoredJson,
  writeStoredJson,
} from '../services/syncClient';
import {
  INITIAL_BOOKINGS,
  INITIAL_COMMUNICATIONS,
  INITIAL_CUSTOMERS,
  INITIAL_ENQUIRIES,
  INITIAL_FOLLOWUPS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUOTATIONS,
  INITIAL_TASKS,
  USER_PROFILE,
} from '../data/dashboardData';
// NOTE: INITIAL_* arrays are used only as structural fallbacks for empty localStorage.
// After DB hydration, all state is replaced with authoritative Supabase records.
import { formatDateDisplay, formatTime12h, getLocalDateStr } from '../utils/followUpUtils';
import { normalizePhone } from '../utils/customerUtils';
import {
  computeQuotationFinalPayable,
  openQuotationWhatsApp,
} from '../utils/whatsappUtils';
import {
  computeVerificationProgress,
  createDefaultVerification,
} from '../utils/verificationUtils';
import {
  BOOKING_TRACK_STAGES,
  createDefaultBookingProgress,
} from '../utils/bookingProgressUtils';
import {
  INITIAL_PM_NOTIFICATIONS,
  INITIAL_PM_ORDERS,
  INITIAL_PM_PRODUCTS,
  INITIAL_PM_SERVICES,
  PM_PRODUCT_STAGES,
} from '../data/pmData';
import { supabase } from '../lib/supabaseClient';
import { createAuthenticatedApiClient } from '../../../../shared/auth/apiClient';
import { uploadPrivateMedia, fetchAuthorizedSignedUrl } from '../../../../shared/storage/mediaService';
import { validateUploadFile, sanitizeFileName } from '../../../../shared/storage/fileValidation';
import { STORAGE_BUCKETS } from '../../../../shared/storage/storageConfig';
import { useRealtimeSubscription } from '../../../../shared/realtime/useRealtimeSubscription';
import { REALTIME_TABLES } from '../../../../shared/realtime/realtimeConfig';
import { useAuth } from './AuthContext';

const rmApiFetch = createAuthenticatedApiClient(async () => {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
});

function isBackendUnavailable(err) {
  return (
    err?.status === 503 ||
    /backend service is unavailable|failed to fetch|networkerror/i.test(err?.message || '')
  );
}

const PAYMENT_METHOD_MAP = {
  upi: 'UPI',
  card: 'Card',
  'credit / debit card': 'Card',
  netbanking: 'NetBanking',
  'net banking': 'NetBanking',
  banktransfer: 'BankTransfer',
  'bank transfer': 'BankTransfer',
  'bank transfer (neft/imps)': 'BankTransfer',
  cash: 'Cash',
};

const ENQUIRIES_STORAGE_KEY = 'memories9_enquiries_v1';
const CUSTOMERS_STORAGE_KEY = 'memories9_customers_v1';
const VERIFICATIONS_STORAGE_KEY = 'memories9_verifications_v3';
const BOOKING_PROGRESS_STORAGE_KEY = 'memories9_booking_progress_v1';

function readStoredEnquiries() {
  try {
    const raw = localStorage.getItem(ENQUIRIES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const FOLLOWUPS_STORAGE_KEY = 'memories9_followups_v1';

function readStoredCustomers() {
  try {
    const raw = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredFollowUps() {
  try {
    const raw = localStorage.getItem(FOLLOWUPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredVerifications() {
  try {
    const raw = localStorage.getItem(VERIFICATIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function readStoredBookingProgress() {
  try {
    const raw = localStorage.getItem(BOOKING_PROGRESS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

const QUOTATIONS_STORAGE_KEY = 'memories9_quotations_v1';
const BOOKINGS_STORAGE_KEY = 'memories9_bookings_v1';
const COMMUNICATIONS_STORAGE_KEY = 'memories9_communications_v1';
const TASKS_STORAGE_KEY = 'memories9_tasks_v1';
const NOTIFICATIONS_STORAGE_KEY = 'memories9_notifications_v1';
const PM_ORDERS_STORAGE_KEY = 'memories9_pm_orders_v1';
const PM_NOTIFICATIONS_STORAGE_KEY = 'memories9_pm_notifications_v1';
const PM_SERVICES_STORAGE_KEY = 'memories9_pm_services_v1';
const PM_PRODUCTS_STORAGE_KEY = 'memories9_pm_products_v1';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [enquiries, setEnquiries] = useState(() => readStoredEnquiries());
  const [customers, setCustomers] = useState(() => readStoredCustomers());
  const [followUps, setFollowUps] = useState(() => readStoredFollowUps());
  const [verifications, setVerifications] = useState({});
  const [bookingProgressMap, setBookingProgressMap] = useState(() => readStoredBookingProgress());
  const [quotations, setQuotations] = useState(() => readStoredJson(QUOTATIONS_STORAGE_KEY, []));
  const [bookings, setBookings] = useState(() => readStoredJson(BOOKINGS_STORAGE_KEY, []));
  const [communications, setCommunications] = useState(() => readStoredJson(COMMUNICATIONS_STORAGE_KEY, []));
  const [tasks, setTasks] = useState(() => readStoredJson(TASKS_STORAGE_KEY, []));
  const [notifications, setNotifications] = useState(() => readStoredJson(NOTIFICATIONS_STORAGE_KEY, []));
  const [pmOrders, setPmOrders] = useState([]);
  const [pmNotifications, setPmNotifications] = useState([]);
  const [pmServices, setPmServices] = useState([]);
  const [pmProducts, setPmProducts] = useState([]);
  const remoteHydratedKeysRef = useRef(new Set());
  const hasMountedRef = useRef(false);
  const seenEnquiryIdsRef = useRef(null);
  const rmBackendCooldownUntilRef = useRef(0);
  const { user: authUser } = useAuth();
  const [profile, setProfile] = useState(() => {
    try {
      const raw = localStorage.getItem('memories9_rm_profile_v1');
      if (raw) return { ...USER_PROFILE, ...JSON.parse(raw) };
    } catch {
      // Ignore storage errors
    }
    return USER_PROFILE;
  });
  const soundAlertsRef = useRef(profile?.preferences?.soundAlerts !== false);
  useEffect(() => {
    soundAlertsRef.current = profile?.preferences?.soundAlerts !== false;
  }, [profile?.preferences?.soundAlerts]);

  const playNewEnquiryChime = useCallback(() => {
    if (!soundAlertsRef.current || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [880, 1174.66]; // A5 -> D6 soft chime
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        gain.gain.setValueAtTime(0.001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.11 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.24);
      });
      setTimeout(() => {
        ctx.close().catch(() => {});
      }, 600);
    } catch {
      /* ignore audio autoplay blocks */
    }
  }, []);

  // Hydrate from DB — role-scoped, no duplication
  const hydrateFromDb = useCallback(async (role) => {
    if (!supabase) return;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData?.session?.access_token) return;
    const currentUserId = sessionData.session.user?.id || '';

    const isRm = role === 'RM' || role === 'Admin';
    const isPm = role === 'PM' || role === 'Admin';

    if (isRm) {
      let skipRmBackend = Date.now() < rmBackendCooldownUntilRef.current;
      if (!skipRmBackend) {
        try {
          const hRes = await fetch('/api/rm/health', { cache: 'no-store' });
          const hJson = await hRes.json().catch(() => null);
          if (!hRes.ok || hJson?.offline || hJson?.ok === false) {
            skipRmBackend = true;
            rmBackendCooldownUntilRef.current = Date.now() + 30000;
          }
        } catch {
          skipRmBackend = true;
          rmBackendCooldownUntilRef.current = Date.now() + 30000;
        }
      }
      const [enqR, fuR, taskR, commR, qtnR, bkR, payR, custR, notifR, profR] = skipRmBackend
        ? new Array(10).fill({ status: 'rejected', reason: { status: 503 } })
        : await Promise.allSettled([
            rmApiFetch('/api/rm/event-enquiries'),
            rmApiFetch('/api/rm/followups'),
            rmApiFetch('/api/rm/tasks'),
            rmApiFetch('/api/rm/communications'),
            rmApiFetch('/api/rm/quotations'),
            rmApiFetch('/api/rm/event-bookings'),
            rmApiFetch('/api/rm/payment-transactions'),
            rmApiFetch('/api/rm/customers'),
            rmApiFetch('/api/rm/notifications'),
            rmApiFetch('/api/rm/profile'),
          ]);

      if (!skipRmBackend && [enqR, fuR, qtnR, bkR].every((r) => r.status === 'rejected' && (r.reason?.status === 503 || !r.reason?.status))) {
        rmBackendCooldownUntilRef.current = Date.now() + 30000;
      }

      let enqRes = enqR.status === 'fulfilled' ? enqR.value : null;
      let fuRes = fuR.status === 'fulfilled' ? fuR.value : null;
      const taskRes = taskR.status === 'fulfilled' ? taskR.value : null;
      let commRes = commR.status === 'fulfilled' ? commR.value : null;
      let qtnRes = qtnR.status === 'fulfilled' ? qtnR.value : null;
      let bkRes = bkR.status === 'fulfilled' ? bkR.value : null;
      let payRes = payR.status === 'fulfilled' ? payR.value : null;
      const custRes = custR.status === 'fulfilled' ? custR.value : null;
      let notifRes = notifR.status === 'fulfilled' ? notifR.value : null;
      let profRes = profR.status === 'fulfilled' ? profR.value : null;

      // Direct Supabase RLS fallback if rm-server is temporarily unreachable
      if (supabase) {
        if (!Array.isArray(enqRes?.enquiries)) {
          const { data: fallbackEnqs } = await supabase
            .from('event_enquiries')
            .select(`
              id, enquiry_number, customer_id, customer_name, email, phone, city,
              event_type, event_date, venue_name, venue_id,
              package_type, budget_tier, budget_amount, guest_count,
              selected_services, selected_features,
              preferred_contact_time, special_instructions, special_requirements,
              status, priority, source, received_date, created_at, updated_at,
              rm_assignments(id, rm_user_id, region, admin_note, is_active, assigned_at),
              event_venues(id, name, city, address_line)
            `)
            .order('created_at', { ascending: false });
          if (Array.isArray(fallbackEnqs)) enqRes = { ok: true, enquiries: fallbackEnqs };
        }
        if (!Array.isArray(fuRes?.followups)) {
          const { data: fallbackFu } = await supabase
            .from('rm_followups')
            .select('*, event_enquiries(enquiry_number, customer_name, phone, email, event_type)')
            .order('scheduled_date', { ascending: true });
          if (Array.isArray(fallbackFu)) fuRes = { ok: true, followups: fallbackFu };
        }
        if (!Array.isArray(commRes?.communications)) {
          const { data: fallbackComms } = await supabase
            .from('rm_communications')
            .select('*, event_enquiries(enquiry_number, customer_name)')
            .order('sent_at', { ascending: false });
          if (Array.isArray(fallbackComms)) {
            commRes = {
              ok: true,
              communications: fallbackComms.map((c) => ({
                ...c,
                customer: c.event_enquiries?.customer_name || c.subject || 'Customer',
                enquiryId: c.event_enquiries?.enquiry_number || c.enquiry_id,
                enquiryDbId: c.enquiry_id,
                summary: c.message || '',
                timestamp: c.sent_at
                  ? new Date(c.sent_at).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Recent',
              })),
            };
          }
        }
        if (!profRes?.profile && currentUserId) {
          const { data: fallbackProf } = await supabase
            .from('profiles')
            .select('id, email, full_name, phone, employee_id, region, availability_status, avatar_url, preferences, created_at, updated_at')
            .eq('id', currentUserId)
            .maybeSingle();
          if (fallbackProf) profRes = { ok: true, profile: fallbackProf };
        }
        if (!Array.isArray(notifRes?.notifications)) {
          const { data: fallbackNotifs } = await supabase
            .from('notifications')
            .select('*')
            .order('created_at', { ascending: false });
          if (Array.isArray(fallbackNotifs)) {
            notifRes = {
              ok: true,
              notifications: fallbackNotifs.map((n) => ({
                id: n.id,
                title: n.title,
                message: n.message,
                route: n.route || '/enquiries',
                read: Boolean(n.is_read),
                entityType: n.entity_type,
                entityId: n.entity_id,
                createdAt: n.created_at,
                time: n.created_at
                  ? new Date(n.created_at).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Recent',
              })),
            };
          }
        }
        if (!Array.isArray(qtnRes?.quotations)) {
          const { data: fallbackQtn } = await supabase
            .from('quotations')
            .select('*, quotation_items(*)')
            .order('created_at', { ascending: false });
          if (Array.isArray(fallbackQtn)) qtnRes = { ok: true, quotations: fallbackQtn };
        }
        if (!Array.isArray(bkRes?.bookings)) {
          const { data: fallbackBk } = await supabase
            .from('event_bookings')
            .select('*, booking_progress(*), event_enquiries(enquiry_number, customer_name)')
            .order('created_at', { ascending: false });
          if (Array.isArray(fallbackBk)) bkRes = { ok: true, bookings: fallbackBk };
        }
        if (!Array.isArray(payRes?.transactions)) {
          const { data: fallbackPay } = await supabase
            .from('payment_transactions')
            .select('*')
            .order('created_at', { ascending: false });
          if (Array.isArray(fallbackPay)) {
            const mediaIds = [...new Set(fallbackPay.map((p) => p.proof_media_id).filter(Boolean))];
            const signedMap = {};
            if (mediaIds.length > 0) {
              const { data: mediaRows } = await supabase
                .from('media_assets')
                .select('id, bucket_name, storage_path, file_name')
                .in('id', mediaIds);
              await Promise.all(
                (mediaRows || []).map(async (m) => {
                  const { data: signed } = await supabase.storage.from(m.bucket_name).createSignedUrl(m.storage_path, 120);
                  if (signed?.signedUrl) signedMap[m.id] = { url: signed.signedUrl, fileName: m.file_name };
                })
              );
            }
            payRes = {
              ok: true,
              transactions: fallbackPay.map((p) => ({
                ...p,
                proofSignedUrl: p.proof_media_id ? signedMap[p.proof_media_id]?.url || null : null,
                proofFileName: p.proof_media_id ? signedMap[p.proof_media_id]?.fileName || p.metadata?.proofName || null : p.metadata?.proofName || null,
              })),
            };
          }
        }
      }

      const enqNumByDbId = {};
      if (Array.isArray(enqRes?.enquiries)) {
        // Build RM name map from backend-enriched assignedRm & embedded profiles
        const rmProfileMap = {};
        for (const e of enqRes.enquiries) {
          if (e.id && e.enquiry_number) enqNumByDbId[e.id] = e.enquiry_number;
          if (e.assignedRm?.id && e.assignedRm?.name) {
            rmProfileMap[e.assignedRm.id] = e.assignedRm.name;
          }
          for (const a of (e.rm_assignments || [])) {
            if (a.rm_user_id && a.profiles?.full_name) {
              rmProfileMap[a.rm_user_id] = a.profiles.full_name;
            }
          }
        }
        // Fetch current user's own profile name if not already resolved
        if (currentUserId && !rmProfileMap[currentUserId]) {
          const { data: mp } = await supabase
            .from('profiles')
            .select('id, full_name')
            .eq('id', currentUserId)
            .maybeSingle();
          if (mp?.full_name) rmProfileMap[currentUserId] = mp.full_name;
        }
        const mappedEnqs = enqRes.enquiries.map((e) => {
          const activeAssignment = (e.rm_assignments || []).find((a) => a.is_active) || null;
          const rmUuid = activeAssignment?.rm_user_id || e.assignedRm?.id || '';
          return {
            id: e.enquiry_number || e.id,
            dbId: e.id,
            customerId: e.customer_id,
            customer: e.customer_name,
            email: e.email,
            phone: e.phone,
            city: e.city || '',
            category: e.event_type,
            eventDate: e.event_date ? new Date(e.event_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
            eventDateIso: e.event_date || '',
            venue: e.venue_name || e.event_venues?.name || '',
            guests: e.guest_count || 0,
            budget: e.budget_amount ? `₹${Number(e.budget_amount).toLocaleString('en-IN')}` : e.budget_tier || '',
            budgetTier: e.budget_tier || '',
            budgetAmount: e.budget_amount || null,
            packageType: e.package_type || '',
            selectedServices: e.selected_services || [],
            selectedFeatures: e.selected_features || [],
            specialInstructions: e.special_instructions || '',
            specialRequirements: e.special_requirements || '',
            preferredContactTime: e.preferred_contact_time || '',
            status: e.status === 'Cancelled' ? 'Lost' : e.status,
            priority: e.priority || 'Medium',
            source: e.source || 'Website',
            receivedDate: e.received_date || e.created_at?.slice(0, 10) || '',
            assignedDate: activeAssignment?.assigned_at?.slice(0, 10) || e.assignedRm?.assignedAt?.slice(0, 10) || '',
            assignedToId: rmUuid,
            assignedTo: rmUuid ? (rmProfileMap[rmUuid] || e.assignedRm?.name || rmUuid) : '',
            assignedRmRegion: activeAssignment?.region || e.assignedRm?.region || '',
            adminNote: activeAssignment?.admin_note || e.assignedRm?.note || '',
            notes: e.special_requirements || '',
            createdAt: e.created_at || '',
          };
        });
        const nextIds = new Set(mappedEnqs.map((item) => item.dbId || item.id));
        if (seenEnquiryIdsRef.current === null) {
          seenEnquiryIdsRef.current = nextIds;
        } else {
          const newlyArrived = mappedEnqs.filter((item) => !seenEnquiryIdsRef.current.has(item.dbId || item.id));
          seenEnquiryIdsRef.current = nextIds;
          if (newlyArrived.length > 0) {
            playNewEnquiryChime();
          }
        }
        setEnquiries(mappedEnqs);

        // Automatically sync every customer enquiry received from Admin into All Customers
        const backendCustomers = Array.isArray(custRes?.customers) ? custRes.customers : null;
        if (backendCustomers) {
          setCustomers(backendCustomers);
        } else {
          setCustomers(
            mappedEnqs.map((enq) => ({
              id: enq.id,
              enquiryDbId: enq.dbId,
              enquiryId: enq.id,
              customerId: enq.customerId || null,
              name: enq.customer || 'Customer',
              phone: enq.phone || '',
              email: enq.email || '',
              city: enq.city || '',
              assignedToId: enq.assignedToId || '',
              assignedTo: enq.assignedTo || '',
              registrationDate: enq.receivedDate || enq.createdAt?.slice(0, 10) || '',
              stage: enq.status === 'Lost' ? 'Lost' : 'Active Customer',
              _fromDb: true,
            }))
          );
        }
      }

      if (Array.isArray(fuRes?.followups)) {
        setFollowUps(fuRes.followups.map((f) => ({
          id: f.id,
          dbId: f.id,
          enquiryId: enqNumByDbId[f.enquiry_id] || f.event_enquiries?.enquiry_number || f.enquiry_id,
          enquiryDbId: f.enquiry_id,
          scheduledDate: f.scheduled_date,
          scheduledTime: f.scheduled_time || '',
          channel: f.channel,
          priority: f.priority,
          status: f.status,
          note: f.notes || '',
          notes: f.notes || '',
          customer: f.event_enquiries?.customer_name || f.customer_name || '',
          phone: f.event_enquiries?.phone || '',
          email: f.event_enquiries?.email || '',
          eventType: f.event_enquiries?.event_type || '',
          reminderNotification: true,
          dueTime: f.scheduled_date ? `${f.scheduled_date} · ${f.scheduled_time || '11:00 AM'}` : '',
        })));
      }
      if (Array.isArray(taskRes?.tasks)) {
        setTasks(taskRes.tasks.map((t) => ({
          id: t.id, enquiryId: t.enquiry_id, title: t.title,
          due: t.due_label || '', priority: t.priority, done: Boolean(t.is_completed),
        })));
      }
      if (profRes?.profile) {
        const dbP = profRes.profile;
        const dbPrefs = dbP.preferences && typeof dbP.preferences === 'object' ? dbP.preferences : {};
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', dbPrefs.theme === 'dark');
        }
        setProfile((prev) => ({
          ...prev,
          name: dbP.full_name || prev.name,
          email: dbP.email || prev.email,
          phone: dbP.phone || prev.phone,
          rmId: dbP.employee_id || prev.rmId,
          region: dbP.region || prev.region,
          availabilityStatus: dbP.availability_status || prev.availabilityStatus || 'Available',
          avatarUrl: dbP.avatar_url || prev.avatarUrl,
          preferences: { ...(prev.preferences || {}), ...dbPrefs },
          lastUpdated: dbP.updated_at
            ? new Date(dbP.updated_at).toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : prev.lastUpdated,
        }));
      }
      if (Array.isArray(notifRes?.notifications)) {
        setNotifications(notifRes.notifications);
      }
      if (Array.isArray(commRes?.communications)) {
        setCommunications(
          commRes.communications.map((c) => ({
            ...c,
            customer: c.customer || c.event_enquiries?.customer_name || c.subject || 'Customer',
            enquiryId: c.enquiryId || c.event_enquiries?.enquiry_number || c.enquiry_id || 'Manual Log',
            summary: c.summary || c.message || '',
            timestamp:
              c.timestamp ||
              (c.sent_at
                ? new Date(c.sent_at).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Recent'),
          }))
        );
      }
      if (Array.isArray(qtnRes?.quotations)) {
        setQuotations(qtnRes.quotations.map((q) => {
          const items = q.quotation_items || [];
          return {
            id: q.id,
            dbId: q.id,
            quotationNumber: q.quotation_number,
            enquiryId: enqNumByDbId[q.enquiry_id] || q.enquiry_id,
            enquiryDbId: q.enquiry_id,
            packageName: q.title,
            packageDescription: q.notes || '',
            category: q.category || '',
            status: q.status,
            amount: Number(q.subtotal_amount || q.total_amount || 0),
            discount: Number(q.discount_amount || 0),
            finalPayable: Number(q.total_amount || 0),
            termsAndConditions: q.terms || '',
            sentDate: q.sent_at ? new Date(q.sent_at).toLocaleDateString('en-IN') : '',
            sentToDashboard: q.status !== 'Draft',
            servicesIncluded: items.map((it) => it.item_name).filter(Boolean),
            items,
          };
        }));
      }
      if (Array.isArray(bkRes?.bookings)) {
        const enqByDbId = new Map((enqRes?.enquiries || []).map((e) => [e.id, e]));
        const nextProgressMap = {};
        setBookings(bkRes.bookings.map((b) => {
          const matchedEnq = enqByDbId.get(b.enquiry_id);
          const totalAmt = Number(b.total_amount ?? b.total_package_amount ?? 0);
          const allEnqTxns = (payRes?.transactions || []).filter(
            (t) =>
              t.enquiry_id === b.enquiry_id &&
              t.verification_status !== 'Rejected' &&
              t.status !== 'Failed'
          );
          const advTxns = allEnqTxns.filter(
            (t) => t.payment_type !== 'final' && t.payment_type !== 'partial' && t.payment_purpose !== 'booking_balance'
          );
          const verifiedAdvTxns = advTxns.filter(
            (t) => t.verification_status === 'Verified' || t.status === 'Captured'
          );
          const balanceTxns = allEnqTxns.filter(
            (t) => t.payment_type === 'final' || t.payment_type === 'partial' || t.payment_purpose === 'booking_balance'
          );
          const advAmt =
            verifiedAdvTxns.length > 0
              ? Number(verifiedAdvTxns[0].amount || 0)
              : advTxns.length > 0
                ? Number(advTxns[0].amount || 0)
                : balanceTxns.length === 0
                  ? Number(b.advance_amount || 0)
                  : 0;
          const displayId = b.booking_number || b.id;
          const mappedAddPayments = balanceTxns.slice(0, 1).map((t) => ({
            id: t.id,
            amount: Number(t.amount || 0),
            date: t.payment_date || t.created_at?.slice(0, 10) || '',
            method: t.method || 'UPI',
            reference: t.transaction_ref || '',
            remarks: t.metadata?.remarks || '',
            proofName: t.proofFileName || t.metadata?.proofName || '',
            proofDataUrl: t.proofSignedUrl || '',
            verified: t.verification_status === 'Verified' || t.status === 'Captured',
            verifiedBy: t.verifiedByName || '',
            verifiedAt: t.verified_at ? t.verified_at.slice(0, 16).replace('T', ' · ') : '',
          }));
          if (Array.isArray(b.booking_progress) && b.booking_progress.length > 0) {
            const stagesObj = {};
            for (const st of b.booking_progress) {
              stagesObj[st.stage_key] = {
                completed: Boolean(st.completed),
                delayed: Boolean(st.delayed),
                completedAt: st.completed_at ? st.completed_at.slice(0, 16).replace('T', ' · ') : '',
                verifiedBy: '',
                remarks: st.remarks || '',
              };
            }
            nextProgressMap[displayId] = {
              ...createDefaultBookingProgress({ bookingAmount: totalAmt, advancePaid: advAmt }, null),
              totalPackageAmount: totalAmt,
              advanceAmount: advAmt,
              additionalPayments: mappedAddPayments,
              stages: stagesObj,
            };
          }
          return {
            id: displayId,
            dbId: b.id,
            enquiryId: enqNumByDbId[b.enquiry_id] || b.event_enquiries?.enquiry_number || b.enquiry_id,
            enquiryDbId: b.enquiry_id,
            quotationId: b.quotation_id || '',
            customer: b.event_enquiries?.customer_name || matchedEnq?.customer_name || 'Customer',
            assignedRm: matchedEnq?.assignedRm?.name || '',
            title: b.event_name || b.title || 'Event Booking',
            date: b.event_date ? new Date(b.event_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
            eventDate: b.event_date || '',
            venue: b.venue_name || '',
            totalPackageAmount: totalAmt,
            advanceAmount: advAmt,
            bookingAmount: totalAmt,
            advancePaid: advAmt,
            status: b.booking_status || b.status || 'Confirmed',
            confirmedAt: b.confirmed_at || '',
          };
        }));
        if (Object.keys(nextProgressMap).length > 0) {
          setBookingProgressMap((prev) => ({ ...prev, ...nextProgressMap }));
        }
      }
      if (Array.isArray(payRes?.transactions)) {
        const mappedEnqs = enqRes?.enquiries || [];
        const mappedQtns = qtnRes?.quotations || [];
        const mappedBkgs = bkRes?.bookings || [];
        const txnsByEnqKey = new Map();
        for (const t of payRes.transactions) {
          const enqKey = enqNumByDbId[t.enquiry_id] || t.enquiry_id;
          if (!enqKey) continue;
          const arr = txnsByEnqKey.get(enqKey) || [];
          arr.push(t);
          txnsByEnqKey.set(enqKey, arr);
        }
        setVerifications((prev) => {
          const next = { ...prev };
          for (const [enqKey, txns] of txnsByEnqKey.entries()) {
            const rawEnq = mappedEnqs.find((e) => (e.enquiry_number || e.id) === enqKey);
            const rawQuote = mappedQtns.find((q) => (enqNumByDbId[q.enquiry_id] || q.enquiry_id) === enqKey);
            const rawBkg = mappedBkgs.find((b) => (enqNumByDbId[b.enquiry_id] || b.enquiry_id) === enqKey);
            const base = prev[enqKey] || createDefaultVerification(
              rawEnq ? { id: enqKey, budgetAmount: rawEnq.budget_amount } : null,
              rawQuote ? { finalPayable: Number(rawQuote.total_amount || 0) } : null,
              rawBkg ? { bookingAmount: Number(rawBkg.total_package_amount || 0) } : null
            );
            const latestMeta = txns[0]?.metadata || {};
            const totalPkg =
              Number(rawBkg?.total_package_amount) ||
              Number(rawQuote?.total_amount) ||
              Number(latestMeta.totalPackageAmount) ||
              Number(rawEnq?.budget_amount) ||
              base.payment.totalPackageAmount;
            const advReq =
              Number(latestMeta.advanceRequired) ||
              Math.round(totalPkg * 0.3) ||
              base.payment.advanceRequired;
            const mappedTxns = txns.map((t) => ({
              id: t.id,
              dbId: t.id,
              amount: Number(t.amount || 0),
              date: t.payment_date || t.created_at?.slice(0, 10) || '',
              method: t.method || 'UPI',
              paymentType: t.payment_type || 'advance',
              reference: t.transaction_ref,
              proofMediaId: t.proof_media_id || null,
              proofSignedUrl: t.proofSignedUrl || '',
              proofName: t.proofFileName || t.metadata?.proofName || 'payment-proof.png',
              proofDataUrl: t.proofSignedUrl || '',
              uploadedAt: t.created_at ? t.created_at.slice(0, 16).replace('T', ' · ') : '',
              verified: t.verification_status === 'Verified' || t.status === 'Captured',
              rejected: t.verification_status === 'Rejected' || t.status === 'Failed',
              rejectionReason: t.metadata?.rejectionReason || '',
              verifiedBy: t.verifiedByName || '',
              verifiedById: t.verifiedByEmployeeId || '',
              verifiedAt: t.verified_at ? t.verified_at.slice(0, 16).replace('T', ' · ') : '',
            }));
            const hasVerified = mappedTxns.some((t) => t.verified && !t.rejected);
            const hasRejected = !hasVerified && mappedTxns.some((t) => t.rejected);
            next[enqKey] = {
              ...base,
              checklist: rawBkg
                ? (rawBkg.verification_checklist &&
                  Object.keys(rawBkg.verification_checklist).length > 0
                    ? rawBkg.verification_checklist
                    : {
                        eventDetailsVerified: true,
                        termsConfirmed: true,
                        advancePaymentReceived: true,
                        finalBookingApproval: true,
                      })
                : base.checklist,
              payment: {
                ...base.payment,
                totalPackageAmount: totalPkg,
                advanceRequired: advReq,
                transactions: mappedTxns,
              },
              approval: {
                ...base.approval,
                status: rawBkg
                  ? 'Confirmed Booking'
                  : hasVerified
                  ? 'Payment Verified'
                  : hasRejected
                  ? 'Rejected / On Hold'
                  : 'Pending Verification',
                confirmedBy: rawBkg
                  ? (rawEnq?.assignedRm?.name || mappedTxns[0]?.verifiedBy || 'RM')
                  : base.approval?.confirmedBy || '',
                confirmedAt: rawBkg?.confirmed_at
                  ? rawBkg.confirmed_at.slice(0, 16).replace('T', ' · ')
                  : base.approval?.confirmedAt || '',
              },
            };
          }
          return next;
        });
      }
    }

    if (isPm) {
      const pmRes = await rmApiFetch('/api/pm/orders').catch(() => null);
      if (Array.isArray(pmRes?.orders)) {
        const mapPmOrderLocal = (o) => {
          const firstItem = (o.product_order_items || [])[0];
          const delivery = Array.isArray(o.deliveries) ? o.deliveries[0] : o.deliveries;
          return {
            id: o.order_number || o.id, dbId: o.id, orderId: o.order_number,
            customerName: o.customer_name, email: o.email, phone: o.phone,
            city: o.shipping_address?.city || '', address: o.shipping_address?.line1 || '',
            title: firstItem?.product_name || 'Product Order',
            category: firstItem?.category_name || 'Products', specs: firstItem?.specs || '',
            amount: Number(o.total_amount || 0),
            orderDate: o.placed_at ? new Date(o.placed_at).toLocaleDateString('en-IN') : '',
            estimatedDelivery: delivery?.estimated_delivery || o.estimated_delivery || '',
            courier: delivery?.courier || '', trackingId: delivery?.tracking_id || '',
            currentStageIndex: Number(o.current_stage_index || 0), status: o.fulfilment_status,
          };
        };
        setPmOrders(pmRes.orders.map(mapPmOrderLocal));
      }
    }
  }, []);

  const refreshAllOperations = useCallback(() => {
    hydrateFromDb(authUser?.role);
  }, [authUser?.role, hydrateFromDb]);

  useRealtimeSubscription({
    supabase,
    channelKey: 'operations-rm-live',
    scope: 'rm',
    enabled: Boolean(authUser && authUser.role !== 'PM'),
    subscriptions: [
      { table: REALTIME_TABLES.EVENT_ENQUIRIES },
      { table: REALTIME_TABLES.RM_ASSIGNMENTS },
      { table: REALTIME_TABLES.QUOTATIONS },
      { table: REALTIME_TABLES.EVENT_BOOKINGS },
      { table: REALTIME_TABLES.BOOKING_PROGRESS },
      { table: REALTIME_TABLES.PAYMENT_TRANSACTIONS },
      { table: REALTIME_TABLES.NOTIFICATIONS },
    ],
    onInvalidate: refreshAllOperations,
  });

  useRealtimeSubscription({
    supabase,
    channelKey: 'operations-pm-live',
    scope: 'pm',
    enabled: Boolean(authUser && (authUser.role === 'PM' || authUser.role === 'Admin')),
    subscriptions: [
      { table: REALTIME_TABLES.PRODUCT_ORDERS },
      { table: REALTIME_TABLES.PRODUCT_ORDER_PROGRESS },
      { table: REALTIME_TABLES.NOTIFICATIONS },
    ],
    onInvalidate: refreshAllOperations,
  });

  // Sync profile with authenticated user whenever auth user changes
  useEffect(() => {
    if (!authUser) return;
    setProfile((prev) => ({
      ...prev,
      name: authUser.name || prev.name,
      email: authUser.email || prev.email,
      role: authUser.title || prev.role,
      employeeId: authUser.userId || prev.employeeId,
    }));
  }, [authUser?.id, authUser?.name, authUser?.email]);

  // Single initial hydration triggered when auth user is known
  useEffect(() => {
    if (!authUser?.role) return undefined;
    let active = true;
    hydrateFromDb(authUser.role).then(() => {
      if (!active) return;
    });
    return () => { active = false; };
  }, [authUser?.role, hydrateFromDb]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [toast, setToast] = useState(null);

  const syncSlice = (key, data) => {
    if (key === VERIFICATIONS_STORAGE_KEY) return;
    writeStoredJson(key, data);
    if (!hasMountedRef.current) return;
    if (remoteHydratedKeysRef.current.has(key)) {
      remoteHydratedKeysRef.current.delete(key);
      return;
    }
    queueRmSync(key, data);
  };

  useEffect(() => {
    const stop = ensureRmSyncStarted((changedSlice) => {
      const setters = {
        [ENQUIRIES_STORAGE_KEY]: setEnquiries,
        [CUSTOMERS_STORAGE_KEY]: setCustomers,
        [FOLLOWUPS_STORAGE_KEY]: setFollowUps,
        [VERIFICATIONS_STORAGE_KEY]: setVerifications,
        [BOOKING_PROGRESS_STORAGE_KEY]: setBookingProgressMap,
        [QUOTATIONS_STORAGE_KEY]: setQuotations,
        [BOOKINGS_STORAGE_KEY]: setBookings,
        [COMMUNICATIONS_STORAGE_KEY]: setCommunications,
        [TASKS_STORAGE_KEY]: setTasks,
        [NOTIFICATIONS_STORAGE_KEY]: setNotifications,
        [PM_ORDERS_STORAGE_KEY]: setPmOrders,
        [PM_NOTIFICATIONS_STORAGE_KEY]: setPmNotifications,
        [PM_SERVICES_STORAGE_KEY]: setPmServices,
        [PM_PRODUCTS_STORAGE_KEY]: setPmProducts,
      };
      for (const [k, val] of Object.entries(changedSlice)) {
        if (setters[k] && val !== undefined) {
          remoteHydratedKeysRef.current.add(k);
          setters[k](val);
        }
      }
    });
    hasMountedRef.current = true;
    return stop;
  }, []);

  useEffect(() => {
    writeStoredJson('memories9_rm_profile_v1', profile);
  }, [profile]);

  useEffect(() => {
    syncSlice(ENQUIRIES_STORAGE_KEY, enquiries);
  }, [enquiries]);

  useEffect(() => {
    syncSlice(CUSTOMERS_STORAGE_KEY, customers);
  }, [customers]);

  useEffect(() => {
    syncSlice(FOLLOWUPS_STORAGE_KEY, followUps);
  }, [followUps]);

  useEffect(() => {
    syncSlice(VERIFICATIONS_STORAGE_KEY, verifications);
  }, [verifications]);

  useEffect(() => {
    syncSlice(QUOTATIONS_STORAGE_KEY, quotations);
  }, [quotations]);

  useEffect(() => {
    syncSlice(BOOKINGS_STORAGE_KEY, bookings);
  }, [bookings]);

  useEffect(() => {
    syncSlice(COMMUNICATIONS_STORAGE_KEY, communications);
  }, [communications]);

  useEffect(() => {
    syncSlice(TASKS_STORAGE_KEY, tasks);
  }, [tasks]);

  useEffect(() => {
    syncSlice(NOTIFICATIONS_STORAGE_KEY, notifications);
  }, [notifications]);

  useEffect(() => {
    syncSlice(PM_ORDERS_STORAGE_KEY, pmOrders);
  }, [pmOrders]);

  useEffect(() => {
    syncSlice(PM_NOTIFICATIONS_STORAGE_KEY, pmNotifications);
  }, [pmNotifications]);

  useEffect(() => {
    syncSlice(PM_SERVICES_STORAGE_KEY, pmServices);
  }, [pmServices]);

  useEffect(() => {
    syncSlice(PM_PRODUCTS_STORAGE_KEY, pmProducts);
  }, [pmProducts]);

  const showToast = useCallback((message) => {
    const id = Date.now();
    setToast({ id, message });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  }, []);

  const addEnquiry = useCallback(
    (form) => {
      const nextNum = 413 + enquiries.length - INITIAL_ENQUIRIES.length;
      const newId = `ENQ-2026-0${nextNum}`;
      const todayIso = getLocalDateStr();
      const normPhone = normalizePhone(form.phone);
      const normEmail = (form.email || '').trim().toLowerCase();
      const existingCustomer = customers.find(
        (c) =>
          (normPhone && normalizePhone(c.phone) === normPhone) ||
          (normEmail && (c.email || '').toLowerCase() === normEmail) ||
          (c.name || '').toLowerCase() === form.customer.trim().toLowerCase()
      );
      const customerId = existingCustomer
        ? existingCustomer.id
        : `CUST-${106 + customers.length}`;

      const newEnquiry = {
        id: newId,
        customerId,
        customer: form.customer.trim(),
        city: form.city.trim() || existingCustomer?.city || 'Bengaluru',
        phone: form.phone.trim() || existingCustomer?.phone || '+91 98000 00000',
        email: form.email.trim() || existingCustomer?.email || 'client@example.com',
        category: form.category || 'Wedding Photography',
        eventDate: form.eventDateIso
          ? formatDateDisplay(form.eventDateIso)
          : form.eventDate || '25 Jan 2027',
        eventDateIso: form.eventDateIso || '2027-01-25',
        venue: form.venue.trim() || 'To be finalized',
        budget: form.budget.trim() || '₹1,50,000',
        assignedTo: form.assignedTo || profile.name,
        priority: form.priority || 'Medium',
        source: form.source || 'Website',
        receivedDate: todayIso,
        lastContactedDate: 'Not contacted yet',
        nextFollowUpDate: 'Pending',
        status: 'New',
        notes: form.notes.trim() || 'New enquiry created from CRM.',
      };
      setEnquiries((prev) => [newEnquiry, ...prev]);

      if (!existingCustomer) {
        setCustomers((prev) => [
          {
            id: customerId,
            name: newEnquiry.customer,
            city: newEnquiry.city,
            state: '',
            address: '',
            phone: newEnquiry.phone,
            email: newEnquiry.email,
            source: newEnquiry.source,
            assignedTo: newEnquiry.assignedTo,
            registrationDate: todayIso,
            totalEnquiries: 1,
            lifetimeValue: '₹0',
            stage: 'New Lead',
            notes: newEnquiry.notes,
          },
          ...prev,
        ]);
      }
      showToast(`Enquiry ${newId} created for ${newEnquiry.customer}`);
      return newEnquiry;
    },
    [customers, enquiries.length, profile.name, showToast]
  );

  const addCustomer = useCallback(
    (form) => {
      const normPhone = normalizePhone(form.phone);
      const normEmail = (form.email || '').trim().toLowerCase();
      const duplicate = customers.find(
        (c) =>
          (normPhone && normalizePhone(c.phone) === normPhone) ||
          (normEmail && (c.email || '').toLowerCase() === normEmail)
      );
      if (duplicate) {
        return {
          success: false,
          error: `A customer with this phone or email already exists (${duplicate.name} · ${duplicate.id}).`,
        };
      }

      const newCustomer = {
        id: `CUST-${106 + customers.length}`,
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        address: form.address.trim(),
        source: form.source || 'Website',
        assignedTo: form.assignedTo || profile.name,
        registrationDate: getLocalDateStr(),
        totalEnquiries: 0,
        lifetimeValue: '₹0',
        stage: 'New Lead',
        notes: form.notes.trim(),
      };
      setCustomers((prev) => [newCustomer, ...prev]);
      showToast(`Customer ${newCustomer.name} added to directory`);
      return { success: true, customer: newCustomer };
    },
    [customers, profile.name, showToast]
  );

  const updateCustomerNotes = useCallback(
    (customerId, notes) => {
      setCustomers((prev) =>
        prev.map((c) => (c.id === customerId ? { ...c, notes } : c))
      );
      showToast('Customer notes saved');
    },
    [showToast]
  );

  const updateEnquiry = useCallback(
    (id, updates) => {
      setEnquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      showToast(`Updated ${id}`);
    },
    [showToast]
  );

  const getVerificationForEnquiry = useCallback(
    (enquiryId) => {
      if (verifications[enquiryId]) return verifications[enquiryId];
      const enq = enquiries.find((e) => e.id === enquiryId);
      const quote = quotations.find((q) => q.enquiryId === enquiryId);
      const bkg = bookings.find((b) => b.enquiryId === enquiryId);
      return createDefaultVerification(enq, quote, bkg);
    },
    [verifications, enquiries, quotations, bookings]
  );

  const updateEnquiryStatus = useCallback(
    (id, status) => {
      const targetEnq = enquiries.find((item) => item.id === id) || null;

      setEnquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );

      // Persist to DB — use dbId (UUID) if available, fall back to display id
      const dbId = targetEnq?.dbId || id;
      rmApiFetch(`/api/rm/event-enquiries/${dbId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }).catch(() => {});

      if (status === 'Confirmed' || status === 'Approved') {
        const now = new Date();
        const todayStr = getLocalDateStr(now);
        const timestamp = `${formatDateDisplay(todayStr)} · ${now.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        })}`;

        setFollowUps((prev) => {
          const exists = prev.some(
            (f) => f.enquiryId === id && f.status !== 'Cancelled'
          );
          if (exists) return prev;
          return [
            {
              id: `FUP-${Date.now()}`,
              customerId: targetEnq?.customerId || '',
              enquiryId: id,
              customer: targetEnq?.customer || 'Customer',
              phone: targetEnq?.phone || '',
              email: targetEnq?.email || '',
              rmId: 'RM-01',
              rmName: targetEnq?.assignedTo || profile.name,
              channel: 'Phone Call',
              eventType: targetEnq?.category || 'Wedding Photography',
              scheduledDate: todayStr,
              scheduledTime: '11:00',
              dueTime: 'Today · 11:00 AM',
              priority: targetEnq?.priority || 'Medium',
              note: `Enquiry ${id} marked as ${status}. Proceed with advance payment verification and booking checklist.`,
              reminderNotification: true,
              status: 'Pending',
            },
            ...prev,
          ];
        });

        setCommunications((prev) => [
          {
            id: `COM-${Date.now()}`,
            customer: targetEnq?.customer || 'Customer',
            enquiryId: id,
            channel: 'Status Update',
            timestamp,
            summary: `Enquiry ${id} marked as ${status} and moved to Customer Management.`,
          },
          ...prev,
        ]);

        showToast(`${id} marked as ${status} and moved to Customer Management`);
        return { success: true };
      }

      showToast(`Updated ${id} status to "${status}"`);
      return { success: true };
    },
    [enquiries, profile.name, showToast]
  );

  const toggleManualChecklistItem = useCallback(
    (enquiryId, key, value, actorName, actorRole) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can update verification checklist items');
        return;
      }
      const todayStr = getLocalDateStr();
      setVerifications((prev) => {
        const base = prev[enquiryId] || getVerificationForEnquiry(enquiryId);
        if (base.approval?.status === 'Confirmed Booking') return prev;
        return {
          ...prev,
          [enquiryId]: {
            ...base,
            checklist: {
              ...base.checklist,
              [key]: Boolean(value),
            },
            approval: {
              ...base.approval,
              history: [
                {
                  id: `HIST-${Date.now()}`,
                  action: `${value ? 'Checked' : 'Unchecked'}: ${key}`,
                  actor: actorName || profile.name,
                  role: actorRole,
                  timestamp: todayStr,
                  note: 'Manual checklist verification updated',
                },
                ...(base.approval?.history || []),
              ],
            },
          },
        };
      });
    },
    [getVerificationForEnquiry, profile.name, showToast]
  );

  const uploadPaymentProof = useCallback(
    async (enquiryId, txn) => {
      const amountNum = Number(txn.amount);
      if (!amountNum || amountNum <= 0) {
        return { success: false, error: 'Enter a valid payment amount.' };
      }
      if (!txn.reference?.trim()) {
        return { success: false, error: 'Transaction ID / UPI reference number is required.' };
      }
      if (!txn.proofFile) {
        return { success: false, error: 'Please select a payment screenshot image (JPEG, PNG, or WEBP).' };
      }

      const matchedEnq = enquiries.find((e) => e.id === enquiryId);
      const enquiryDbId = matchedEnq?.dbId || enquiryId;
      const customerUuid = matchedEnq?.customerId;
      if (!customerUuid) {
        return { success: false, error: 'Customer UUID not found for this enquiry.' };
      }

      const paymentUuid =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}`;

      let uploadedAsset = null;
      try {
        uploadedAsset = await uploadPrivateMedia({
          supabase,
          apiFetch: rmApiFetch,
          file: txn.proofFile,
          purpose: 'payment_proof',
          entityId: paymentUuid,
          customerId: customerUuid,
          paymentId: paymentUuid,
        });
      } catch (uploadErr) {
        if (!isBackendUnavailable(uploadErr) || !supabase) {
          return { success: false, error: uploadErr?.message || 'Failed to upload screenshot to Storage.' };
        }
        const check = await validateUploadFile(txn.proofFile, 'payment_proof');
        if (!check.valid) return { success: false, error: check.error };
        const fileId = crypto.randomUUID();
        const storagePath = `${customerUuid}/${paymentUuid}/${fileId}-${sanitizeFileName(txn.proofFile.name)}`;
        const { error: stErr } = await supabase.storage
          .from(STORAGE_BUCKETS.PAYMENT_PROOFS)
          .upload(storagePath, txn.proofFile, { contentType: check.mimeType, upsert: false });
        if (stErr) {
          return { success: false, error: stErr.message || 'Direct Storage upload failed.' };
        }
        const { data: sessionData } = await supabase.auth.getSession();
        const { data: assetRow, error: assetErr } = await supabase
          .from('media_assets')
          .insert({
            owner_id: sessionData?.session?.user?.id,
            entity_type: 'payment_proof',
            entity_id: paymentUuid,
            bucket_name: STORAGE_BUCKETS.PAYMENT_PROOFS,
            storage_path: storagePath,
            file_name: check.safeFileName,
            mime_type: check.mimeType,
            byte_size: check.byteSize,
            is_private: true,
          })
          .select('*')
          .single();
        if (assetErr || !assetRow?.id) {
          return { success: false, error: assetErr?.message || 'Failed to record payment proof metadata.' };
        }
        uploadedAsset = assetRow;
      }

      if (!uploadedAsset?.id) {
        return { success: false, error: 'Payment proof upload did not return a media asset ID.' };
      }

      const now = new Date();
      const todayStr = getLocalDateStr(now);
      const timeStr = now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });

      let savedTxn = null;
      try {
        const res = await rmApiFetch(`/api/rm/event-enquiries/${enquiryDbId}/payments`, {
          method: 'POST',
          body: {
            paymentId: paymentUuid,
            proofMediaId: uploadedAsset.id,
            amount: amountNum,
            date: txn.date || todayStr,
            method: txn.method || 'UPI',
            paymentType: txn.paymentType || 'advance',
            reference: txn.reference.trim(),
            totalPackageAmount: Number(txn.totalPackageAmount) || 0,
            advanceRequired: Number(txn.advanceRequired) || 0,
            proofName: uploadedAsset.file_name || txn.proofFile.name,
          },
        });
        savedTxn = res?.transaction || null;
        if (!savedTxn?.id) {
          return { success: false, error: 'Failed to persist payment to database.' };
        }
      } catch (err) {
        if (!isBackendUnavailable(err) || !supabase) {
          return {
            success: false,
            error: err?.message || 'Unable to save payment transaction to database.',
          };
        }
        const { data: sessionData } = await supabase.auth.getSession();
        const currentUserId = sessionData?.session?.user?.id || null;
        const normalizedMethod = PAYMENT_METHOD_MAP[String(txn.method || 'UPI').trim().toLowerCase()] || 'UPI';
        const pType = ['advance', 'partial', 'final'].includes(String(txn.paymentType || '').toLowerCase())
          ? String(txn.paymentType).toLowerCase()
          : 'advance';
        const refClean = txn.reference.trim();
        const sbPayload = {
          transaction_ref: refClean,
          customer_id: customerUuid,
          enquiry_id: enquiryDbId,
          proof_media_id: uploadedAsset.id,
          payment_purpose: pType === 'final' ? 'booking_balance' : 'booking_advance',
          payment_type: pType,
          provider: 'pending_gateway',
          method: normalizedMethod,
          amount: Number(amountNum.toFixed(2)),
          currency: 'INR',
          status: 'Pending',
          verification_status: 'Pending',
          payment_date: txn.date || todayStr,
          recorded_by: currentUserId,
          metadata: {
            totalPackageAmount: Number(txn.totalPackageAmount) || Number(matchedEnq?.budgetAmount || 0),
            advanceRequired: Number(txn.advanceRequired) || 0,
            proofName: uploadedAsset.file_name || txn.proofFile.name,
          },
        };

        let existingSb = null;
        const { data: byId } = await supabase
          .from('payment_transactions')
          .select('id, enquiry_id, status, verification_status')
          .eq('id', paymentUuid)
          .maybeSingle();
        if (byId && byId.enquiry_id === enquiryDbId) {
          existingSb = byId;
        } else {
          const { data: byType } = await supabase
            .from('payment_transactions')
            .select('id, status, verification_status')
            .eq('enquiry_id', enquiryDbId)
            .eq('payment_type', pType)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          if (byType) existingSb = byType;
        }

        const safeId = byId && byId.enquiry_id !== enquiryDbId ? crypto.randomUUID() : paymentUuid;
        const { data: sbInserted, error: sbErr } = existingSb
          ? await supabase
              .from('payment_transactions')
              .update({
                ...sbPayload,
                status: existingSb.status === 'Captured' ? 'Captured' : 'Pending',
                verification_status:
                  existingSb.status === 'Captured' || existingSb.verification_status === 'Verified'
                    ? existingSb.verification_status
                    : 'Pending',
              })
              .eq('id', existingSb.id)
              .select('*')
              .single()
          : await supabase
              .from('payment_transactions')
              .insert({
                id: safeId,
                idempotency_key: `evt-${enquiryDbId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                ...sbPayload,
              })
              .select('*')
              .single();
        if (sbErr || !sbInserted?.id) {
          return {
            success: false,
            error: sbErr?.message || 'Unable to save payment transaction to database.',
          };
        }
        savedTxn = sbInserted;
      }

      let signedUrl = savedTxn.proofSignedUrl || '';
      if (!signedUrl) {
        try {
          signedUrl = (await fetchAuthorizedSignedUrl(rmApiFetch, uploadedAsset.id)) || '';
        } catch {
          if (supabase && uploadedAsset.bucket_name && uploadedAsset.storage_path) {
            const { data: s } = await supabase.storage
              .from(uploadedAsset.bucket_name)
              .createSignedUrl(uploadedAsset.storage_path, 120);
            signedUrl = s?.signedUrl || '';
          }
        }
      }

      const newTxn = {
        id: savedTxn.id,
        dbId: savedTxn.id,
        amount: Number(savedTxn.amount || amountNum),
        date: savedTxn.payment_date || txn.date || todayStr,
        method: savedTxn.method || txn.method || 'UPI',
        paymentType: savedTxn.payment_type || txn.paymentType || 'advance',
        reference: savedTxn.transaction_ref || txn.reference.trim(),
        proofMediaId: uploadedAsset.id,
        proofSignedUrl: signedUrl,
        proofName: uploadedAsset.file_name || txn.proofFile.name,
        proofDataUrl: signedUrl,
        uploadedAt: `${todayStr} · ${timeStr}`,
        verified: false,
        rejected: false,
        rejectionReason: '',
        verifiedBy: '',
        verifiedAt: '',
      };

      // IMPORTANT: Recording payment NEVER auto-ticks checklist items or verifies payment.
      setVerifications((prev) => {
        const base = prev[enquiryId] || getVerificationForEnquiry(enquiryId);
        const nextTotal =
          Number(txn.totalPackageAmount) > 0
            ? Number(txn.totalPackageAmount)
            : base.payment.totalPackageAmount;
        const nextAdvReq =
          Number(txn.advanceRequired) > 0
            ? Number(txn.advanceRequired)
            : base.payment.advanceRequired;
        return {
          ...prev,
          [enquiryId]: {
            ...base,
            payment: {
              ...base.payment,
              totalPackageAmount: nextTotal,
              advanceRequired: nextAdvReq,
              transactions: [newTxn, ...(base.payment.transactions || [])],
            },
            approval: {
              ...base.approval,
              status: 'Pending Verification',
              rejectionReason: '',
              history: [
                {
                  id: `HIST-${Date.now()}`,
                  action: 'Payment Recorded (Pending Verification)',
                  actor: profile.name || 'RM',
                  role: 'RM',
                  timestamp: `${todayStr} · ${timeStr}`,
                  note: `Amount ₹${amountNum.toLocaleString('en-IN')} · Ref: ${newTxn.reference}`,
                },
                ...(base.approval?.history || []),
              ],
            },
          },
        };
      });
      showToast('Payment saved to database — awaiting manual verification');
      return { success: true, transaction: newTxn };
    },
    [enquiries, getVerificationForEnquiry, profile.name, showToast]
  );

  const updatePaymentScreenshot = useCallback(
    async (enquiryId, txnId, proofFile) => {
      if (!txnId || !proofFile) return { success: false, error: 'Screenshot file is required.' };
      const matchedEnq = enquiries.find((e) => e.id === enquiryId);
      const customerUuid = matchedEnq?.customerId;
      if (!customerUuid) return { success: false, error: 'Customer UUID not found.' };

      let uploadedAsset = null;
      try {
        uploadedAsset = await uploadPrivateMedia({
          supabase,
          apiFetch: rmApiFetch,
          file: proofFile,
          purpose: 'payment_proof',
          entityId: txnId,
          customerId: customerUuid,
          paymentId: txnId,
        });
      } catch (uploadErr) {
        return { success: false, error: uploadErr?.message || 'Unable to upload screenshot to Storage.' };
      }

      let signedUrl = '';
      try {
        const res = await rmApiFetch(`/api/rm/payment-transactions/${txnId}/proof`, {
          method: 'PATCH',
          body: { proofMediaId: uploadedAsset.id, proofName: uploadedAsset.file_name },
        });
        signedUrl = res?.transaction?.proofSignedUrl || '';
      } catch (err) {
        if (!isBackendUnavailable(err) || !supabase) {
          showToast(err?.message || 'Unable to save screenshot to database.');
          return { success: false, error: err?.message };
        }
        const { data: existing } = await supabase
          .from('payment_transactions')
          .select('metadata')
          .eq('id', txnId)
          .maybeSingle();
        const nextMeta = { ...(existing?.metadata || {}), proofName: uploadedAsset.file_name };
        delete nextMeta.proofDataUrl;
        const { error: sbErr } = await supabase
          .from('payment_transactions')
          .update({ proof_media_id: uploadedAsset.id, metadata: nextMeta })
          .eq('id', txnId);
        if (sbErr) {
          showToast(sbErr.message || 'Unable to save screenshot to database.');
          return { success: false, error: sbErr.message };
        }
      }

      if (!signedUrl && uploadedAsset.id) {
        try {
          signedUrl = (await fetchAuthorizedSignedUrl(rmApiFetch, uploadedAsset.id)) || '';
        } catch {
          /* ignore */
        }
      }

      setVerifications((prev) => {
        const base = prev[enquiryId] || getVerificationForEnquiry(enquiryId);
        return {
          ...prev,
          [enquiryId]: {
            ...base,
            payment: {
              ...base.payment,
              transactions: (base.payment.transactions || []).map((t) =>
                t.id === txnId
                  ? {
                      ...t,
                      proofMediaId: uploadedAsset.id,
                      proofName: uploadedAsset.file_name,
                      proofSignedUrl: signedUrl,
                      proofDataUrl: signedUrl,
                    }
                  : t
              ),
            },
          },
        };
      });
      showToast('Payment screenshot saved to private Storage');
      return { success: true };
    },
    [enquiries, getVerificationForEnquiry, showToast]
  );

  const verifyPaymentTransaction = useCallback(
    async (enquiryId, txnId, actorName, actorRole, actorId) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can verify payment records');
        return { success: false };
      }

      try {
        await rmApiFetch(`/api/rm/payment-transactions/${txnId}/verify`, {
          method: 'PATCH',
          body: { action: 'verify' },
        });
      } catch (err) {
        if (!isBackendUnavailable(err) || !supabase) {
          showToast(err?.message || 'Failed to verify payment in database');
          return { success: false, error: err?.message };
        }
        const { data: sessionData } = await supabase.auth.getSession();
        const currentUserId = sessionData?.session?.user?.id || null;
        const { error: sbErr } = await supabase
          .from('payment_transactions')
          .update({
            status: 'Captured',
            verification_status: 'Verified',
            provider: 'manual_verified',
            verified_by: currentUserId,
            verified_at: new Date().toISOString(),
          })
          .eq('id', txnId);
        if (sbErr) {
          showToast(sbErr.message || 'Failed to verify payment in database');
          return { success: false, error: sbErr.message };
        }
      }

      const now = new Date();
      const todayStr = getLocalDateStr(now);
      const timestamp = `${todayStr} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      setVerifications((prev) => {
        const base = prev[enquiryId] || getVerificationForEnquiry(enquiryId);
        const nextTxns = (base.payment.transactions || []).map((t) =>
          t.id === txnId
            ? {
                ...t,
                verified: true,
                rejected: false,
                rejectionReason: '',
                verifiedBy: actorName || profile.name,
                verifiedById: actorId || profile.employeeId || '',
                verifiedAt: timestamp,
              }
            : t
        );
        return {
          ...prev,
          [enquiryId]: {
            ...base,
            payment: {
              ...base.payment,
              transactions: nextTxns,
            },
            approval: {
              ...base.approval,
              status:
                base.approval?.status === 'Confirmed Booking'
                  ? 'Confirmed Booking'
                  : 'Payment Verified',
              rejectionReason: '',
              history: [
                {
                  id: `HIST-${Date.now()}`,
                  action: 'Payment Manually Verified',
                  actor: actorName || profile.name,
                  role: actorRole,
                  timestamp: todayStr,
                  note: `Verified transaction ${txnId}`,
                },
                ...(base.approval?.history || []),
              ],
            },
          },
        };
      });
      showToast('Payment verified in database! Complete the manual checklist to confirm booking.');
      return { success: true };
    },
    [getVerificationForEnquiry, profile.employeeId, profile.name, showToast]
  );

  const rejectPaymentTransaction = useCallback(
    async (enquiryId, txnId, reason, actorName, actorRole) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can reject payment records');
        return { success: false };
      }
      if (!reason?.trim()) {
        return { success: false, error: 'Please enter a reason for rejecting this payment.' };
      }

      try {
        await rmApiFetch(`/api/rm/payment-transactions/${txnId}/verify`, {
          method: 'PATCH',
          body: { action: 'reject', rejectionReason: reason.trim() },
        });
      } catch (err) {
        if (!isBackendUnavailable(err) || !supabase) {
          return { success: false, error: err?.message || 'Failed to reject payment in database.' };
        }
        const { data: sessionData } = await supabase.auth.getSession();
        const currentUserId = sessionData?.session?.user?.id || null;
        const { data: existing } = await supabase
          .from('payment_transactions')
          .select('metadata')
          .eq('id', txnId)
          .maybeSingle();
        const { error: sbErr } = await supabase
          .from('payment_transactions')
          .update({
            status: 'Failed',
            verification_status: 'Rejected',
            verified_by: currentUserId,
            verified_at: new Date().toISOString(),
            metadata: {
              ...(existing?.metadata || {}),
              rejectionReason: reason.trim(),
            },
          })
          .eq('id', txnId);
        if (sbErr) {
          return { success: false, error: sbErr.message || 'Failed to reject payment in database.' };
        }
      }

      const todayStr = getLocalDateStr();
      setVerifications((prev) => {
        const base = prev[enquiryId] || getVerificationForEnquiry(enquiryId);
        const nextTxns = (base.payment.transactions || []).map((t) =>
          t.id === txnId
            ? {
                ...t,
                verified: false,
                rejected: true,
                rejectionReason: reason.trim(),
              }
            : t
        );
        return {
          ...prev,
          [enquiryId]: {
            ...base,
            payment: {
              ...base.payment,
              transactions: nextTxns,
            },
            approval: {
              ...base.approval,
              status: 'Rejected / On Hold',
              rejectionReason: reason.trim(),
              history: [
                {
                  id: `HIST-${Date.now()}`,
                  action: 'Payment Rejected / Re-upload Requested',
                  actor: actorName || profile.name,
                  role: actorRole,
                  timestamp: todayStr,
                  note: reason.trim(),
                },
                ...(base.approval?.history || []),
              ],
            },
          },
        };
      });
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === enquiryId ? { ...e, status: 'Follow-up Required' } : e
        )
      );
      showToast('Payment rejected — re-upload requested');
      return { success: true };
    },
    [getVerificationForEnquiry, profile.name, showToast]
  );

  const confirmCustomerBooking = useCallback(
    (enquiryId, actorName, actorRole) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can confirm bookings');
        return { success: false, error: 'Unauthorized role.' };
      }
      const current = getVerificationForEnquiry(enquiryId);
      const progress = computeVerificationProgress(current);

      if (!progress.paymentSummary.isPaymentVerified) {
        const msg = 'Cannot confirm booking: Payment must be manually verified first.';
        showToast(msg);
        return { success: false, error: msg };
      }
      if (!progress.isChecklistComplete) {
        const msg = `Cannot confirm booking: Complete all ${progress.totalItems} manual checklist items (${progress.completedItems}/${progress.totalItems} completed).`;
        showToast(msg);
        return { success: false, error: msg };
      }

      const now = new Date();
      const todayStr = getLocalDateStr(now);
      const timestamp = `${todayStr} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      setVerifications((prev) => ({
        ...prev,
        [enquiryId]: {
          ...current,
          approval: {
            ...current.approval,
            status: 'Confirmed Booking',
            confirmedBy: actorName || profile.name,
            confirmedAt: timestamp,
            rejectionReason: '',
            history: [
              {
                id: `HIST-${Date.now()}`,
                action: 'Confirmed Booking',
                actor: actorName || profile.name,
                role: actorRole,
                timestamp,
                note: 'All mandatory checklist items and payment verified.',
              },
              ...(current.approval?.history || []),
            ],
          },
        },
      }));

      const matchedEnq = enquiries.find((item) => item.id === enquiryId) || null;
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === enquiryId ? { ...item, status: 'Confirmed' } : item
        )
      );

      if (matchedEnq) {
        const approvedQuote =
          quotations.find((q) => q.enquiryId === enquiryId && q.status === 'Approved') ||
          quotations.find((q) => q.enquiryId === enquiryId) ||
          null;
        const tempBookingId = `BKG-2026-${207 + bookings.length}`;
        setBookings((prev) => {
          if (prev.some((b) => b.enquiryId === enquiryId)) return prev;
          return [
            {
              id: tempBookingId,
              customerId: matchedEnq.customerId || '',
              enquiryId: matchedEnq.id,
              enquiryDbId: matchedEnq.dbId || '',
              quotationId: approvedQuote?.id || matchedEnq.approvedQuotationId || '',
              packageName:
                approvedQuote?.packageName || `${matchedEnq.category} Signature Package`,
              assignedRm: matchedEnq.assignedTo || actorName || profile.name,
              title: `${matchedEnq.customer} — ${matchedEnq.category}`,
              customer: matchedEnq.customer,
              date: matchedEnq.eventDate,
              time: '10:00 AM – 06:00 PM',
              venue: matchedEnq.venue,
              totalPackageAmount: progress.paymentSummary.total,
              advanceAmount: progress.paymentSummary.verifiedAmount,
              bookingAmount: `₹${progress.paymentSummary.total.toLocaleString('en-IN')}`,
              advancePaid: `₹${progress.paymentSummary.verifiedAmount.toLocaleString('en-IN')}`,
              paymentStatus: 'Payment Verified',
              status: 'Confirmed',
              confirmedAt: timestamp,
              confirmedBy: actorName || profile.name,
            },
            ...prev,
          ];
        });

        const enquiryDbId = matchedEnq.dbId || matchedEnq.id;
        const quoteDbId =
          approvedQuote?.dbId ||
          (approvedQuote?.id && !String(approvedQuote.id).startsWith('QTN-')
            ? approvedQuote.id
            : null);

        rmApiFetch(`/api/rm/event-enquiries/${enquiryDbId}/confirm-booking`, {
          method: 'POST',
          body: {
            quotationId: quoteDbId,
            advanceAmount: Number(progress.paymentSummary.verifiedAmount || 0),
            totalPackageAmount: Number(progress.paymentSummary.total || 0),
            title: `${matchedEnq.customer} — ${matchedEnq.category}`,
            verificationChecklist: current.checklist || {},
          },
        })
          .then((res) => {
            const saved = res?.booking;
            if (!saved?.id) return;
            setBookings((prev) =>
              prev.map((b) =>
                b.id === tempBookingId || b.enquiryId === enquiryId
                  ? {
                      ...b,
                      id: saved.booking_number || b.id,
                      dbId: saved.id,
                      totalPackageAmount: Number(saved.total_package_amount ?? b.totalPackageAmount ?? 0),
                      advanceAmount: Number(saved.advance_amount ?? b.advanceAmount ?? 0),
                    }
                  : b
              )
            );
          })
          .catch(async (err) => {
            if (!isBackendUnavailable(err) || !supabase) {
              console.error('[rm] Failed to persist confirmed booking:', err?.message || err);
              return;
            }
            const { data: sessionData } = await supabase.auth.getSession();
            const currentUserId = sessionData?.session?.user?.id || null;
            const totalPkg = Number(progress.paymentSummary.total || 0);
            const advAmt = Number(progress.paymentSummary.verifiedAmount || 0);
            const balDue = Math.max(Number((totalPkg - advAmt).toFixed(2)), 0);
            const bkNum = `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
            const { data: existingBk } = await supabase
              .from('event_bookings')
              .select('id, booking_number')
              .eq('enquiry_id', enquiryDbId)
              .maybeSingle();
            let savedBk = existingBk;
            if (!savedBk) {
              const { data: insBk, error: insErr } = await supabase
                .from('event_bookings')
                .insert({
                  booking_number: bkNum,
                  enquiry_id: enquiryDbId,
                  quotation_id: quoteDbId,
                  customer_id: matchedEnq.customerId,
                  assigned_rm_id: currentUserId,
                  title: `${matchedEnq.customer} — ${matchedEnq.category}`,
                  event_type: matchedEnq.category || 'Event Photography',
                  event_date: matchedEnq.eventDateIso || null,
                  venue_name: matchedEnq.venue || null,
                  total_package_amount: totalPkg,
                  advance_amount: advAmt,
                  balance_due: balDue,
                  verification_checklist: current.checklist || {},
                  verification_status: 'Confirmed Booking',
                  status: 'Confirmed',
                  confirmed_at: new Date().toISOString(),
                })
                .select('*')
                .single();
              if (insErr) {
                console.error('[rm] Supabase confirm-booking fallback failed:', insErr.message);
                return;
              }
              savedBk = insBk;
              const nowIso = new Date().toISOString();
              const progressRows = BOOKING_TRACK_STAGES.map((st, idx) => {
                const done = idx === 0 || (idx === 1 && advAmt > 0);
                return {
                  booking_id: savedBk.id,
                  stage_key: st.key,
                  stage_label: st.title,
                  stage_order: idx + 1,
                  completed: done,
                  completed_at: done ? nowIso : null,
                  verified_by: done ? currentUserId : null,
                };
              });
              await supabase.from('booking_progress').insert(progressRows);
              await supabase
                .from('payment_transactions')
                .update({ booking_id: savedBk.id })
                .eq('enquiry_id', enquiryDbId)
                .is('booking_id', null);
              await supabase
                .from('event_enquiries')
                .update({ status: 'Confirmed' })
                .eq('id', enquiryDbId);
            }
            if (savedBk?.id) {
              setBookings((prev) =>
                prev.map((b) =>
                  b.id === tempBookingId || b.enquiryId === enquiryId
                    ? { ...b, id: savedBk.booking_number || b.id, dbId: savedBk.id }
                    : b
                )
              );
            }
          });
      }

      showToast(`Booking confirmed for ${enquiryId}!`);
      return { success: true };
    },
    [bookings.length, enquiries, getVerificationForEnquiry, profile.name, quotations, showToast]
  );

  const resolveCustomerPhone = useCallback(
    (enquiryId, customerName, explicitPhone = '') => {
      if (String(explicitPhone || '').trim()) return String(explicitPhone).trim();
      const matchedEnq = enquiries.find((e) => e.id === enquiryId);
      if (matchedEnq?.phone) return matchedEnq.phone;
      const normalizedTarget = String(customerName || '').trim().toLowerCase();
      const matchedCust = customers.find(
        (c) =>
          (matchedEnq?.customerId && c.id === matchedEnq.customerId) ||
          (normalizedTarget && String(c.name || '').trim().toLowerCase() === normalizedTarget)
      );
      return matchedCust?.phone || '';
    },
    [customers, enquiries]
  );

  const createManualQuotation = useCallback(
    ({
      enquiryId,
      customer,
      phone,
      packageName,
      packageDescription,
      servicesIncluded,
      amount,
      discount = 0,
      taxPercent = 18,
      advancePercent = 30,
      termsAndConditions = '',
      status = 'Sent',
      sendWhatsApp = true,
    }) => {
      const nextQuoteId = `QTN-2026-0${90 + quotations.length}`;
      const now = new Date();
      const todayLabel = formatDateDisplay(getLocalDateStr(now));
      const timestamp = `${todayLabel} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      const numericAmt = Number(String(amount || '0').replace(/[^0-9]/g, '')) || 0;
      const formattedAmt = `₹${numericAmt.toLocaleString('en-IN')}`;
      const servicesArr = Array.isArray(servicesIncluded)
        ? servicesIncluded
        : String(servicesIncluded || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

      const matchedEnq = enquiries.find((e) => e.id === enquiryId) || null;
      const existingQuote = quotations.find(
        (q) =>
          (enquiryId && q.enquiryId === enquiryId) ||
          (!enquiryId &&
            customer &&
            String(q.customer || '').trim().toLowerCase() ===
              String(customer || '').trim().toLowerCase())
      );
      if (existingQuote) {
        showToast(
          `Quotation ${existingQuote.id} already exists for this customer. Delete it first to create a new one.`
        );
        return existingQuote;
      }
      const resolvedPhone = resolveCustomerPhone(enquiryId, customer, phone);

      const newQuotation = {
        id: nextQuoteId,
        enquiryId: enquiryId || '',
        customer: customer || 'Customer',
        phone: resolvedPhone,
        email: matchedEnq?.email || '',
        packageName: (packageName || '').trim() || 'Custom Photography Package',
        packageDescription:
          (packageDescription || '').trim() ||
          'Tailored photography & cinematography coverage.',
        servicesIncluded:
          servicesArr.length > 0
            ? servicesArr
            : ['Full Event Coverage', 'Edited Digital Gallery'],
        amount: formattedAmt,
        discount: Number(discount) || 0,
        taxPercent: Number(taxPercent) || 0,
        advancePercent: Number(advancePercent) || 30,
        termsAndConditions:
          (termsAndConditions || '').trim() ||
          '30% advance payment locks the event date. Remaining balance is due prior to final delivery.',
        sentDate: status === 'Sent' ? todayLabel : 'Draft',
        sentAt: status === 'Sent' ? timestamp : '',
        createdDate: todayLabel,
        createdDateIso: getLocalDateStr(now),
        createdBy: profile.name,
        sentBy: status === 'Sent' ? profile.name : '',
        sentToDashboard: status === 'Sent',
        sentChannels:
          status === 'Sent'
            ? ['User Dashboard', ...(sendWhatsApp && resolvedPhone ? ['WhatsApp'] : [])]
            : [],
        status,
      };
      newQuotation.finalPayable = computeQuotationFinalPayable(newQuotation);

      setQuotations((prev) => [newQuotation, ...prev]);

      if (status === 'Sent') {
        if (enquiryId) {
          setEnquiries((prev) =>
            prev.map((item) =>
              item.id === enquiryId
                ? {
                    ...item,
                    status: 'Quotation Sent',
                    lastContactedDate: todayLabel,
                    latestQuotationId: nextQuoteId,
                  }
                : item
            )
          );
        }

        const waResult =
          sendWhatsApp && resolvedPhone
            ? openQuotationWhatsApp(newQuotation, matchedEnq, resolvedPhone)
            : { ok: false };

        const commEntries = [
          {
            id: `COM-${Date.now()}`,
            customer: newQuotation.customer,
            enquiryId: enquiryId || '',
            channel: 'User Dashboard',
            timestamp: todayLabel,
            summary: `Sent quotation ${nextQuoteId} (${newQuotation.packageName} · ₹${newQuotation.finalPayable.toLocaleString('en-IN')}) to User Dashboard.`,
          },
        ];
        if (waResult.ok) {
          commEntries.unshift({
            id: `COM-${Date.now() + 1}`,
            customer: newQuotation.customer,
            enquiryId: enquiryId || '',
            channel: 'WhatsApp',
            timestamp: todayLabel,
            summary: `Sent quotation ${nextQuoteId} via WhatsApp to registered number ${resolvedPhone}.`,
          });
        }
        setCommunications((prev) => [...commEntries, ...prev]);

        showToast(
          waResult.ok
            ? `Quotation ${nextQuoteId} sent to User Dashboard & WhatsApp (${resolvedPhone})`
            : `Quotation ${nextQuoteId} sent to ${newQuotation.customer}'s User Dashboard`
        );
      } else {
        showToast(`Draft quotation ${nextQuoteId} saved for ${newQuotation.customer}`);
      }
      return newQuotation;
    },
    [enquiries, profile.name, quotations.length, resolveCustomerPhone, showToast]
  );

  const createQuotationFromEnquiry = useCallback(
    (enquiry, payloadOrPackageName, legacyAmount) => {
      const details =
        typeof payloadOrPackageName === 'object' && payloadOrPackageName !== null
          ? payloadOrPackageName
          : { packageName: payloadOrPackageName, amount: legacyAmount };

      const existingQuote = quotations.find(
        (q) =>
          q.enquiryId === enquiry.id ||
          (enquiry.customer &&
            String(q.customer || '').trim().toLowerCase() ===
              String(enquiry.customer || '').trim().toLowerCase() &&
            !q.enquiryId)
      );
      if (existingQuote) {
        showToast(
          `Quotation ${existingQuote.id} already exists for ${enquiry.customer}. Delete it first to send a new one.`
        );
        return existingQuote;
      }

      const nextQuoteId = `QTN-2026-0${90 + quotations.length}`;
      const now = new Date();
      const todayLabel = formatDateDisplay(getLocalDateStr(now));
      const timestamp = `${todayLabel} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      const rawAmt = String(details.amount || enquiry.budget || '0').replace(/[^0-9]/g, '');
      const numericAmt = Number(rawAmt) || 0;
      const formattedAmt =
        numericAmt > 0
          ? `₹${numericAmt.toLocaleString('en-IN')}`
          : String(details.amount || enquiry.budget || '₹0');
      const servicesArr = Array.isArray(details.servicesIncluded)
        ? details.servicesIncluded
        : String(details.servicesIncluded || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

      const sendWhatsApp = details.sendWhatsApp !== false;
      const resolvedPhone = resolveCustomerPhone(enquiry.id, enquiry.customer, details.phone);

      const newQuotation = {
        id: nextQuoteId,
        enquiryId: enquiry.id,
        customer: enquiry.customer,
        phone: resolvedPhone,
        email: enquiry.email || '',
        packageName: (details.packageName || '').trim() || `${enquiry.category} Signature Package`,
        packageDescription: (details.packageDescription || '').trim(),
        servicesIncluded:
          servicesArr.length > 0
            ? servicesArr
            : ['Full Event Coverage', 'Edited Digital Gallery'],
        amount: formattedAmt,
        additionalCharges: Number(details.additionalCharges) || 0,
        discount: Number(details.discount) || 0,
        taxPercent: Number(details.taxPercent) || 0,
        advancePercent: Number(details.advancePercent) || 30,
        termsAndConditions:
          (details.termsAndConditions || '').trim() ||
          'Advance payment locks the event date. Balance is due prior to final delivery.',
        sentDate: todayLabel,
        sentAt: timestamp,
        createdDateIso: getLocalDateStr(now),
        sentBy: profile.name,
        sentToDashboard: true,
        sentChannels: ['User Dashboard', ...(sendWhatsApp && resolvedPhone ? ['WhatsApp'] : [])],
        status: 'Sent',
      };
      newQuotation.finalPayable = computeQuotationFinalPayable(newQuotation);

      setQuotations((prev) => [newQuotation, ...prev]);
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === enquiry.id
            ? {
                ...item,
                status: 'Quotation Sent',
                lastContactedDate: todayLabel,
                latestQuotationId: nextQuoteId,
              }
            : item
        )
      );

      // Persist quotation to Supabase so Customer Dashboard receives it in real time
      const enquiryDbId = enquiry.dbId || enquiry.id;
      const lineItems = (
        newQuotation.servicesIncluded.length > 0
          ? newQuotation.servicesIncluded.map((srv, idx) => ({
              itemName: srv,
              description: idx === 0 ? newQuotation.packageDescription || newQuotation.packageName : null,
              quantity: 1,
              unitPrice: idx === 0 ? numericAmt + (Number(details.additionalCharges) || 0) : 0,
            }))
          : [
              {
                itemName: newQuotation.packageName,
                description: newQuotation.packageDescription || null,
                quantity: 1,
                unitPrice: numericAmt + (Number(details.additionalCharges) || 0),
              },
            ]
      );

      rmApiFetch(`/api/rm/event-enquiries/${enquiryDbId}/quotations`, {
        method: 'POST',
        body: {
          title: newQuotation.packageName,
          category: enquiry.category || null,
          items: lineItems,
          discountAmount: Number(details.discount) || 0,
          taxRate: (Number(details.taxPercent) || 0) / 100,
          notes: newQuotation.packageDescription || null,
          terms: newQuotation.termsAndConditions || null,
          status: 'Sent',
        },
      })
        .then((res) => {
          const saved = res?.quotation;
          if (!saved?.id) return;
          setQuotations((prev) =>
            prev.map((q) =>
              q.id === nextQuoteId
                ? {
                    ...q,
                    id: saved.id,
                    dbId: saved.id,
                    quotationNumber: saved.quotation_number,
                    enquiryDbId: saved.enquiry_id,
                    finalPayable: Number(saved.total_amount ?? q.finalPayable),
                  }
                : q
            )
          );
          setEnquiries((prev) =>
            prev.map((item) =>
              item.id === enquiry.id
                ? { ...item, latestQuotationId: saved.quotation_number || saved.id }
                : item
            )
          );
        })
        .catch((err) => {
          console.error('[rm] Failed to persist quotation:', err?.message || err);
          showToast(err?.message || 'Quotation saved locally, but failed to sync to database.');
        });

      const waResult =
        sendWhatsApp && resolvedPhone
          ? openQuotationWhatsApp(newQuotation, enquiry, resolvedPhone)
          : { ok: false };

      const commEntries = [
        {
          id: `COM-${Date.now()}`,
          customer: enquiry.customer,
          enquiryId: enquiry.id,
          channel: 'User Dashboard',
          timestamp: todayLabel,
          summary: `Sent quotation ${nextQuoteId} (${newQuotation.packageName} · ₹${newQuotation.finalPayable.toLocaleString('en-IN')}) to User Dashboard.`,
        },
      ];
      if (waResult.ok) {
        commEntries.unshift({
          id: `COM-${Date.now() + 1}`,
          customer: enquiry.customer,
          enquiryId: enquiry.id,
          channel: 'WhatsApp',
          timestamp: todayLabel,
          summary: `Sent quotation ${nextQuoteId} via WhatsApp to registered number ${resolvedPhone}.`,
        });
      }
      setCommunications((prev) => [...commEntries, ...prev]);

      showToast(
        waResult.ok
          ? `Quotation ${nextQuoteId} sent to User Dashboard & WhatsApp (${resolvedPhone})`
          : `Quotation ${nextQuoteId} sent to ${enquiry.customer}'s User Dashboard`
      );
      return newQuotation;
    },
    [profile.name, quotations.length, resolveCustomerPhone, showToast]
  );

  const sendQuotationToUser = useCallback(
    (quotationId, { sendWhatsApp = true, phoneOverride = '' } = {}) => {
      const targetQuote = quotations.find((q) => q.id === quotationId);
      if (!targetQuote) return null;

      const matchedEnq = enquiries.find((e) => e.id === targetQuote.enquiryId) || null;
      const resolvedPhone = resolveCustomerPhone(
        targetQuote.enquiryId,
        targetQuote.customer,
        phoneOverride || targetQuote.phone
      );

      const now = new Date();
      const todayLabel = formatDateDisplay(getLocalDateStr(now));
      const timestamp = `${todayLabel} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;

      const updatedQuote = {
        ...targetQuote,
        phone: resolvedPhone,
        email: targetQuote.email || matchedEnq?.email || '',
        sentDate: todayLabel,
        sentAt: timestamp,
        sentBy: profile.name,
        sentToDashboard: true,
        sentChannels: ['User Dashboard', ...(sendWhatsApp && resolvedPhone ? ['WhatsApp'] : [])],
        status: targetQuote.status === 'Draft' ? 'Sent' : targetQuote.status,
        finalPayable: computeQuotationFinalPayable(targetQuote),
      };

      setQuotations((prev) =>
        prev.map((q) => (q.id === quotationId ? updatedQuote : q))
      );

      if (targetQuote.dbId || (targetQuote.id && !String(targetQuote.id).startsWith('QTN-'))) {
        rmApiFetch(`/api/rm/quotations/${targetQuote.dbId || targetQuote.id}`, {
          method: 'PATCH',
          body: { status: 'Sent' },
        }).catch((err) => {
          console.error('[rm] Failed to update quotation status to Sent:', err?.message || err);
        });
      } else if (matchedEnq?.dbId || targetQuote.enquiryDbId) {
        const enquiryDbId = matchedEnq?.dbId || targetQuote.enquiryDbId;
        const baseNumeric = Number(String(targetQuote.amount || '0').replace(/[^0-9]/g, '')) || 0;
        const extraNumeric = Number(targetQuote.additionalCharges) || 0;
        const services = Array.isArray(targetQuote.servicesIncluded) && targetQuote.servicesIncluded.length > 0
          ? targetQuote.servicesIncluded
          : [targetQuote.packageName || 'Event Photography Package'];
        const lineItems = services.map((srv, idx) => ({
          itemName: srv,
          description: idx === 0 ? targetQuote.packageDescription || targetQuote.packageName || null : null,
          quantity: 1,
          unitPrice: idx === 0 ? baseNumeric + extraNumeric : 0,
        }));
        rmApiFetch(`/api/rm/event-enquiries/${enquiryDbId}/quotations`, {
          method: 'POST',
          body: {
            title: targetQuote.packageName || 'Event Photography Package',
            category: matchedEnq?.category || null,
            items: lineItems,
            discountAmount: Number(targetQuote.discount) || 0,
            taxRate: (Number(targetQuote.taxPercent) || 0) / 100,
            notes: targetQuote.packageDescription || null,
            terms: targetQuote.termsAndConditions || null,
            status: 'Sent',
          },
        })
          .then((res) => {
            const saved = res?.quotation;
            if (!saved?.id) return;
            setQuotations((prev) =>
              prev.map((q) =>
                q.id === quotationId
                  ? {
                      ...q,
                      id: saved.id,
                      dbId: saved.id,
                      quotationNumber: saved.quotation_number,
                      enquiryDbId: saved.enquiry_id,
                    }
                  : q
              )
            );
          })
          .catch((err) => {
            console.error('[rm] Failed to persist quotation:', err?.message || err);
          });
      }

      if (targetQuote.enquiryId) {
        setEnquiries((prev) =>
          prev.map((item) =>
            item.id === targetQuote.enquiryId
              ? {
                  ...item,
                  status: item.status === 'Confirmed' ? item.status : 'Quotation Sent',
                  lastContactedDate: todayLabel,
                  latestQuotationId: quotationId,
                }
              : item
          )
        );
      }

      const waResult =
        sendWhatsApp && resolvedPhone
          ? openQuotationWhatsApp(updatedQuote, matchedEnq, resolvedPhone)
          : { ok: false };

      const commEntries = [
        {
          id: `COM-${Date.now()}`,
          customer: updatedQuote.customer,
          enquiryId: updatedQuote.enquiryId || '',
          channel: 'User Dashboard',
          timestamp: todayLabel,
          summary: `Sent quotation ${updatedQuote.id} (${updatedQuote.packageName} · ₹${updatedQuote.finalPayable.toLocaleString('en-IN')}) to User Dashboard.`,
        },
      ];
      if (waResult.ok) {
        commEntries.unshift({
          id: `COM-${Date.now() + 1}`,
          customer: updatedQuote.customer,
          enquiryId: updatedQuote.enquiryId || '',
          channel: 'WhatsApp',
          timestamp: todayLabel,
          summary: `Sent quotation ${updatedQuote.id} via WhatsApp to registered number ${resolvedPhone}.`,
        });
      }
      setCommunications((prev) => [...commEntries, ...prev]);

      showToast(
        waResult.ok
          ? `Quotation ${updatedQuote.id} sent to User Dashboard & WhatsApp (${resolvedPhone})`
          : `Quotation ${updatedQuote.id} sent to ${updatedQuote.customer}'s User Dashboard`
      );
      return updatedQuote;
    },
    [enquiries, profile.name, quotations, resolveCustomerPhone, showToast]
  );

  const deleteQuotation = useCallback(
    (quotationId) => {
      const targetQuote = quotations.find((q) => q.id === quotationId);
      if (!targetQuote) return false;
      setQuotations((prev) => prev.filter((q) => q.id !== quotationId));
      if (targetQuote.enquiryId) {
        setEnquiries((prev) =>
          prev.map((item) =>
            item.id === targetQuote.enquiryId
              ? {
                  ...item,
                  status: item.status === 'Quotation Sent' ? 'Contacted' : item.status,
                  latestQuotationId: '',
                }
              : item
          )
        );
      }
      const dbId = targetQuote.dbId || (targetQuote.id && !String(targetQuote.id).startsWith('QTN-') ? targetQuote.id : null);
      if (dbId) {
        rmApiFetch(`/api/rm/quotations/${dbId}`, { method: 'DELETE' }).catch((err) => {
          console.error('[rm] Failed to delete quotation from DB:', err?.message || err);
        });
      }
      showToast(`Quotation ${quotationId} deleted. You can now send a new quotation.`);
      return true;
    },
    [quotations, showToast]
  );

  const approveQuotation = useCallback(
    (quotationId, actorName, actorRole) => {
      if (actorRole && actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can approve quotations');
        return { success: false };
      }
      const targetQuote = quotations.find((q) => q.id === quotationId);
      if (!targetQuote) return { success: false };

      const now = new Date();
      const todayStr = getLocalDateStr(now);
      const todayLabel = formatDateDisplay(todayStr);
      const timestamp = `${todayLabel} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      const approver = actorName || profile.name;

      setQuotations((prev) =>
        prev.map((q) =>
          q.id === quotationId
            ? {
                ...q,
                status: 'Approved',
                approvedBy: approver,
                approvedAt: timestamp,
              }
            : q
        )
      );

      const qDbId =
        targetQuote.dbId ||
        (targetQuote.id && !String(targetQuote.id).startsWith('QTN-') ? targetQuote.id : null);
      if (qDbId) {
        rmApiFetch(`/api/rm/quotations/${qDbId}`, {
          method: 'PATCH',
          body: { status: 'Approved' },
        }).catch((err) => {
          console.error('[rm] Failed to persist quotation approval:', err?.message || err);
        });
      }

      const enq = enquiries.find((e) => e.id === targetQuote.enquiryId);
      if (targetQuote.enquiryId) {
        setEnquiries((prev) =>
          prev.map((item) =>
            item.id === targetQuote.enquiryId
              ? {
                  ...item,
                  status: 'Confirmed',
                  approvedQuotationId: targetQuote.id,
                  approvedBy: approver,
                  approvedAt: timestamp,
                }
              : item
          )
        );

        // Sync approved quotation amount into verification record without auto-verifying payment
        const baseAmt = Number(String(targetQuote.amount || '0').replace(/[^0-9]/g, '')) || 0;
        const addCharges = Number(targetQuote.additionalCharges) || 0;
        const disc = Number(targetQuote.discount) || 0;
        const taxable = Math.max(0, baseAmt + addCharges - disc);
        const taxAmt = Math.round((taxable * (Number(targetQuote.taxPercent) || 0)) / 100);
        const finalTotal = taxable + taxAmt;
        const advPct = Number(targetQuote.advancePercent) || 30;
        const advReq = Math.round((finalTotal * advPct) / 100);

        setVerifications((prev) => {
          const base = prev[targetQuote.enquiryId] || getVerificationForEnquiry(targetQuote.enquiryId);
          return {
            ...prev,
            [targetQuote.enquiryId]: {
              ...base,
              payment: {
                ...base.payment,
                totalPackageAmount: finalTotal > 0 ? finalTotal : base.payment.totalPackageAmount,
                advanceRequired: advReq > 0 ? advReq : base.payment.advanceRequired,
              },
            },
          };
        });

        // Move customer into Customer Management (without creating duplicates)
        const followUpNote = `Quotation ${targetQuote.quotationNumber || targetQuote.id} approved (${targetQuote.packageName}). Proceed with advance payment verification and booking checklist.`;
        const tempFollowUpId = `FUP-${Date.now()}`;
        setFollowUps((prev) => {
          const exists = prev.some(
            (f) => f.enquiryId === targetQuote.enquiryId && f.status !== 'Cancelled'
          );
          if (exists) return prev;
          return [
            {
              id: tempFollowUpId,
              customerId: enq?.customerId || '',
              enquiryId: targetQuote.enquiryId,
              enquiryDbId: enq?.dbId || targetQuote.enquiryDbId || '',
              customer: enq?.customer || targetQuote.customer,
              phone: enq?.phone || '',
              email: enq?.email || '',
              rmId: 'RM-01',
              rmName: approver,
              channel: 'Phone Call',
              eventType: enq?.category || 'Wedding Photography',
              scheduledDate: todayStr,
              scheduledTime: '11:00',
              dueTime: 'Today · 11:00 AM',
              priority: enq?.priority || 'Medium',
              note: followUpNote,
              reminderNotification: true,
              status: 'Pending',
            },
            ...prev,
          ];
        });

        const enqDbId = enq?.dbId || targetQuote.enquiryDbId;
        if (enqDbId) {
          rmApiFetch(`/api/rm/event-enquiries/${enqDbId}/followups`, {
            method: 'POST',
            body: {
              scheduledDate: todayStr,
              scheduledTime: '11:00',
              channel: 'Phone',
              priority: enq?.priority || 'Medium',
              notes: followUpNote,
            },
          })
            .then((res) => {
              const savedFu = res?.followup;
              if (!savedFu?.id) return;
              setFollowUps((prev) =>
                prev.map((f) =>
                  f.id === tempFollowUpId ? { ...f, id: savedFu.id, dbId: savedFu.id } : f
                )
              );
            })
            .catch(() => {});
        }

        setCommunications((prev) => [
          {
            id: `COM-${Date.now()}`,
            customer: enq?.customer || targetQuote.customer,
            enquiryId: targetQuote.enquiryId,
            channel: 'Quotation',
            timestamp,
            summary: `Quotation ${targetQuote.id} marked as Approved by ${approver}. Customer moved to Customer Management.`,
          },
          ...prev,
        ]);
      }

      showToast(`Quotation ${quotationId} marked as Approved! Moved to Customer Management.`);
      return { success: true };
    },
    [enquiries, getVerificationForEnquiry, profile.name, quotations, showToast]
  );

  const logCommunication = useCallback(
    async ({ customer, customerId, enquiryId, enquiryDbId, channel, summary }) => {
      try {
        const res = await rmApiFetch('/api/rm/communications', {
          method: 'POST',
          body: {
            enquiryId: enquiryDbId || enquiryId,
            customerId,
            customerName: customer,
            channel,
            summary,
          },
        });
        const saved = res?.communication;
        if (saved) {
          setCommunications((prev) => [saved, ...prev]);
          showToast(`${channel} logged for ${saved.customer || customer}`);
          return { ok: true, communication: saved };
        }
      } catch (err) {
        showToast(err?.message || 'Unable to save communication log to database.');
        return { ok: false, error: err?.message };
      }
      return { ok: false };
    },
    [showToast]
  );

  const addFollowUp = useCallback(
    (payload) => {
      const newRecord = {
        id: `FUP-${Date.now()}`,
        customerId: payload.customerId,
        enquiryId: payload.enquiryId,
        customer: payload.customer,
        phone: payload.phone || '',
        email: payload.email || '',
        rmId: payload.rmId || 'RM-01',
        rmName: payload.rmName || profile.name,
        channel: payload.channel || 'Phone Call',
        eventType: payload.eventType || 'Marriage',
        scheduledDate: payload.scheduledDate,
        scheduledTime: payload.scheduledTime,
        dueTime: `${formatDateDisplay(payload.scheduledDate)} · ${formatTime12h(
          payload.scheduledTime
        )}`,
        priority: payload.priority,
        note: payload.note.trim(),
        reminderNotification: Boolean(payload.reminderNotification),
        status: 'Pending',
      };

      let added = false;
      setFollowUps((prev) => {
        const duplicate = prev.some(
          (item) =>
            item.status === 'Pending' &&
            item.enquiryId === newRecord.enquiryId &&
            item.scheduledDate === newRecord.scheduledDate &&
            item.scheduledTime === newRecord.scheduledTime &&
            item.channel === newRecord.channel
        );
        if (duplicate) return prev;
        added = true;
        return [newRecord, ...prev];
      });

      if (added) {
        // Persist follow-up to DB — find the enquiry's dbId (UUID)
        const enq = enquiries.find((e) => e.id === newRecord.enquiryId);
        const enquiryDbId = enq?.dbId || newRecord.enquiryId;
        rmApiFetch(`/api/rm/event-enquiries/${enquiryDbId}/followups`, {
          method: 'POST',
          body: JSON.stringify({
            scheduledDate: newRecord.scheduledDate,
            scheduledTime: newRecord.scheduledTime || null,
            channel: newRecord.channel,
            priority: newRecord.priority,
            notes: newRecord.note || null,
          }),
        }).then((res) => {
          // Replace temp id with DB-assigned id
          if (res?.followup?.id) {
            setFollowUps((prev) =>
              prev.map((f) => (f.id === newRecord.id ? { ...f, id: res.followup.id } : f))
            );
          }
        }).catch(() => {});

        if (newRecord.reminderNotification) {
          setTasks((prev) => [
            {
              id: `TSK-${Date.now()}`,
              title: `Follow-up (${newRecord.channel}): ${newRecord.customer} · ${newRecord.enquiryId}`,
              due: newRecord.dueTime,
              scheduledDate: newRecord.scheduledDate,
              scheduledTime: newRecord.scheduledTime,
              priority: newRecord.priority || 'Medium',
              completed: false,
              followUpId: newRecord.id,
              enquiryId: newRecord.enquiryId,
              note: newRecord.note,
            },
            ...prev,
          ]);
        }
        showToast(`Follow-up reminder set for ${newRecord.customer}`);
      } else {
        showToast('A follow-up with the same enquiry, date, time, and channel already exists');
      }
      return added;
    },
    [enquiries, profile.name, showToast]
  );

  const updateFollowUp = useCallback(
    (id, updates) => {
      setFollowUps((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextDate = updates.scheduledDate ?? item.scheduledDate;
          const nextTime = updates.scheduledTime ?? item.scheduledTime;
          return {
            ...item,
            ...updates,
            dueTime: `${formatDateDisplay(nextDate)} · ${formatTime12h(nextTime)}`,
          };
        })
      );
      showToast('Follow-up updated');
    },
    [showToast]
  );

  const markFollowUpDone = useCallback(
    (id) => {
      const now = new Date();
      const completedDate = getLocalDateStr(now);
      const completedTime = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const completedAtIso = now.toISOString();

      let targetItem = null;
      setFollowUps((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          targetItem = item;
          return {
            ...item,
            status: 'Completed',
            completedDate,
            completedTime,
            completedAtIso,
          };
        })
      );

      if (targetItem) {
        // Persist completion to DB
        rmApiFetch(`/api/rm/followups/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'Completed' }),
        }).catch(() => {});

        setTasks((prev) =>
          prev.map((t) =>
            t.followUpId === id ? { ...t, completed: true } : t
          )
        );
        setCommunications((prev) => [
          {
            id: `COM-${Date.now()}`,
            customer: targetItem.customer,
            enquiryId: targetItem.enquiryId,
            channel: targetItem.channel,
            timestamp: `${formatDateDisplay(completedDate)} · ${formatTime12h(completedTime)}`,
            summary: `Follow-up completed: ${targetItem.note}`,
          },
          ...prev,
        ]);
      }
      showToast('Follow-up marked as completed');
    },
    [showToast]
  );

  const cancelFollowUp = useCallback(
    (id) => {
      setFollowUps((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'Cancelled' } : item))
      );
      showToast('Follow-up cancelled');
    },
    [showToast]
  );

  const updateQuotationStatus = useCallback(
    (id, status) => {
      setQuotations((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      showToast(`Quotation ${id} marked as ${status}`);
    },
    [showToast]
  );

  const toggleTask = useCallback((id) => {
    // Read current value first, then toggle
    setTasks((prev) => {
      const next = prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      );
      const updated = next.find((t) => t.id === id);
      if (updated) {
        rmApiFetch(`/api/rm/tasks/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ isCompleted: updated.completed }),
        }).catch(() => {});
      }
      return next;
    });
  }, []);

  const addTask = useCallback(
    (title, due = 'Tomorrow, 11:00 AM', priority = 'Medium', enquiryId = null) => {
      if (!title.trim()) return;
      const tempId = `TSK-${Date.now()}`;
      setTasks((prev) => [
        {
          id: tempId,
          title: title.trim(),
          due,
          priority,
          completed: false,
          enquiryId: enquiryId || null,
        },
        ...prev,
      ]);
      // Persist to DB
      rmApiFetch('/api/rm/tasks', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), dueLabel: due, priority, enquiryId: enquiryId || null }),
      }).then((res) => {
        if (res?.task?.id) {
          setTasks((prev) =>
            prev.map((t) => (t.id === tempId ? { ...t, id: res.task.id } : t))
          );
        }
      }).catch(() => {});
      showToast('Reminder added to Tasks & Reminders');
    },
    [showToast]
  );

  useEffect(() => {
    syncSlice(BOOKING_PROGRESS_STORAGE_KEY, bookingProgressMap);
  }, [bookingProgressMap]);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    rmApiFetch(`/api/rm/notifications/${id}/read`, { method: 'PATCH' }).catch(async () => {
      if (supabase) {
        await supabase
          .from('notifications')
          .update({ is_read: true, read_at: new Date().toISOString() })
          .eq('id', id);
      }
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read');
    rmApiFetch('/api/rm/notifications/read-all', { method: 'PATCH' }).catch(async () => {
      if (supabase) {
        await supabase
          .from('notifications')
          .update({ is_read: true, read_at: new Date().toISOString() })
          .eq('is_read', false);
      }
    });
  }, [showToast]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markPmNotificationRead = useCallback((id) => {
    setPmNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllPmNotificationsRead = useCallback(() => {
    setPmNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All product notifications marked as read');
  }, [showToast]);

  const pmUnreadCount = useMemo(
    () => pmNotifications.filter((n) => !n.read).length,
    [pmNotifications]
  );

  const updatePmOrderStage = useCallback(
    (orderId, stageIndex) => {
      const clamped = Math.max(0, Math.min(PM_PRODUCT_STAGES.length - 1, stageIndex));
      const stageLabel = PM_PRODUCT_STAGES[clamped] || 'Processing';
      setPmOrders((prev) =>
        prev.map((ord) => {
          if (ord.id !== orderId && ord.orderId !== orderId) return ord;
          return {
            ...ord,
            currentStageIndex: clamped,
            status: stageLabel,
            qcChecklist: Array.isArray(ord.qcChecklist)
              ? ord.qcChecklist.map((chk, idx) => ({
                  ...chk,
                  done: clamped >= 5 ? true : idx < Math.max(1, clamped - 2) ? true : chk.done,
                }))
              : ord.qcChecklist,
          };
        })
      );
      showToast(`Order ${orderId} updated to ${stageLabel}`);
    },
    [showToast]
  );

  const updatePmOrderTracking = useCallback(
    (orderId, patch) => {
      setPmOrders((prev) =>
        prev.map((ord) =>
          ord.id === orderId || ord.orderId === orderId ? { ...ord, ...patch } : ord
        )
      );
      showToast(`Updated dispatch details for ${orderId}`);
    },
    [showToast]
  );

  const togglePmChecklistItem = useCallback(
    (orderId, checkId) => {
      setPmOrders((prev) =>
        prev.map((ord) => {
          if (ord.id !== orderId && ord.orderId !== orderId) return ord;
          const nextQc = (ord.qcChecklist || []).map((c) =>
            c.id === checkId ? { ...c, done: !c.done } : c
          );
          return { ...ord, qcChecklist: nextQc };
        })
      );
    },
    []
  );

  const getBookingProgress = useCallback(
    (bookingId) => {
      const bkg = bookings.find((b) => b.id === bookingId);
      const enq = enquiries.find((e) => e.id === bkg?.enquiryId);
      const base =
        bookingProgressMap[bookingId] || createDefaultBookingProgress(bkg, enq);

      // Synchronize Stage 1 (Booking Confirmed) & Stage 2 (Advance Payment Received)
      // directly from Customer Management verification & booking state (read-only).
      const verification = bkg?.enquiryId
        ? getVerificationForEnquiry(bkg.enquiryId)
        : null;
      const verProgress = verification
        ? computeVerificationProgress(verification)
        : null;

      const isStage1Confirmed = Boolean(
        bkg?.status === 'Confirmed' ||
          verification?.approval?.status === 'Confirmed Booking'
      );
      const stage1ConfirmedAt =
        verification?.approval?.confirmedAt ||
        bkg?.confirmedAt ||
        bkg?.date ||
        '';
      const stage1VerifiedBy =
        verification?.approval?.confirmedBy ||
        bkg?.confirmedBy ||
        enq?.assignedTo ||
        'Ananya Verma';

      const verifiedTxns = (verification?.payment?.transactions || []).filter(
        (t) => t.verified && !t.rejected
      );
      const latestVerifiedTxn = verifiedTxns[0] || null;
      const isStage2Verified = Boolean(
        verProgress?.paymentSummary?.isPaymentVerified ||
          (verifiedTxns.length > 0 &&
            (verProgress?.paymentSummary?.verifiedAmount || 0) >=
              (verProgress?.paymentSummary?.advanceRequired || 0))
      );
      const verifiedAdvanceAmt =
        verProgress?.paymentSummary?.verifiedAmount || 0;

      return {
        ...base,
        advanceAmount: isStage2Verified
          ? verifiedAdvanceAmt
          : base.advanceAmount,
        stages: {
          ...base.stages,
          bookingConfirmed: {
            completed: isStage1Confirmed,
            delayed: false,
            completedAt: isStage1Confirmed ? stage1ConfirmedAt : '',
            verifiedBy: isStage1Confirmed ? stage1VerifiedBy : '',
            remarks: isStage1Confirmed
              ? 'Booking confirmed in Customer Management.'
              : '',
            synced: true,
            readOnly: true,
          },
          advancePaid: {
            completed: isStage2Verified,
            delayed: false,
            completedAt: isStage2Verified
              ? latestVerifiedTxn?.verifiedAt || stage1ConfirmedAt
              : '',
            verifiedBy: isStage2Verified
              ? latestVerifiedTxn?.verifiedBy || stage1VerifiedBy
              : '',
            remarks: isStage2Verified
              ? `Verified advance: ₹${verifiedAdvanceAmt.toLocaleString('en-IN')}`
              : '',
            synced: true,
            readOnly: true,
          },
        },
      };
    },
    [bookingProgressMap, bookings, enquiries, getVerificationForEnquiry]
  );

  const completeBookingStage = useCallback(
    (bookingId, stageKey, remarks, actorName, actorRole) => {
      if (stageKey === 'bookingConfirmed' || stageKey === 'advancePaid') {
        showToast('This stage is automatically synced from Customer Management');
        return { success: false };
      }
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can verify booking stages');
        return { success: false };
      }

      const currentProgress = getBookingProgress(bookingId);
      const stageIdx = BOOKING_TRACK_STAGES.findIndex((s) => s.key === stageKey);
      if (stageIdx > 0) {
        const incompletePrev = BOOKING_TRACK_STAGES.slice(0, stageIdx).find(
          (s) => !currentProgress.stages?.[s.key]?.completed
        );
        if (incompletePrev) {
          const msg = `Complete "${incompletePrev.title}" before completing this stage.`;
          showToast(msg);
          return { success: false, error: msg };
        }
      }

      if (stageKey === 'delivered') {
        const addVerified = (currentProgress.additionalPayments || [])
          .filter((p) => p.verified)
          .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
        const totalPaid = (currentProgress.advanceAmount || 0) + addVerified;
        const remaining = Math.max(0, (currentProgress.totalPackageAmount || 0) - totalPaid);
        if (remaining > 0) {
          const msg = `Verify remaining balance (₹${remaining.toLocaleString('en-IN')}) before marking as Delivered.`;
          showToast(msg);
          return { success: false, error: msg };
        }
      }
      const now = new Date();
      const timestamp = `${getLocalDateStr(now)} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      const stageMeta = BOOKING_TRACK_STAGES.find((s) => s.key === stageKey);

      setBookingProgressMap((prev) => {
        const base = prev[bookingId] || getBookingProgress(bookingId);
        return {
          ...prev,
          [bookingId]: {
            ...base,
            stages: {
              ...base.stages,
              [stageKey]: {
                completed: true,
                delayed: false,
                completedAt: timestamp,
                verifiedBy: actorName || profile.name,
                remarks: (remarks || '').trim(),
              },
            },
            auditHistory: [
              {
                id: `AUD-${Date.now()}`,
                stageKey,
                stageTitle: stageMeta?.title || stageKey,
                action: 'Marked as Completed',
                actor: actorName || profile.name,
                role: actorRole,
                timestamp,
                remarks: (remarks || '').trim() || 'Stage manually verified.',
              },
              ...(base.auditHistory || []),
            ],
          },
        };
      });
      if (stageKey === 'delivered') {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId
              ? { ...b, status: 'Completed', completedAt: timestamp }
              : b
          )
        );
      }

      const bkg = bookings.find((b) => b.id === bookingId);
      let bkgDbId = bkg?.dbId || (bookingId && !String(bookingId).startsWith('BKG-') ? bookingId : null);
      const persistStage = async () => {
        if (!bkgDbId && supabase && bkg?.enquiryId) {
          const matchedEnq = enquiries.find((e) => e.id === bkg.enquiryId);
          const enqDbId = bkg.enquiryDbId || matchedEnq?.dbId;
          if (enqDbId) {
            const { data: existingBk } = await supabase
              .from('event_bookings')
              .select('id, booking_number')
              .eq('enquiry_id', enqDbId)
              .maybeSingle();
            if (existingBk?.id) {
              bkgDbId = existingBk.id;
            } else {
              const { data: sessionData } = await supabase.auth.getSession();
              const currentUserId = sessionData?.session?.user?.id || null;
              const totalPkg = Number(bkg.totalPackageAmount || currentProgress.totalPackageAmount || 0);
              const advAmt = Number(bkg.advanceAmount || currentProgress.advanceAmount || 0);
              const balDue = Math.max(Number((totalPkg - advAmt).toFixed(2)), 0);
              const bkNum = `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
              const { data: insBk } = await supabase
                .from('event_bookings')
                .insert({
                  booking_number: bkNum,
                  enquiry_id: enqDbId,
                  customer_id: matchedEnq?.customerId,
                  assigned_rm_id: currentUserId,
                  title: bkg.title || `${matchedEnq?.customer || 'Customer'} — ${matchedEnq?.category || 'Event'}`,
                  event_type: matchedEnq?.category || 'Event Photography',
                  event_date: matchedEnq?.eventDateIso || null,
                  venue_name: matchedEnq?.venue || bkg.venue || null,
                  total_package_amount: totalPkg,
                  advance_amount: advAmt,
                  balance_due: balDue,
                  verification_status: 'Confirmed Booking',
                  status: 'In Progress',
                  confirmed_at: new Date().toISOString(),
                })
                .select('*')
                .single();
              if (insBk?.id) {
                bkgDbId = insBk.id;
                const nowIso = new Date().toISOString();
                const rows = BOOKING_TRACK_STAGES.map((st, idx) => {
                  const done = idx === 0 || (idx === 1 && advAmt > 0) || st.key === stageKey;
                  return {
                    booking_id: insBk.id,
                    stage_key: st.key,
                    stage_label: st.title,
                    stage_order: idx + 1,
                    completed: done,
                    completed_at: done ? nowIso : null,
                    verified_by: done ? currentUserId : null,
                    remarks: st.key === stageKey ? (remarks || '').trim() || null : null,
                  };
                });
                await supabase.from('booking_progress').insert(rows);
                await supabase.from('event_enquiries').update({ status: 'Confirmed' }).eq('id', enqDbId);
                await supabase.from('payment_transactions').update({ booking_id: insBk.id }).eq('enquiry_id', enqDbId).is('booking_id', null);
                setBookings((prev) =>
                  prev.map((b) => (b.id === bookingId ? { ...b, id: insBk.booking_number, dbId: insBk.id } : b))
                );
                return;
              }
            }
          }
        }
        if (!bkgDbId) return;
        try {
          await rmApiFetch(`/api/rm/event-bookings/${bkgDbId}/progress`, {
            method: 'PATCH',
            body: { stageKey, completed: true, remarks: (remarks || '').trim() || null },
          });
        } catch (err) {
          if (!isBackendUnavailable(err) || !supabase) {
            console.error('[rm] Failed to persist booking stage:', err?.message || err);
            return;
          }
          const { data: sessionData } = await supabase.auth.getSession();
          const currentUserId = sessionData?.session?.user?.id || null;
          await supabase
            .from('booking_progress')
            .update({
              completed: true,
              delayed: false,
              completed_at: new Date().toISOString(),
              verified_by: currentUserId,
              remarks: (remarks || '').trim() || null,
            })
            .eq('booking_id', bkgDbId)
            .eq('stage_key', stageKey);
          await supabase
            .from('event_bookings')
            .update({
              status: stageKey === 'delivered' ? 'Completed' : 'In Progress',
              ...(stageKey === 'delivered' ? { completed_at: new Date().toISOString() } : {}),
            })
            .eq('id', bkgDbId);
        }
      };
      persistStage();

      showToast(`${stageMeta?.title || stageKey} marked as completed`);
      return { success: true };
    },
    [bookings, getBookingProgress, profile.name, showToast]
  );

  const revertBookingStage = useCallback(
    (bookingId, stageKey, reason, actorName, actorRole) => {
      if (stageKey === 'bookingConfirmed' || stageKey === 'advancePaid') {
        showToast('Synced Customer Management stages cannot be reverted here');
        return { success: false };
      }
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can revert stage verification');
        return { success: false };
      }
      if (!reason?.trim()) {
        return { success: false, error: 'Please provide a reason for reverting this stage.' };
      }
      const now = new Date();
      const timestamp = `${getLocalDateStr(now)} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      const stageMeta = BOOKING_TRACK_STAGES.find((s) => s.key === stageKey);

      setBookingProgressMap((prev) => {
        const base = prev[bookingId] || getBookingProgress(bookingId);
        return {
          ...prev,
          [bookingId]: {
            ...base,
            stages: {
              ...base.stages,
              [stageKey]: {
                completed: false,
                delayed: false,
                completedAt: '',
                verifiedBy: '',
                remarks: '',
              },
            },
            auditHistory: [
              {
                id: `AUD-${Date.now()}`,
                stageKey,
                stageTitle: stageMeta?.title || stageKey,
                action: 'Verification Reverted',
                actor: actorName || profile.name,
                role: actorRole,
                timestamp,
                remarks: reason.trim(),
              },
              ...(base.auditHistory || []),
            ],
          },
        };
      });
      if (stageKey === 'delivered') {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId
              ? { ...b, status: 'Confirmed', completedAt: '' }
              : b
          )
        );
      }

      const bkg = bookings.find((b) => b.id === bookingId);
      const bkgDbId = bkg?.dbId || (bookingId && !String(bookingId).startsWith('BKG-') ? bookingId : null);
      if (bkgDbId) {
        rmApiFetch(`/api/rm/event-bookings/${bkgDbId}/progress`, {
          method: 'PATCH',
          body: { stageKey, completed: false, remarks: reason.trim() },
        }).catch(async (err) => {
          if (!isBackendUnavailable(err) || !supabase) {
            console.error('[rm] Failed to revert booking stage:', err?.message || err);
            return;
          }
          await supabase
            .from('booking_progress')
            .update({
              completed: false,
              delayed: false,
              completed_at: null,
              verified_by: null,
              remarks: reason.trim(),
            })
            .eq('booking_id', bkgDbId)
            .eq('stage_key', stageKey);
        });
      }

      showToast(`Reverted ${stageMeta?.title || stageKey}`);
      return { success: true };
    },
    [bookings, getBookingProgress, profile.name, showToast]
  );

  const toggleBookingStageDelay = useCallback(
    (bookingId, stageKey, delayed, actorName, actorRole) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') return;
      const now = new Date();
      const timestamp = `${getLocalDateStr(now)} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      const stageMeta = BOOKING_TRACK_STAGES.find((s) => s.key === stageKey);

      setBookingProgressMap((prev) => {
        const base = prev[bookingId] || getBookingProgress(bookingId);
        return {
          ...prev,
          [bookingId]: {
            ...base,
            stages: {
              ...base.stages,
              [stageKey]: {
                ...base.stages[stageKey],
                delayed: Boolean(delayed),
              },
            },
            auditHistory: [
              {
                id: `AUD-${Date.now()}`,
                stageKey,
                stageTitle: stageMeta?.title || stageKey,
                action: delayed ? 'Flagged as Delayed' : 'Cleared Delay Flag',
                actor: actorName || profile.name,
                role: actorRole,
                timestamp,
                remarks: delayed ? 'Stage marked delayed.' : 'Delay resolved.',
              },
              ...(base.auditHistory || []),
            ],
          },
        };
      });
    },
    [getBookingProgress, profile.name]
  );

  const recordBookingPayment = useCallback(
    (bookingId, { amount, date, method, reference, proofName, proofDataUrl }, actorName, actorRole) => {
      const amt = Number(amount);
      if (!amt || amt <= 0) {
        return { success: false, error: 'Enter a valid payment amount.' };
      }
      if (!reference?.trim()) {
        return { success: false, error: 'Transaction reference is required.' };
      }
      const now = new Date();
      const timestamp = `${getLocalDateStr(now)} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;

      setBookingProgressMap((prev) => {
        const base = prev[bookingId] || getBookingProgress(bookingId);
        const newPayment = {
          id: `PAY-${Date.now()}`,
          amount: amt,
          date: date || getLocalDateStr(now),
          method: method || 'UPI',
          reference: reference.trim(),
          proofName: proofName || '',
          proofDataUrl: proofDataUrl || '',
          verified: false,
          verifiedBy: '',
          verifiedById: '',
          verifiedAt: '',
        };
        return {
          ...prev,
          [bookingId]: {
            ...base,
            additionalPayments: [newPayment, ...(base.additionalPayments || [])],
            auditHistory: [
              {
                id: `AUD-${Date.now()}`,
                stageKey: 'payment',
                stageTitle: 'Payment Tracking',
                action: 'Additional Payment Recorded',
                actor: actorName || profile.name,
                role: actorRole || 'RM',
                timestamp,
                remarks: `₹${amt.toLocaleString('en-IN')} via ${newPayment.method} (Ref: ${newPayment.reference})`,
              },
              ...(base.auditHistory || []),
            ],
          },
        };
      });
      showToast('Payment recorded — pending manual verification');
      return { success: true };
    },
    [getBookingProgress, profile.name, showToast]
  );

  const verifyBalancePayment = useCallback(
    async (
      bookingId,
      { amount, date, method, reference, remarks, proofName, proofDataUrl, proofFile },
      actorName,
      actorRole
    ) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can verify balance payments');
        return { success: false, error: 'Unauthorized' };
      }
      const amt = Number(amount);
      if (!amt || amt <= 0) {
        return { success: false, error: 'Enter a valid balance amount.' };
      }
      if (!reference?.trim()) {
        return { success: false, error: 'Transaction reference / receipt ID is required.' };
      }

      const bkg = bookings.find((b) => b.id === bookingId);
      const matchedEnq = enquiries.find((e) => e.id === bkg?.enquiryId);
      const enquiryDbId = bkg?.enquiryDbId || matchedEnq?.dbId || null;
      const customerUuid = matchedEnq?.customerId || null;
      const now = new Date();
      const todayStr = getLocalDateStr(now);
      const timestamp = `${todayStr} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;

      let paymentUuid =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `PAY-${Date.now()}`;
      let signedProofUrl = proofDataUrl || '';
      let finalProofName = proofName || proofFile?.name || '';

      if (enquiryDbId && customerUuid && supabase) {
        let proofMediaId = null;
        if (proofFile) {
          try {
            const uploadedAsset = await uploadPrivateMedia({
              supabase,
              apiFetch: rmApiFetch,
              file: proofFile,
              purpose: 'payment_proof',
              entityId: paymentUuid,
              customerId: customerUuid,
              paymentId: paymentUuid,
            });
            proofMediaId = uploadedAsset?.id || null;
            finalProofName = uploadedAsset?.file_name || finalProofName;
            if (proofMediaId) {
              signedProofUrl = (await fetchAuthorizedSignedUrl(rmApiFetch, proofMediaId)) || signedProofUrl;
            }
          } catch (uploadErr) {
            return { success: false, error: uploadErr?.message || 'Failed to upload balance payment proof.' };
          }
        }

        const { data: sessionData } = await supabase.auth.getSession();
        const currentUserId = sessionData?.session?.user?.id || null;
        const normalizedMethod = PAYMENT_METHOD_MAP[String(method || 'UPI').trim().toLowerCase()] || 'UPI';
        const refClean = reference.trim();

        const { data: insPay, error: payErr } = await supabase
          .from('payment_transactions')
          .insert({
            id: paymentUuid,
            transaction_ref: refClean,
            idempotency_key: `evt-${enquiryDbId}-${refClean.toLowerCase()}`,
            customer_id: customerUuid,
            enquiry_id: enquiryDbId,
            booking_id: bkg?.dbId || null,
            proof_media_id: proofMediaId,
            payment_purpose: 'booking_balance',
            payment_type: 'final',
            provider: 'manual_verified',
            method: normalizedMethod,
            amount: Number(amt.toFixed(2)),
            currency: 'INR',
            status: 'Pending',
            verification_status: 'Pending',
            payment_date: date || todayStr,
            recorded_by: currentUserId,
            metadata: {
              totalPackageAmount: Number(bkg?.totalPackageAmount || 0),
              proofName: finalProofName || null,
              remarks: (remarks || '').trim() || null,
            },
          })
          .select('*')
          .single();

        if (payErr) {
          return { success: false, error: payErr.message || 'Unable to save balance payment.' };
        }

        const { error: verErr } = await supabase
          .from('payment_transactions')
          .update({
            status: 'Captured',
            verification_status: 'Verified',
            verified_by: currentUserId,
            verified_at: new Date().toISOString(),
          })
          .eq('id', insPay.id);

        if (verErr) {
          return { success: false, error: verErr.message || 'Unable to verify balance payment.' };
        }

        if (bkg?.dbId) {
          await supabase
            .from('event_bookings')
            .update({ balance_due: 0 })
            .eq('id', bkg.dbId);
        }
      }

      setBookingProgressMap((prev) => {
        const base = prev[bookingId] || getBookingProgress(bookingId);
        const newPayment = {
          id: paymentUuid,
          amount: amt,
          date: date || todayStr,
          method: method || 'UPI',
          reference: reference.trim(),
          remarks: (remarks || '').trim(),
          proofName: finalProofName,
          proofDataUrl: signedProofUrl,
          verified: true,
          verifiedBy: actorName || profile.name,
          verifiedAt: timestamp,
        };
        return {
          ...prev,
          [bookingId]: {
            ...base,
            additionalPayments: [newPayment, ...(base.additionalPayments || [])],
            auditHistory: [
              {
                id: `AUD-${Date.now()}`,
                stageKey: 'payment',
                stageTitle: 'Balance Payment Verification',
                action: 'Balance Received & Verified',
                actor: actorName || profile.name,
                role: actorRole || 'RM',
                timestamp,
                remarks: `₹${amt.toLocaleString('en-IN')} via ${newPayment.method} (Ref: ${newPayment.reference})${
                  newPayment.remarks ? ` · ${newPayment.remarks}` : ''
                }`,
              },
              ...(base.auditHistory || []),
            ],
          },
        };
      });
      showToast(`Balance payment of ₹${amt.toLocaleString('en-IN')} verified and saved to database`);
      return { success: true };
    },
    [bookings, enquiries, getBookingProgress, profile.name, showToast]
  );

  const updateBookingAdditionalPayment = useCallback(
    (bookingId, paymentId, patch, actorName, actorRole) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can edit payments');
        return { success: false, error: 'Unauthorized' };
      }
      const amt = Number(patch.amount);
      if (!amt || amt <= 0) {
        return { success: false, error: 'Enter a valid payment amount.' };
      }
      if (!patch.reference?.trim()) {
        return { success: false, error: 'Transaction reference is required.' };
      }
      const now = new Date();
      const timestamp = `${getLocalDateStr(now)} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;

      setBookingProgressMap((prev) => {
        const base = prev[bookingId] || getBookingProgress(bookingId);
        const updatedList = (base.additionalPayments || []).map((p) =>
          p.id === paymentId
            ? {
                ...p,
                amount: amt,
                date: patch.date || p.date,
                method: patch.method || p.method,
                reference: patch.reference.trim(),
                remarks: (patch.remarks ?? p.remarks ?? '').trim(),
                proofName: patch.proofName !== undefined ? patch.proofName : p.proofName,
                proofDataUrl: patch.proofDataUrl !== undefined ? patch.proofDataUrl : p.proofDataUrl,
                updatedBy: actorName || profile.name,
                updatedAt: timestamp,
              }
            : p
        );
        return {
          ...prev,
          [bookingId]: {
            ...base,
            additionalPayments: updatedList,
          },
        };
      });
      showToast('Payment details updated');
      return { success: true };
    },
    [getBookingProgress, profile.name, showToast]
  );

  const verifyBookingAdditionalPayment = useCallback(
    (bookingId, paymentId, actorName, actorRole, actorId) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Unauthorized to verify payment');
        return;
      }
      const now = new Date();
      const timestamp = `${getLocalDateStr(now)} · ${now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
      setBookingProgressMap((prev) => {
        const base = prev[bookingId] || getBookingProgress(bookingId);
        return {
          ...prev,
          [bookingId]: {
            ...base,
            additionalPayments: (base.additionalPayments || []).map((p) =>
              p.id === paymentId
                ? {
                    ...p,
                    verified: true,
                    verifiedBy: actorName || profile.name,
                    verifiedById: actorId || profile.employeeId || '',
                    verifiedAt: timestamp,
                  }
                : p
            ),
            auditHistory: [
              {
                id: `AUD-${Date.now()}`,
                stageKey: 'payment',
                stageTitle: 'Remaining Payment Verification',
                action: 'Remaining Payment Verified',
                actor: actorName || profile.name,
                role: actorRole,
                timestamp,
                remarks: `Verified payment ${paymentId}`,
              },
              ...(base.auditHistory || []),
            ],
          },
        };
      });
      showToast('Remaining payment verified');
    },
    [getBookingProgress, profile.employeeId, profile.name, showToast]
  );

  const value = {
    enquiries,
    customers,
    followUps,
    quotations,
    bookings,
    setBookings,
    communications,
    tasks,
    notifications,
    unreadCount,
    profile,
    setProfile,
    searchQuery,
    setSearchQuery,
    isLoggedIn,
    setIsLoggedIn,
    toast,
    showToast,
    verifications,
    getVerificationForEnquiry,
    toggleManualChecklistItem,
    uploadPaymentProof,
    updatePaymentScreenshot,
    verifyPaymentTransaction,
    rejectPaymentTransaction,
    confirmCustomerBooking,
    getBookingProgress,
    completeBookingStage,
    revertBookingStage,
    toggleBookingStageDelay,
    recordBookingPayment,
    verifyBalancePayment,
    updateBookingAdditionalPayment,
    verifyBookingAdditionalPayment,
    addEnquiry,
    addCustomer,
    updateCustomerNotes,
    updateEnquiry,
    updateEnquiryStatus,
    createManualQuotation,
    createQuotationFromEnquiry,
    sendQuotationToUser,
    deleteQuotation,
    approveQuotation,
    addFollowUp,
    updateFollowUp,
    markFollowUpDone,
    cancelFollowUp,
    logCommunication,
    updateQuotationStatus,
    toggleTask,
    addTask,
    markNotificationRead,
    markAllNotificationsRead,
    pmOrders,
    pmNotifications,
    pmUnreadCount,
    updatePmOrderStage,
    updatePmOrderTracking,
    togglePmChecklistItem,
    markPmNotificationRead,
    markAllPmNotificationsRead,
    pmServices,
    setPmServices,
    pmProducts,
    setPmProducts,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
