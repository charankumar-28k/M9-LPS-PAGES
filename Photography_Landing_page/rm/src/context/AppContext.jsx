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
import { formatDateDisplay, formatTime12h, getLocalDateStr } from '../utils/followUpUtils';
import { normalizePhone } from '../utils/customerUtils';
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

const ENQUIRIES_STORAGE_KEY = 'memories9_enquiries_v1';
const CUSTOMERS_STORAGE_KEY = 'memories9_customers_v1';
const VERIFICATIONS_STORAGE_KEY = 'memories9_verifications_v3';
const BOOKING_PROGRESS_STORAGE_KEY = 'memories9_booking_progress_v1';

function readStoredEnquiries() {
  try {
    const raw = localStorage.getItem(ENQUIRIES_STORAGE_KEY);
    if (!raw) return INITIAL_ENQUIRIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ENQUIRIES;
  } catch {
    return INITIAL_ENQUIRIES;
  }
}

const FOLLOWUPS_STORAGE_KEY = 'memories9_followups_v1';

function readStoredCustomers() {
  try {
    const raw = localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    if (!raw) return INITIAL_CUSTOMERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CUSTOMERS;
  } catch {
    return INITIAL_CUSTOMERS;
  }
}

function readStoredFollowUps() {
  try {
    const raw = localStorage.getItem(FOLLOWUPS_STORAGE_KEY);
    if (!raw) return INITIAL_FOLLOWUPS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_FOLLOWUPS;
  } catch {
    return INITIAL_FOLLOWUPS;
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
  const [verifications, setVerifications] = useState(() => readStoredVerifications());
  const [bookingProgressMap, setBookingProgressMap] = useState(() =>
    readStoredBookingProgress()
  );
  const [quotations, setQuotations] = useState(() =>
    readStoredJson(QUOTATIONS_STORAGE_KEY, INITIAL_QUOTATIONS)
  );
  const [bookings, setBookings] = useState(() =>
    readStoredJson(BOOKINGS_STORAGE_KEY, INITIAL_BOOKINGS)
  );
  const [communications, setCommunications] = useState(() =>
    readStoredJson(COMMUNICATIONS_STORAGE_KEY, INITIAL_COMMUNICATIONS)
  );
  const [tasks, setTasks] = useState(() =>
    readStoredJson(TASKS_STORAGE_KEY, INITIAL_TASKS)
  );
  const [notifications, setNotifications] = useState(() =>
    readStoredJson(NOTIFICATIONS_STORAGE_KEY, INITIAL_NOTIFICATIONS)
  );
  const [pmOrders, setPmOrders] = useState(() =>
    readStoredJson(PM_ORDERS_STORAGE_KEY, INITIAL_PM_ORDERS)
  );
  const [pmNotifications, setPmNotifications] = useState(() =>
    readStoredJson(PM_NOTIFICATIONS_STORAGE_KEY, INITIAL_PM_NOTIFICATIONS)
  );
  const [pmServices, setPmServices] = useState(() =>
    readStoredJson(PM_SERVICES_STORAGE_KEY, INITIAL_PM_SERVICES)
  );
  const [pmProducts, setPmProducts] = useState(() =>
    readStoredJson(PM_PRODUCTS_STORAGE_KEY, INITIAL_PM_PRODUCTS)
  );
  const remoteHydratedKeysRef = useRef(new Set());
  const hasMountedRef = useRef(false);
  const [profile, setProfile] = useState(() => {
    try {
      const raw = localStorage.getItem('memories9_rm_profile_v1');
      if (raw) return { ...USER_PROFILE, ...JSON.parse(raw) };
    } catch {
      // Ignore storage errors
    }
    return USER_PROFILE;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [toast, setToast] = useState(null);

  const syncSlice = (key, data) => {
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
      if (status === 'Confirmed') {
        const currentRecord = getVerificationForEnquiry(id);
        const progress = computeVerificationProgress(currentRecord);
        if (!progress.isBookingConfirmed) {
          showToast(
            'Booking confirmation is unavailable. Please verify payment and complete all mandatory checklist items first.'
          );
          return {
            success: false,
            error:
              'Booking confirmation is unavailable. Please verify payment and complete all mandatory checklist items first.',
          };
        }
      }

      setEnquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      showToast(`Updated ${id} status to "${status}"`);
      return { success: true };
    },
    [getVerificationForEnquiry, showToast]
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
    (enquiryId, txn) => {
      const amountNum = Number(txn.amount);
      if (!amountNum || amountNum <= 0) {
        return { success: false, error: 'Enter a valid payment amount.' };
      }
      if (!txn.reference?.trim()) {
        return { success: false, error: 'Transaction ID / UPI reference number is required.' };
      }
      const now = new Date();
      const todayStr = getLocalDateStr(now);
      const timeStr = now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });
      const newTxn = {
        id: `TXN-${Date.now()}`,
        amount: amountNum,
        date: txn.date || todayStr,
        method: txn.method || 'UPI',
        reference: txn.reference.trim(),
        proofName: txn.proofName || 'payment-screenshot.png',
        proofDataUrl: txn.proofDataUrl || '',
        uploadedAt: `${todayStr} · ${timeStr}`,
        verified: false, // Screenshot uploaded != Payment verified
        rejected: false,
        rejectionReason: '',
        verifiedBy: '',
        verifiedAt: '',
      };

      // IMPORTANT: Uploading a screenshot NEVER auto-ticks checklist items or verifies payment.
      setVerifications((prev) => {
        const base = prev[enquiryId] || getVerificationForEnquiry(enquiryId);
        return {
          ...prev,
          [enquiryId]: {
            ...base,
            payment: {
              ...base.payment,
              transactions: [newTxn, ...(base.payment.transactions || [])],
            },
            approval: {
              ...base.approval,
              status: 'Pending Verification',
              rejectionReason: '',
              history: [
                {
                  id: `HIST-${Date.now()}`,
                  action: 'Payment Screenshot Uploaded (Pending Verification)',
                  actor: 'Customer / RM',
                  role: 'Upload',
                  timestamp: `${todayStr} · ${timeStr}`,
                  note: `Amount ₹${amountNum.toLocaleString('en-IN')} · Ref: ${newTxn.reference}`,
                },
                ...(base.approval?.history || []),
              ],
            },
          },
        };
      });
      setEnquiries((prev) =>
        prev.map((e) =>
          e.id === enquiryId && e.status !== 'Confirmed'
            ? { ...e, status: 'Verification Pending' }
            : e
        )
      );
      showToast('Payment screenshot uploaded — awaiting manager verification');
      return { success: true };
    },
    [getVerificationForEnquiry, showToast]
  );

  const verifyPaymentTransaction = useCallback(
    (enquiryId, txnId, actorName, actorRole) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can verify payment records');
        return { success: false };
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
      showToast('Payment verified! Complete the manual checklist to confirm booking.');
      return { success: true };
    },
    [getVerificationForEnquiry, profile.name, showToast]
  );

  const rejectPaymentTransaction = useCallback(
    (enquiryId, txnId, reason, actorName, actorRole) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Only an authorized CRM Manager can reject payment records');
        return { success: false };
      }
      if (!reason?.trim()) {
        return { success: false, error: 'Please enter a reason for rejecting this payment.' };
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

      let targetEnq = null;
      setEnquiries((prev) =>
        prev.map((item) => {
          if (item.id !== enquiryId) return item;
          targetEnq = { ...item, status: 'Confirmed' };
          return targetEnq;
        })
      );

      if (targetEnq) {
        setBookings((prev) => {
          if (prev.some((b) => b.enquiryId === enquiryId)) return prev;
          return [
            {
              id: `BKG-2026-${207 + prev.length}`,
              customerId: targetEnq.customerId || '',
              enquiryId: targetEnq.id,
              title: `${targetEnq.customer} — ${targetEnq.category}`,
              customer: targetEnq.customer,
              date: targetEnq.eventDate,
              time: '10:00 AM – 06:00 PM',
              venue: targetEnq.venue,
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
      }

      showToast(`Booking confirmed for ${enquiryId}!`);
      return { success: true };
    },
    [getVerificationForEnquiry, profile.name, showToast]
  );

  const createManualQuotation = useCallback(
    ({
      enquiryId,
      customer,
      packageName,
      packageDescription,
      servicesIncluded,
      amount,
      discount = 0,
      taxPercent = 18,
      advancePercent = 30,
      status = 'Sent',
    }) => {
      const nextQuoteId = `QTN-2026-0${90 + quotations.length}`;
      const todayLabel = formatDateDisplay(getLocalDateStr());
      const numericAmt = Number(String(amount || '0').replace(/[^0-9]/g, '')) || 0;
      const formattedAmt = `₹${numericAmt.toLocaleString('en-IN')}`;
      const servicesArr = Array.isArray(servicesIncluded)
        ? servicesIncluded
        : String(servicesIncluded || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

      const newQuotation = {
        id: nextQuoteId,
        enquiryId: enquiryId || '',
        customer: customer || 'Customer',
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
        sentDate: status === 'Sent' ? todayLabel : 'Draft',
        createdDate: todayLabel,
        createdBy: profile.name,
        status,
      };

      setQuotations((prev) => [newQuotation, ...prev]);

      if (status === 'Sent' && enquiryId) {
        setEnquiries((prev) =>
          prev.map((item) =>
            item.id === enquiryId
              ? { ...item, status: 'Quotation Sent', lastContactedDate: todayLabel }
              : item
          )
        );
        setCommunications((prev) => [
          {
            id: `COM-${Date.now()}`,
            customer: newQuotation.customer,
            enquiryId,
            channel: 'Email',
            timestamp: todayLabel,
            summary: `Sent manual quotation ${nextQuoteId} (${newQuotation.packageName} · ${formattedAmt}).`,
          },
          ...prev,
        ]);
      }

      showToast(
        status === 'Sent'
          ? `Quotation ${nextQuoteId} created and sent to ${newQuotation.customer}`
          : `Draft quotation ${nextQuoteId} saved for ${newQuotation.customer}`
      );
      return newQuotation;
    },
    [profile.name, quotations.length, showToast]
  );

  const createQuotationFromEnquiry = useCallback(
    (enquiry, packageName, amount) => {
      const nextQuoteId = `QTN-2026-0${90 + quotations.length}`;
      const todayLabel = formatDateDisplay(getLocalDateStr());
      setQuotations((prev) => [
        {
          id: nextQuoteId,
          enquiryId: enquiry.id,
          customer: enquiry.customer,
          packageName: packageName.trim() || `${enquiry.category} Signature Package`,
          amount: amount.trim() || enquiry.budget,
          sentDate: todayLabel,
          status: 'Sent',
        },
        ...prev,
      ]);
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === enquiry.id
            ? { ...item, status: 'Quotation Sent', lastContactedDate: todayLabel }
            : item
        )
      );
      setCommunications((prev) => [
        {
          id: `COM-${Date.now()}`,
          customer: enquiry.customer,
          enquiryId: enquiry.id,
          channel: 'Email',
          timestamp: todayLabel,
          summary: `Sent quotation ${nextQuoteId} (${packageName || enquiry.category} · ${amount || enquiry.budget}).`,
        },
        ...prev,
      ]);
      showToast(`Quotation ${nextQuoteId} sent to ${enquiry.customer}`);
    },
    [quotations.length, showToast]
  );

  const logCommunication = useCallback(
    ({ customer, enquiryId, channel, summary }) => {
      const entry = {
        id: `COM-${Date.now()}`,
        customer,
        enquiryId,
        channel,
        timestamp: 'Just now',
        summary,
      };
      setCommunications((prev) => [entry, ...prev]);
      showToast(`${channel} logged for ${customer}`);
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
    [profile.name, showToast]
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
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const addTask = useCallback(
    (title, due = 'Tomorrow, 11:00 AM', priority = 'Medium') => {
      if (!title.trim()) return;
      setTasks((prev) => [
        {
          id: `TSK-${Date.now()}`,
          title: title.trim(),
          due,
          priority,
          completed: false,
        },
        ...prev,
      ]);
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
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read');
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
      showToast(`${stageMeta?.title || stageKey} marked as completed`);
      return { success: true };
    },
    [getBookingProgress, profile.name, showToast]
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
      showToast(`Reverted ${stageMeta?.title || stageKey}`);
      return { success: true };
    },
    [getBookingProgress, profile.name, showToast]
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
    (bookingId, { amount, date, method, reference }, actorName, actorRole) => {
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
          verified: false,
          verifiedBy: '',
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
    (
      bookingId,
      { amount, date, method, reference, remarks },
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
          remarks: (remarks || '').trim(),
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
      showToast(`Balance payment of ₹${amt.toLocaleString('en-IN')} verified and confirmed`);
      return { success: true };
    },
    [getBookingProgress, profile.name, showToast]
  );

  const verifyBookingAdditionalPayment = useCallback(
    (bookingId, paymentId, actorName, actorRole) => {
      if (actorRole !== 'Admin' && actorRole !== 'RM') {
        showToast('Unauthorized to verify payment');
        return;
      }
      const todayStr = getLocalDateStr();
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
                    verifiedAt: todayStr,
                  }
                : p
            ),
            auditHistory: [
              {
                id: `AUD-${Date.now()}`,
                stageKey: 'payment',
                stageTitle: 'Payment Tracking',
                action: 'Additional Payment Verified',
                actor: actorName || profile.name,
                role: actorRole,
                timestamp: todayStr,
                remarks: `Verified payment ${paymentId}`,
              },
              ...(base.auditHistory || []),
            ],
          },
        };
      });
      showToast('Additional payment verified');
    },
    [getBookingProgress, profile.name, showToast]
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
    verifyPaymentTransaction,
    rejectPaymentTransaction,
    confirmCustomerBooking,
    getBookingProgress,
    completeBookingStage,
    revertBookingStage,
    toggleBookingStageDelay,
    recordBookingPayment,
    verifyBalancePayment,
    verifyBookingAdditionalPayment,
    addEnquiry,
    addCustomer,
    updateCustomerNotes,
    updateEnquiry,
    updateEnquiryStatus,
    createManualQuotation,
    createQuotationFromEnquiry,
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
