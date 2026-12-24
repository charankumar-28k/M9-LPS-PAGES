import express from 'express';
import { createSupabaseServiceClient } from '../shared/supabase.js';
import { requireAuth, requireRole } from '../shared/authMiddleware.js';
import { generateAndStoreQuotationPdf } from '../shared/pdfStorage.js';

const EVENT_STAGE_KEYS = [
  'bookingConfirmed',
  'advancePaid',
  'locationChecked',
  'teamArrived',
  'photoEditing',
  'albumWork',
  'readyToDeliver',
  'delivered',
];

export function createRmEventRouter() {
  const router = express.Router();
  const rmAuth = [requireAuth, requireRole('rm', 'admin')];

  // Assigned enquiries — full customer details for RM workspace
  // RLS policy on event_enquiries enforces is_assigned_rm so only assigned enquiries are returned
  router.get('/api/rm/event-enquiries', ...rmAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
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

    if (error) {
      console.error('[rm-server] GET /api/rm/event-enquiries error:', error.message);
      res.status(500).json({ error: 'Failed to load assigned enquiries.' });
      return;
    }

    const enquiries = data || [];
    const rmIds = [
      ...new Set(
        enquiries
          .flatMap((e) => (e.rm_assignments || []).map((a) => a.rm_user_id))
          .filter(Boolean)
      ),
    ];

    let rmMap = {};
    if (rmIds.length > 0) {
      const svc = createSupabaseServiceClient();
      const profClient = svc || req.supabaseUser;
      const { data: rmProfiles } = await profClient
        .from('profiles')
        .select('id, full_name, email, employee_id, region')
        .in('id', rmIds);
      for (const p of rmProfiles || []) {
        rmMap[p.id] = p;
      }
    }

    const enriched = enquiries.map((e) => {
      const active = (e.rm_assignments || []).find((a) => a.is_active) || null;
      const rmProf = active ? rmMap[active.rm_user_id] : null;
      return {
        ...e,
        assignedRm: active
          ? {
              id: active.rm_user_id,
              name: rmProf?.full_name || rmProf?.email || '',
              email: rmProf?.email || '',
              employeeId: rmProf?.employee_id || '',
              region: active.region || rmProf?.region || '',
              assignedAt: active.assigned_at,
              note: active.admin_note || '',
            }
          : null,
      };
    });

    res.json({ ok: true, enquiries: enriched });
  });

  // Fetch all customers from assigned enquiries (database-backed)
  router.get('/api/rm/customers', ...rmAuth, async (req, res) => {
    const { data: enquiries, error } = await req.supabaseUser
      .from('event_enquiries')
      .select(`
        id, enquiry_number, customer_id, customer_name, email, phone, city,
        status, received_date, created_at,
        rm_assignments(rm_user_id, is_active, assigned_at)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load customers from assigned enquiries.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    const rmIds = new Set();
    for (const e of enquiries || []) {
      const active = (e.rm_assignments || []).find((a) => a.is_active);
      if (active?.rm_user_id) rmIds.add(active.rm_user_id);
    }

    const rmMap = {};
    if (svc && rmIds.size > 0) {
      const { data: rmProfiles } = await svc
        .from('profiles')
        .select('id, full_name')
        .in('id', [...rmIds]);
      for (const p of rmProfiles || []) {
        rmMap[p.id] = p.full_name || '';
      }
    }

    const customers = [];
    for (const e of enquiries || []) {
      const active = (e.rm_assignments || []).find((a) => a.is_active) || null;
      const rmUuid = active?.rm_user_id || '';

      customers.push({
        id: e.enquiry_number || e.id,
        enquiryDbId: e.id,
        enquiryId: e.enquiry_number || e.id,
        customerId: e.customer_id || null,
        name: e.customer_name || 'Customer',
        phone: e.phone || '',
        email: e.email || '',
        city: e.city || '',
        assignedToId: rmUuid,
        assignedTo: rmUuid ? (rmMap[rmUuid] || '') : '',
        registrationDate: e.received_date || (e.created_at ? e.created_at.slice(0, 10) : ''),
        stage: e.status === 'Cancelled' ? 'Lost' : 'Active Customer',
        _fromDb: true,
      });
    }

    res.json({ ok: true, customers });
  });

  router.get('/api/rm/event-enquiries/:id', ...rmAuth, async (req, res) => {
    // Fetch full enquiry detail with all related records for RM workspace
    const { data: enquiry, error } = await req.supabaseUser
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
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      console.error('[rm-server] GET /api/rm/event-enquiries/:id error:', error.message);
      res.status(500).json({ error: 'Failed to load enquiry.' });
      return;
    }
    if (!enquiry) {
      res.status(404).json({ error: 'Enquiry not found or not assigned to you.' });
      return;
    }

    // Load related records concurrently
    const [fuRes, taskRes, commRes, qtnRes, bkRes] = await Promise.all([
      req.supabaseUser
        .from('rm_followups')
        .select('*')
        .eq('enquiry_id', req.params.id)
        .order('scheduled_date', { ascending: true }),
      req.supabaseUser
        .from('rm_tasks')
        .select('*')
        .eq('enquiry_id', req.params.id)
        .order('created_at', { ascending: false }),
      req.supabaseUser
        .from('rm_communications')
        .select('*')
        .eq('enquiry_id', req.params.id)
        .order('sent_at', { ascending: false }),
      req.supabaseUser
        .from('quotations')
        .select('*, quotation_items(*)')
        .eq('enquiry_id', req.params.id)
        .order('created_at', { ascending: false }),
      req.supabaseUser
        .from('event_bookings')
        .select('*, booking_progress(*)')
        .eq('enquiry_id', req.params.id)
        .maybeSingle(),
    ]);

    res.json({
      ok: true,
      enquiry,
      followups: fuRes.data || [],
      tasks: taskRes.data || [],
      communications: commRes.data || [],
      quotations: qtnRes.data || [],
      booking: bkRes.data || null,
    });
  });

  // Update enquiry status (RM-permitted transitions only)
  router.patch('/api/rm/event-enquiries/:id', ...rmAuth, async (req, res) => {
    const allowed = ['New', 'Contacted', 'Follow-up Required', 'Quotation Sent', 'Negotiation', 'Confirmed', 'Cancelled', 'Lost'];
    const { status } = req.body || {};
    if (!status || !allowed.includes(status)) {
      res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}.` });
      return;
    }
    const dbStatus = status === 'Lost' ? 'Cancelled' : status;
    const { data, error } = await req.supabaseUser
      .from('event_enquiries')
      .update({ status: dbStatus })
      .eq('id', req.params.id)
      .select('id, status, updated_at')
      .maybeSingle();
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update enquiry status.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Enquiry not found or not assigned to you.' });
      return;
    }
    res.json({ ok: true, enquiry: data });
  });

  // Follow-ups (auto-ensures an entry exists for any approved quotation or confirmed booking missing a follow-up)
  router.get('/api/rm/followups', ...rmAuth, async (req, res) => {
    const [{ data: existingFu, error }, { data: approvedQuotes }, { data: confirmedBookings }] = await Promise.all([
      req.supabaseUser
        .from('rm_followups')
        .select('*, event_enquiries(enquiry_number, customer_name, phone, email, event_type)')
        .order('scheduled_date', { ascending: true }),
      req.supabaseUser
        .from('quotations')
        .select('id, quotation_number, enquiry_id, title, status')
        .eq('status', 'Approved'),
      req.supabaseUser
        .from('event_bookings')
        .select('id, booking_number, enquiry_id, title, status, verification_status, confirmed_at'),
    ]);

    if (error) {
      res.status(500).json({ error: 'Failed to load follow-ups.' });
      return;
    }

    const followups = existingFu || [];
    const coveredEnquiryIds = new Set(
      followups.filter((f) => f.status !== 'Cancelled').map((f) => f.enquiry_id).filter(Boolean)
    );
    const bookingByEnq = new Map((confirmedBookings || []).map((b) => [b.enquiry_id, b]));
    const missingTargets = [];
    for (const q of approvedQuotes || []) {
      if (q.enquiry_id && !coveredEnquiryIds.has(q.enquiry_id)) {
        coveredEnquiryIds.add(q.enquiry_id);
        missingTargets.push({
          enquiry_id: q.enquiry_id,
          notes: `Quotation ${q.quotation_number || q.id} approved (${q.title}). Proceed with advance payment verification and booking checklist.`,
          booking: bookingByEnq.get(q.enquiry_id) || null,
        });
      }
    }
    for (const b of confirmedBookings || []) {
      if (b.enquiry_id && !coveredEnquiryIds.has(b.enquiry_id)) {
        coveredEnquiryIds.add(b.enquiry_id);
        missingTargets.push({
          enquiry_id: b.enquiry_id,
          notes: `Booking ${b.booking_number || b.id} confirmed (${b.title}). Proceed with advance payment verification and booking checklist.`,
          booking: b,
        });
      }
    }

    if (missingTargets.length > 0) {
      const tomorrowStr = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      for (const target of missingTargets) {
        const isDone = Boolean(
          target.booking &&
          (target.booking.status === 'Completed' ||
            target.booking.verification_status === 'Confirmed Booking' ||
            target.booking.verification_status === 'Payment Verified')
        );
        const { data: inserted } = await req.supabaseUser
          .from('rm_followups')
          .insert({
            enquiry_id: target.enquiry_id,
            rm_user_id: req.user.id,
            scheduled_date: tomorrowStr,
            scheduled_time: '11:00',
            channel: 'Phone',
            priority: 'Medium',
            status: isDone ? 'Completed' : 'Pending',
            completed_at: isDone ? (target.booking?.confirmed_at || new Date().toISOString()) : null,
            notes: target.notes,
          })
          .select('*, event_enquiries(enquiry_number, customer_name, phone, email, event_type)')
          .maybeSingle();
        if (inserted) followups.unshift(inserted);
      }
    }

    // Deduplicate by enquiry_id so Customer Management never renders duplicate cards for one enquiry
    const byEnquiry = new Map();
    for (const f of followups) {
      if (f.status === 'Cancelled') continue;
      const key = f.enquiry_id || f.id;
      const prev = byEnquiry.get(key);
      if (!prev) {
        byEnquiry.set(key, f);
      } else if (f.status === 'Completed' && prev.status !== 'Completed') {
        byEnquiry.set(key, f);
      }
    }

    res.json({ ok: true, followups: Array.from(byEnquiry.values()) });
  });

  router.post('/api/rm/event-enquiries/:id/followups', ...rmAuth, async (req, res) => {
    const { scheduledDate, scheduledTime = null, channel = 'Phone', priority = 'Medium', notes = null } = req.body || {};
    if (!scheduledDate) {
      res.status(400).json({ error: 'scheduledDate is required.' });
      return;
    }

    const { data, error } = await req.supabaseUser
      .from('rm_followups')
      .insert({
        enquiry_id: req.params.id,
        rm_user_id: req.user.id,
        scheduled_date: scheduledDate,
        scheduled_time: scheduledTime,
        channel,
        priority,
        status: 'Pending',
        notes,
      })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to schedule follow-up.' });
      return;
    }
    res.status(201).json({ ok: true, followup: data });
  });

  router.patch('/api/rm/followups/:id', ...rmAuth, async (req, res) => {
    const { status, notes, scheduledDate, scheduledTime, channel, priority } = req.body || {};
    const patch = {
      ...(status ? { status } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(scheduledDate ? { scheduled_date: scheduledDate } : {}),
      ...(scheduledTime !== undefined ? { scheduled_time: scheduledTime } : {}),
      ...(channel ? { channel } : {}),
      ...(priority ? { priority } : {}),
      ...(status === 'Completed' ? { completed_at: new Date().toISOString() } : {}),
    };

    const { data, error } = await req.supabaseUser
      .from('rm_followups')
      .update(patch)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update follow-up.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Follow-up not found.' });
      return;
    }
    res.json({ ok: true, followup: data });
  });

  // Tasks
  router.get('/api/rm/tasks', ...rmAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('rm_tasks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load tasks.' });
      return;
    }
    res.json({ ok: true, tasks: data || [] });
  });

  router.post('/api/rm/tasks', ...rmAuth, async (req, res) => {
    const { enquiryId = null, title, dueLabel = null, priority = 'Medium' } = req.body || {};
    if (!title || !String(title).trim()) {
      res.status(400).json({ error: 'Task title is required.' });
      return;
    }

    const { data, error } = await req.supabaseUser
      .from('rm_tasks')
      .insert({
        enquiry_id: enquiryId,
        rm_user_id: req.user.id,
        title: String(title).trim(),
        due_label: dueLabel,
        priority,
      })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to create task.' });
      return;
    }
    res.status(201).json({ ok: true, task: data });
  });

  router.patch('/api/rm/tasks/:id', ...rmAuth, async (req, res) => {
    const { isCompleted, priority, dueLabel, title } = req.body || {};
    const patch = {
      ...(isCompleted !== undefined ? { is_completed: Boolean(isCompleted) } : {}),
      ...(isCompleted === true ? { completed_at: new Date().toISOString() } : {}),
      ...(isCompleted === false ? { completed_at: null } : {}),
      ...(priority ? { priority } : {}),
      ...(dueLabel !== undefined ? { due_label: dueLabel } : {}),
      ...(title ? { title: String(title).trim() } : {}),
    };

    const { data, error } = await req.supabaseUser
      .from('rm_tasks')
      .update(patch)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update task.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    res.json({ ok: true, task: data });
  });

  // Communications (supports internal staff notes separated from customer communications)
  router.get('/api/rm/communications', ...rmAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('rm_communications')
      .select('*, event_enquiries(enquiry_number, customer_name)')
      .order('sent_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load communications.' });
      return;
    }

    const mapped = (data || []).map((c) => ({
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
    }));
    res.json({ ok: true, communications: mapped });
  });

  router.post('/api/rm/communications', ...rmAuth, async (req, res) => {
    const { enquiryId, customerId, customerName, channel = 'Phone', direction = 'Outbound', summary, message } = req.body || {};
    const bodyText = String(summary ?? message ?? '').trim();
    if (!bodyText) {
      res.status(400).json({ error: 'Communication summary/message is required.' });
      return;
    }

    const rawChannel = String(channel || 'Phone').trim();
    const normalizedChannel =
      rawChannel === 'Phone Call' ? 'Phone'
      : ['Phone', 'WhatsApp', 'Email', 'SMS', 'Internal'].includes(rawChannel)
        ? rawChannel
        : 'Phone';

    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    let enquiry = null;

    if (enquiryId && uuidRe.test(String(enquiryId))) {
      const { data } = await req.supabaseUser
        .from('event_enquiries')
        .select('id, enquiry_number, customer_id, customer_name')
        .eq('id', enquiryId)
        .maybeSingle();
      enquiry = data;
    } else if (enquiryId && String(enquiryId) !== 'Manual Log') {
      const { data } = await req.supabaseUser
        .from('event_enquiries')
        .select('id, enquiry_number, customer_id, customer_name')
        .eq('enquiry_number', String(enquiryId))
        .maybeSingle();
      enquiry = data;
    }

    if (!enquiry && customerId && uuidRe.test(String(customerId))) {
      const { data } = await req.supabaseUser
        .from('event_enquiries')
        .select('id, enquiry_number, customer_id, customer_name')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      enquiry = data;
    }

    if (!enquiry && customerName) {
      const { data } = await req.supabaseUser
        .from('event_enquiries')
        .select('id, enquiry_number, customer_id, customer_name')
        .ilike('customer_name', String(customerName).trim())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      enquiry = data;
    }

    if (!enquiry) {
      res.status(404).json({ error: 'Matching assigned customer enquiry not found. Please select a customer from your assigned enquiries.' });
      return;
    }

    const { data, error } = await req.supabaseUser
      .from('rm_communications')
      .insert({
        enquiry_id: enquiry.id,
        rm_user_id: req.user.id,
        customer_id: enquiry.customer_id,
        channel: normalizedChannel,
        direction,
        subject: customerName ? String(customerName).trim() : enquiry.customer_name,
        message: bodyText,
      })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to log communication.' });
      return;
    }

    res.status(201).json({
      ok: true,
      communication: {
        ...data,
        customer: enquiry.customer_name || customerName || 'Customer',
        enquiryId: enquiry.enquiry_number || enquiry.id,
        enquiryDbId: enquiry.id,
        summary: data.message,
        timestamp: data.sent_at
          ? new Date(data.sent_at).toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Just now',
      },
    });
  });

  router.post('/api/rm/event-enquiries/:id/communications', ...rmAuth, async (req, res) => {
    const { channel = 'Phone', direction = 'Outbound', subject = null, message } = req.body || {};
    if (!message || !String(message).trim()) {
      res.status(400).json({ error: 'Communication message is required.' });
      return;
    }

    const { data: enquiry } = await req.supabaseUser
      .from('event_enquiries')
      .select('id, customer_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!enquiry) {
      res.status(404).json({ error: 'Enquiry not found or not assigned to you.' });
      return;
    }

    const { data, error } = await req.supabaseUser
      .from('rm_communications')
      .insert({
        enquiry_id: enquiry.id,
        rm_user_id: req.user.id,
        customer_id: enquiry.customer_id,
        channel,
        direction,
        subject,
        message: String(message).trim(),
      })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to log communication.' });
      return;
    }
    res.status(201).json({ ok: true, communication: data });
  });

  // RM Notifications (persisted in public.notifications)
  router.get('/api/rm/notifications', ...rmAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('notifications')
      .select('*')
      .eq('recipient_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load notifications.' });
      return;
    }

    const mapped = (data || []).map((n) => ({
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
    }));
    res.json({ ok: true, notifications: mapped });
  });

  router.patch('/api/rm/notifications/read-all', ...rmAuth, async (req, res) => {
    const { error } = await req.supabaseUser
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('recipient_id', req.user.id)
      .eq('is_read', false);

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to mark notifications as read.' });
      return;
    }
    res.json({ ok: true });
  });

  router.patch('/api/rm/notifications/:id/read', ...rmAuth, async (req, res) => {
    const { error } = await req.supabaseUser
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('recipient_id', req.user.id);

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to mark notification as read.' });
      return;
    }
    res.json({ ok: true });
  });

  // Quotations (server-side price calculations; Draft remains private until Sent)
  router.get('/api/rm/quotations', ...rmAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('quotations')
      .select('*, quotation_items(*)')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load quotations.' });
      return;
    }
    res.json({ ok: true, quotations: data || [] });
  });

  router.post('/api/rm/event-enquiries/:id/quotations', ...rmAuth, async (req, res) => {
    const { title, category = null, items = [], discountAmount = 0, taxRate = 0, validUntil = null, notes = null, terms = null, status = 'Draft' } = req.body || {};
    if (!title || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Quotation title and at least one line item are required.' });
      return;
    }
    if (!['Draft', 'Sent'].includes(status)) {
      res.status(400).json({ error: 'Initial quotation status must be Draft or Sent.' });
      return;
    }

    const { data: enquiry } = await req.supabaseUser
      .from('event_enquiries')
      .select('id, customer_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!enquiry) {
      res.status(404).json({ error: 'Enquiry not found or not assigned to you.' });
      return;
    }

    const normalizedItems = [];
    let subtotal = 0;
    for (let idx = 0; idx < items.length; idx += 1) {
      const it = items[idx] || {};
      const qty = Number(it.quantity || 1);
      const unitPrice = Number(it.unitPrice || 0);
      if (!it.itemName || Number.isNaN(qty) || qty <= 0 || Number.isNaN(unitPrice) || unitPrice < 0) {
        res.status(400).json({ error: 'Invalid quotation line item quantity or price.' });
        return;
      }
      const lineTotal = Number((qty * unitPrice).toFixed(2));
      subtotal += lineTotal;
      normalizedItems.push({
        item_name: String(it.itemName).trim(),
        description: it.description ? String(it.description) : null,
        quantity: qty,
        unit_price: unitPrice,
        total_price: lineTotal,
        sort_order: idx,
      });
    }

    const discount = Math.max(Number(discountAmount || 0), 0);
    const taxable = Math.max(subtotal - discount, 0);
    const tax = Number((taxable * Math.max(Number(taxRate || 0), 0)).toFixed(2));
    const total = Number((taxable + tax).toFixed(2));

    const quotationNumber = `QTN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const { data: quotation, error: qErr } = await req.supabaseUser
      .from('quotations')
      .insert({
        quotation_number: quotationNumber,
        enquiry_id: enquiry.id,
        customer_id: enquiry.customer_id,
        created_by_rm_id: req.user.id,
        title: String(title).trim(),
        category,
        status,
        subtotal_amount: Number(subtotal.toFixed(2)),
        discount_amount: discount,
        tax_amount: tax,
        total_amount: total,
        valid_until: validUntil,
        notes,
        terms,
        ...(status === 'Sent' ? { sent_at: new Date().toISOString() } : {}),
      })
      .select('*')
      .single();

    if (qErr) {
      res.status(400).json({ error: qErr.message || 'Unable to create quotation.' });
      return;
    }

    await req.supabaseUser
      .from('quotation_items')
      .insert(normalizedItems.map((i) => ({ ...i, quotation_id: quotation.id })));

    if (status === 'Sent') {
      await req.supabaseUser
        .from('event_enquiries')
        .update({ status: 'Quotation Sent' })
        .eq('id', enquiry.id);

      const svc = createSupabaseServiceClient();
      if (svc && enquiry.customer_id) {
        await svc.from('notifications').insert({
          recipient_id: enquiry.customer_id,
          recipient_role: 'customer',
          title: `Quotation Received (${quotationNumber})`,
          message: `Your Relationship Manager sent a quotation for "${title}" (₹${total.toLocaleString('en-IN')}).`,
          route: '/enquiries',
          entity_type: 'quotation',
          entity_id: quotation.id,
        }).catch(() => {});
      }

      await generateAndStoreQuotationPdf({ quotationId: quotation.id }).catch(() => {});
    }

    res.status(201).json({ ok: true, quotation });
  });

  router.patch('/api/rm/quotations/:id', ...rmAuth, async (req, res) => {
    const { status, notes, validUntil } = req.body || {};
    if (status && !['Draft', 'Sent', 'Approved', 'Expired'].includes(status)) {
      res.status(400).json({ error: 'RM may only set quotation status to Draft, Sent, Approved, or Expired.' });
      return;
    }

    const patch = {
      ...(status ? { status } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(validUntil !== undefined ? { valid_until: validUntil } : {}),
      ...(status === 'Sent' ? { sent_at: new Date().toISOString() } : {}),
      ...(status === 'Approved' ? { approved_at: new Date().toISOString() } : {}),
    };

    const { data, error } = await req.supabaseUser
      .from('quotations')
      .update(patch)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update quotation.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }

    if (status === 'Approved' && data.enquiry_id) {
      const { data: existingFu } = await req.supabaseUser
        .from('rm_followups')
        .select('id')
        .eq('enquiry_id', data.enquiry_id)
        .neq('status', 'Cancelled')
        .limit(1);

      if (!existingFu || existingFu.length === 0) {
        const tomorrowStr = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        await req.supabaseUser.from('rm_followups').insert({
          enquiry_id: data.enquiry_id,
          rm_user_id: req.user.id,
          scheduled_date: tomorrowStr,
          scheduled_time: '11:00',
          channel: 'Phone',
          priority: 'Medium',
          status: 'Pending',
          notes: `Quotation ${data.quotation_number || data.id} approved (${data.title}). Proceed with advance payment verification and booking checklist.`,
        });
      }
    }

    if (status === 'Sent' || status === 'Approved') {
      await generateAndStoreQuotationPdf({ quotationId: data.id }).catch(() => {});
    }

    res.json({ ok: true, quotation: data });
  });

  router.get('/api/rm/quotations/:id/pdf', ...rmAuth, async (req, res) => {
    const { data: qRow, error: qErr } = await req.supabaseUser
      .from('quotations')
      .select('id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (qErr || !qRow) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }

    const result = await generateAndStoreQuotationPdf({ quotationId: qRow.id });
    if (result.error || !result.pdfBuffer) {
      res.status(500).json({ error: result.error || 'Failed to generate quotation PDF.' });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
    res.send(result.pdfBuffer);
  });

  router.delete('/api/rm/quotations/:id', ...rmAuth, async (req, res) => {
    const { data: existing, error: findErr } = await req.supabaseUser
      .from('quotations')
      .select('id, enquiry_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (findErr) {
      res.status(500).json({ error: 'Failed to look up quotation.' });
      return;
    }
    if (!existing) {
      res.status(404).json({ error: 'Quotation not found.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    const delClient = svc || req.supabaseUser;
    const { error: delErr } = await delClient
      .from('quotations')
      .delete()
      .eq('id', existing.id);

    if (delErr) {
      res.status(400).json({ error: delErr.message || 'Unable to delete quotation.' });
      return;
    }

    if (existing.enquiry_id) {
      await delClient
        .from('event_enquiries')
        .update({ status: 'Contacted' })
        .eq('id', existing.enquiry_id)
        .eq('status', 'Quotation Sent');
    }

    res.json({ ok: true, deletedId: existing.id });
  });

  // Manual booking confirmation + 8-stage progress initialization
  router.post('/api/rm/event-enquiries/:id/confirm-booking', ...rmAuth, async (req, res) => {
    const enquiryId = req.params.id;
    const { quotationId = null, advanceAmount = 0, totalPackageAmount: bodyTotalAmount = null, title = null, verificationChecklist = null } = req.body || {};

    const { data: enquiry } = await req.supabaseUser
      .from('event_enquiries')
      .select('*')
      .eq('id', enquiryId)
      .maybeSingle();

    if (!enquiry) {
      res.status(404).json({ error: 'Enquiry not found or not assigned to you.' });
      return;
    }

    const { data: existingBooking } = await req.supabaseUser
      .from('event_bookings')
      .select('id, booking_number')
      .eq('enquiry_id', enquiryId)
      .maybeSingle();

    if (existingBooking) {
      res.status(409).json({ error: 'Booking already confirmed for this enquiry.', booking: existingBooking });
      return;
    }

    let totalPackageAmount = Number(bodyTotalAmount ?? enquiry.budget_amount ?? 0);
    let resolvedQuotationId = null;
    if (quotationId) {
      const { data: quote } = await req.supabaseUser
        .from('quotations')
        .select('id, total_amount, status')
        .eq('id', quotationId)
        .eq('enquiry_id', enquiryId)
        .maybeSingle();
      if (quote) {
        resolvedQuotationId = quote.id;
        if (Number(quote.total_amount) > 0) {
          totalPackageAmount = Number(quote.total_amount);
        }
        if (quote.status !== 'Approved') {
          await req.supabaseUser
            .from('quotations')
            .update({ status: 'Approved', approved_at: new Date().toISOString() })
            .eq('id', quote.id);
        }
      }
    }

    const svc = createSupabaseServiceClient();
    const { data: verifiedTxns } = await req.supabaseUser
      .from('payment_transactions')
      .select('id, amount, verification_status, status')
      .eq('enquiry_id', enquiryId)
      .or('verification_status.eq.Verified,status.eq.Captured');

    const verifiedTotalFromDb = (verifiedTxns || []).reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const adv = Math.max(verifiedTotalFromDb > 0 ? verifiedTotalFromDb : Number(advanceAmount || 0), 0);
    const bal = Math.max(Number((totalPackageAmount - adv).toFixed(2)), 0);
    const bookingNumber = `BK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const { data: booking, error: bkErr } = await req.supabaseUser
      .from('event_bookings')
      .insert({
        booking_number: bookingNumber,
        enquiry_id: enquiryId,
        quotation_id: resolvedQuotationId,
        customer_id: enquiry.customer_id,
        assigned_rm_id: req.user.id,
        venue_id: enquiry.venue_id,
        title: title || `${enquiry.event_type} Coverage`,
        event_type: enquiry.event_type,
        event_date: enquiry.event_date,
        venue_name: enquiry.venue_name,
        total_package_amount: totalPackageAmount,
        advance_amount: adv,
        balance_due: bal,
        verification_checklist: verificationChecklist && typeof verificationChecklist === 'object' ? verificationChecklist : {},
        verification_status: 'Confirmed Booking',
        status: 'Confirmed',
        confirmed_at: new Date().toISOString(),
      })
      .select('*')
      .single();

    if (bkErr) {
      res.status(400).json({ error: bkErr.message || 'Unable to confirm booking.' });
      return;
    }

    const { data: wfStages } = await req.supabaseUser
      .from('workflow_stages')
      .select('stage_index, stage_key, stage_label')
      .eq('workflow_type', 'event_booking')
      .eq('is_active', true)
      .order('stage_index', { ascending: true });

    const progressRows = (wfStages || []).map((s) => {
      const isStageDone =
        s.stage_index === 1 || (s.stage_index === 2 && verifiedTotalFromDb > 0);
      return {
        booking_id: booking.id,
        stage_key: s.stage_key,
        stage_label: s.stage_label,
        stage_order: s.stage_index,
        completed: isStageDone,
        completed_at: isStageDone ? new Date().toISOString() : null,
        verified_by: isStageDone ? req.user.id : null,
      };
    });

    if (progressRows.length > 0) {
      await req.supabaseUser.from('booking_progress').insert(progressRows);
    }

    // Link existing enquiry payment_transactions to the newly confirmed booking
    const linkClient = svc || req.supabaseUser;
    await linkClient
      .from('payment_transactions')
      .update({ booking_id: booking.id })
      .eq('enquiry_id', enquiryId)
      .is('booking_id', null);

    await req.supabaseUser
      .from('event_enquiries')
      .update({ status: 'Confirmed' })
      .eq('id', enquiryId);

    if (svc) {
      await Promise.all([
        svc.from('audit_logs').insert({
          actor_id: req.user.id,
          actor_role: 'rm',
          action: 'BOOKING_CONFIRMED',
          table_name: 'event_bookings',
          record_id: booking.id,
          new_data: { bookingNumber, enquiryId },
        }),
        enquiry.customer_id
          ? svc.from('notifications').insert({
              recipient_id: enquiry.customer_id,
              recipient_role: 'customer',
              title: `Booking Confirmed (${bookingNumber})`,
              message: `Your booking for ${enquiry.event_type} has been confirmed.`,
              route: '/bookings',
              entity_type: 'event_booking',
              entity_id: booking.id,
            })
          : Promise.resolve(),
      ]).catch(() => {});
    }

    res.status(201).json({ ok: true, booking });
  });

  // RM event bookings & 8-stage progress updates
  router.get('/api/rm/event-bookings', ...rmAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('event_bookings')
      .select('*, booking_progress(*), event_enquiries(enquiry_number, customer_name)')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load bookings.' });
      return;
    }
    res.json({ ok: true, bookings: data || [] });
  });

  router.patch('/api/rm/event-bookings/:id/progress', ...rmAuth, async (req, res) => {
    const bookingId = req.params.id;
    const { stageKey, completed = true, delayed = false, remarks = null } = req.body || {};
    if (!EVENT_STAGE_KEYS.includes(stageKey)) {
      res.status(400).json({ error: 'Invalid event booking stageKey.' });
      return;
    }

    const { data: stages, error: sErr } = await req.supabaseUser
      .from('booking_progress')
      .select('*')
      .eq('booking_id', bookingId)
      .order('stage_order', { ascending: true });

    if (sErr || !stages || stages.length === 0) {
      res.status(404).json({ error: 'Booking progress not found.' });
      return;
    }

    const targetIdx = stages.findIndex((s) => s.stage_key === stageKey);
    if (targetIdx === -1) {
      res.status(404).json({ error: 'Stage not found for booking.' });
      return;
    }

    // Prevent arbitrary stage skipping
    if (completed && targetIdx > 0 && !stages[targetIdx - 1].completed) {
      res.status(400).json({ error: 'Previous stage must be completed before advancing.' });
      return;
    }

    const { data: updated, error: updErr } = await req.supabaseUser
      .from('booking_progress')
      .update({
        completed: Boolean(completed),
        delayed: Boolean(delayed),
        completed_at: completed ? new Date().toISOString() : null,
        verified_by: completed ? req.user.id : null,
        remarks,
      })
      .eq('id', stages[targetIdx].id)
      .select('*')
      .single();

    if (updErr) {
      res.status(400).json({ error: updErr.message || 'Unable to update booking progress.' });
      return;
    }

    const nextBookingStatus = stageKey === 'delivered' && completed ? 'Completed' : 'In Progress';
    await req.supabaseUser
      .from('event_bookings')
      .update({
        status: nextBookingStatus,
        ...(nextBookingStatus === 'Completed' ? { completed_at: new Date().toISOString() } : {}),
      })
      .eq('id', bookingId);

    res.json({ ok: true, stage: updated });
  });

  // ---------------- RM Manual Event Payment Recording & Verification ----------------
  const METHOD_MAP = {
    upi: 'UPI',
    card: 'Card',
    'credit / debit card': 'Card',
    netbanking: 'NetBanking',
    'net banking': 'NetBanking',
    banktransfer: 'BankTransfer',
    'bank transfer': 'BankTransfer',
    neft: 'BankTransfer',
    rtgs: 'BankTransfer',
    imps: 'BankTransfer',
    cash: 'Cash',
  };

  router.get('/api/rm/payment-transactions', ...rmAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('payment_transactions')
      .select('id, transaction_ref, idempotency_key, customer_id, order_id, booking_id, enquiry_id, proof_media_id, payment_purpose, payment_type, provider, method, amount, currency, status, verification_status, payment_date, recorded_by, verified_by, verified_at, metadata, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[rm-server] GET /api/rm/payment-transactions error:', error.message);
      res.status(500).json({ error: 'Failed to load payment transactions.' });
      return;
    }

    const rows = data || [];
    const profileIds = [...new Set(rows.flatMap((t) => [t.recorded_by, t.verified_by]).filter(Boolean))];
    const mediaIds = [...new Set(rows.map((t) => t.proof_media_id).filter(Boolean))];
    const svc = createSupabaseServiceClient();
    const profClient = svc || req.supabaseUser;

    const [profRes, mediaRes] = await Promise.all([
      profileIds.length > 0
        ? profClient.from('profiles').select('id, full_name, employee_id').in('id', profileIds)
        : Promise.resolve({ data: [] }),
      mediaIds.length > 0 && svc
        ? svc.from('media_assets').select('id, bucket_name, storage_path, file_name, mime_type').in('id', mediaIds)
        : Promise.resolve({ data: [] }),
    ]);

    const profMap = {};
    for (const p of profRes.data || []) profMap[p.id] = p;

    const signedUrlMap = {};
    if (svc && mediaRes.data?.length) {
      await Promise.all(
        mediaRes.data.map(async (m) => {
          const { data: signed } = await svc.storage
            .from(m.bucket_name)
            .createSignedUrl(m.storage_path, 120);
          if (signed?.signedUrl) {
            signedUrlMap[m.id] = { url: signed.signedUrl, fileName: m.file_name };
          }
        })
      );
    }

    const enriched = rows.map((t) => ({
      ...t,
      recordedByName: profMap[t.recorded_by]?.full_name || '',
      verifiedByName: profMap[t.verified_by]?.full_name || '',
      verifiedByEmployeeId: profMap[t.verified_by]?.employee_id || '',
      proofSignedUrl: t.proof_media_id ? signedUrlMap[t.proof_media_id]?.url || null : null,
      proofFileName: t.proof_media_id ? signedUrlMap[t.proof_media_id]?.fileName || t.metadata?.proofName || null : t.metadata?.proofName || null,
    }));

    res.json({ ok: true, transactions: enriched });
  });

  router.post('/api/rm/event-enquiries/:id/payments', ...rmAuth, async (req, res) => {
    const enquiryId = req.params.id;
    const body = req.body || {};
    const amountNum = Number(body.amount);
    const transactionRef = String(body.reference || body.transactionRef || '').trim();
    const rawMethod = String(body.method || 'UPI').trim();
    const normalizedMethod = METHOD_MAP[rawMethod.toLowerCase()] || 'UPI';
    const paymentType = ['advance', 'partial', 'final'].includes(String(body.paymentType || '').toLowerCase())
      ? String(body.paymentType).toLowerCase()
      : 'advance';
    const paymentDate = body.date ? String(body.date).slice(0, 10) : new Date().toISOString().slice(0, 10);
    const totalPackageAmount = Number(body.totalPackageAmount) > 0 ? Number(body.totalPackageAmount) : null;
    const advanceRequired = Number(body.advanceRequired) > 0 ? Number(body.advanceRequired) : null;

    if (!amountNum || Number.isNaN(amountNum) || amountNum <= 0) {
      res.status(400).json({ error: 'Enter a valid payment amount greater than zero.' });
      return;
    }
    if (!transactionRef) {
      res.status(400).json({ error: 'Transaction ID / reference number is required.' });
      return;
    }

    const { data: enquiry, error: enqErr } = await req.supabaseUser
      .from('event_enquiries')
      .select('id, customer_id, enquiry_number, budget_amount, status')
      .eq('id', enquiryId)
      .maybeSingle();

    if (enqErr || !enquiry) {
      res.status(404).json({ error: 'Event enquiry not found or not assigned to you.' });
      return;
    }

    const idempotencyKey = body.idempotencyKey
      ? String(body.idempotencyKey)
      : `evt-${enquiry.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const { data: existingBooking } = await req.supabaseUser
      .from('event_bookings')
      .select('id')
      .eq('enquiry_id', enquiry.id)
      .maybeSingle();

    const svc = createSupabaseServiceClient();
    const proofMediaId = body.proofMediaId ? String(body.proofMediaId).trim() : null;
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const paymentId = uuidRe.test(String(body.paymentId || '')) ? String(body.paymentId) : undefined;
    let proofSignedUrl = null;
    let verifiedProofName = body.proofName ? String(body.proofName) : null;

    if (!proofMediaId || !uuidRe.test(proofMediaId)) {
      res.status(400).json({ error: 'Payment proof upload (proofMediaId) is required.' });
      return;
    }

    if (svc) {
      const { data: asset } = await svc
        .from('media_assets')
        .select('id, bucket_name, storage_path, file_name, entity_type')
        .eq('id', proofMediaId)
        .eq('entity_type', 'payment_proof')
        .maybeSingle();
      if (!asset) {
        res.status(400).json({ error: 'Uploaded payment proof metadata not found in media_assets.' });
        return;
      }
      const dir = asset.storage_path.slice(0, asset.storage_path.lastIndexOf('/'));
      const base = asset.storage_path.slice(asset.storage_path.lastIndexOf('/') + 1);
      const { data: listed } = await svc.storage.from(asset.bucket_name).list(dir, { search: base, limit: 1 });
      if (!listed || !listed.some((f) => f.name === base)) {
        res.status(400).json({ error: 'Uploaded payment proof file not found in Storage.' });
        return;
      }
      verifiedProofName = asset.file_name || verifiedProofName;
      const { data: signed } = await svc.storage.from(asset.bucket_name).createSignedUrl(asset.storage_path, 120);
      proofSignedUrl = signed?.signedUrl || null;
    }

    const paymentPayload = {
      transaction_ref: transactionRef,
      customer_id: enquiry.customer_id,
      enquiry_id: enquiry.id,
      booking_id: existingBooking?.id || null,
      proof_media_id: proofMediaId,
      payment_purpose: paymentType === 'final' ? 'booking_balance' : 'booking_advance',
      payment_type: paymentType,
      provider: 'pending_gateway',
      method: normalizedMethod,
      amount: Number(amountNum.toFixed(2)),
      currency: 'INR',
      status: 'Pending',
      verification_status: 'Pending',
      payment_date: paymentDate,
      recorded_by: req.user.id,
      metadata: {
        totalPackageAmount: totalPackageAmount || Number(enquiry.budget_amount || 0),
        advanceRequired: advanceRequired || 0,
        proofName: verifiedProofName,
        remarks: body.remarks ? String(body.remarks) : null,
      },
    };

    const dbClient = svc || req.supabaseUser;
    let existingPayment = null;
    let safeInsertId = paymentId;
    if (paymentId) {
      const { data: found } = await dbClient
        .from('payment_transactions')
        .select('id, enquiry_id, status, verification_status')
        .eq('id', paymentId)
        .maybeSingle();
      if (found) {
        if (found.enquiry_id === enquiry.id) {
          existingPayment = found;
        } else {
          // Do not collide with a paymentId belonging to another enquiry
          safeInsertId = undefined;
        }
      }
    }

    // Prevent accumulating duplicate advance/final rows when RM edits an existing payment
    if (!existingPayment) {
      const { data: byType } = await dbClient
        .from('payment_transactions')
        .select('id, status, verification_status')
        .eq('enquiry_id', enquiry.id)
        .eq('payment_type', paymentType)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (byType) {
        existingPayment = byType;
      }
    }

    const updatePayload = existingPayment
      ? {
          ...paymentPayload,
          // Preserve Captured/Verified status so PostgreSQL transition trigger does not reject Captured -> Pending
          status: existingPayment.status === 'Captured' ? 'Captured' : paymentPayload.status,
          verification_status:
            existingPayment.status === 'Captured' || existingPayment.verification_status === 'Verified'
              ? existingPayment.verification_status
              : paymentPayload.verification_status,
        }
      : paymentPayload;

    const { data: inserted, error: insErr } = existingPayment
      ? await dbClient
          .from('payment_transactions')
          .update(updatePayload)
          .eq('id', existingPayment.id)
          .select('*')
          .single()
      : await dbClient
          .from('payment_transactions')
          .insert({
            ...(safeInsertId ? { id: safeInsertId } : {}),
            idempotency_key: idempotencyKey,
            ...paymentPayload,
          })
          .select('*')
          .single();

    if (insErr) {
      console.error('[rm-server] POST /api/rm/event-enquiries/:id/payments error:', insErr.message);
      res.status(400).json({ error: insErr.message || 'Unable to save payment transaction.' });
      return;
    }

    // Keep event_bookings amounts synchronized with the saved payment_transactions
    if (existingBooking?.id) {
      const { data: allEnqTxns } = await dbClient
        .from('payment_transactions')
        .select('amount, payment_type, payment_purpose, verification_status, status, created_at')
        .eq('enquiry_id', enquiry.id)
        .order('created_at', { ascending: false });
      const active = (allEnqTxns || []).filter((t) => t.verification_status !== 'Rejected' && t.status !== 'Failed');
      const advIdx = active.findIndex((t) => !['final', 'partial'].includes(t.payment_type) && t.payment_purpose !== 'booking_balance');
      const balIdx = active.findIndex((t) => ['final', 'partial'].includes(t.payment_type) || t.payment_purpose === 'booking_balance');
      const latestAdv = advIdx >= 0 ? active[advIdx] : null;
      const latestBal = balIdx >= 0 && (advIdx === -1 || balIdx < advIdx) ? active[balIdx] : null;
      const advAmt = latestAdv ? Number(latestAdv.amount || 0) : 0;
      const balPaidAmt = latestBal ? Number(latestBal.amount || 0) : 0;
      const pkgAmt = Number(totalPackageAmount || enquiry.budget_amount || 0);
      const bkgPatch = {
        advance_amount: advAmt,
        ...(pkgAmt > 0 ? { total_package_amount: pkgAmt, balance_due: Math.max(0, pkgAmt - (advAmt + balPaidAmt)) } : {}),
      };
      await dbClient.from('event_bookings').update(bkgPatch).eq('id', existingBooking.id);
    }

    if (svc) {
      await svc.from('audit_logs').insert({
        actor_id: req.user.id,
        actor_role: 'rm',
        action: 'PAYMENT_RECORDED_PENDING',
        table_name: 'payment_transactions',
        record_id: inserted.id,
        new_data: {
          enquiryId: enquiry.id,
          transactionRef,
          amount: inserted.amount,
          method: normalizedMethod,
          paymentType,
          proofMediaId,
        },
      }).catch(() => {});
    }

    res.status(201).json({ ok: true, transaction: { ...inserted, proofSignedUrl, proofFileName: verifiedProofName } });
  });

  router.patch('/api/rm/payment-transactions/:id/verify', ...rmAuth, async (req, res) => {
    const txnId = req.params.id;
    const { action = 'verify', rejectionReason = '' } = req.body || {};
    if (!['verify', 'reject'].includes(action)) {
      res.status(400).json({ error: 'action must be verify or reject.' });
      return;
    }
    if (action === 'reject' && !String(rejectionReason).trim()) {
      res.status(400).json({ error: 'Rejection reason is required.' });
      return;
    }

    const { data: existing, error: findErr } = await req.supabaseUser
      .from('payment_transactions')
      .select('*')
      .eq('id', txnId)
      .maybeSingle();

    if (findErr || !existing) {
      res.status(404).json({ error: 'Payment transaction not found or unauthorized.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const patch =
      action === 'verify'
        ? {
            status: 'Captured',
            verification_status: 'Verified',
            provider: 'manual_verified',
            verified_by: req.user.id,
            verified_at: nowIso,
          }
        : {
            status: 'Failed',
            verification_status: 'Rejected',
            verified_by: req.user.id,
            verified_at: nowIso,
            metadata: {
              ...(existing.metadata || {}),
              rejectionReason: String(rejectionReason).trim(),
            },
          };

    const svc = createSupabaseServiceClient();
    const writeClient = svc || req.supabaseUser;

    const { data: updated, error: updErr } = await writeClient
      .from('payment_transactions')
      .update(patch)
      .eq('id', txnId)
      .select('*')
      .single();

    if (updErr) {
      console.error('[rm-server] PATCH /api/rm/payment-transactions/:id/verify error:', updErr.message);
      res.status(400).json({ error: updErr.message || 'Unable to update payment verification status.' });
      return;
    }

    let summary = null;
    if (existing.enquiry_id) {
      const { data: allEnqTxns } = await req.supabaseUser
        .from('payment_transactions')
        .select('amount, verification_status, status')
        .eq('enquiry_id', existing.enquiry_id);

      const verifiedAmount = (allEnqTxns || [])
        .filter((t) => t.verification_status === 'Verified' || t.status === 'Captured')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      const { data: booking } = await req.supabaseUser
        .from('event_bookings')
        .select('id, total_package_amount, verification_status')
        .eq('enquiry_id', existing.enquiry_id)
        .maybeSingle();

      const totalAmount = Number(
        booking?.total_package_amount ?? existing.metadata?.totalPackageAmount ?? 0
      );
      const remainingBalance = Math.max(Number((totalAmount - verifiedAmount).toFixed(2)), 0);
      summary = { totalAmount, verifiedAmount, remainingBalance };

      if (booking && action === 'verify') {
        await req.supabaseUser
          .from('event_bookings')
          .update({
            advance_amount: verifiedAmount,
            balance_due: remainingBalance,
            verification_status:
              booking.verification_status === 'Confirmed Booking'
                ? 'Confirmed Booking'
                : 'Payment Verified',
          })
          .eq('id', booking.id);

        if (verifiedAmount > 0) {
          const { data: stages } = await req.supabaseUser
            .from('booking_progress')
            .select('id, stage_key, completed')
            .eq('booking_id', booking.id);
          const stage1 = (stages || []).find((s) => s.stage_key === 'bookingConfirmed');
          const stage2 = (stages || []).find((s) => s.stage_key === 'advancePaid');
          if (stage1?.completed && stage2 && !stage2.completed) {
            await req.supabaseUser
              .from('booking_progress')
              .update({
                completed: true,
                completed_at: nowIso,
                verified_by: req.user.id,
              })
              .eq('id', stage2.id);
          }
        }
      }
    }

    if (svc) {
      await svc.from('audit_logs').insert({
        actor_id: req.user.id,
        actor_role: 'rm',
        action: action === 'verify' ? 'PAYMENT_VERIFIED' : 'PAYMENT_REJECTED',
        table_name: 'payment_transactions',
        record_id: updated.id,
        new_data: {
          enquiryId: existing.enquiry_id,
          bookingId: existing.booking_id,
          amount: updated.amount,
          verificationStatus: updated.verification_status,
        },
      }).catch(() => {});
    }

    res.json({ ok: true, transaction: updated, summary });
  });

  router.patch('/api/rm/payment-transactions/:id/proof', ...rmAuth, async (req, res) => {
    const txnId = req.params.id;
    const { proofMediaId = null, proofName = null } = req.body || {};
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!proofMediaId || !uuidRe.test(String(proofMediaId))) {
      res.status(400).json({ error: 'Valid proofMediaId is required.' });
      return;
    }

    const { data: existing, error: findErr } = await req.supabaseUser
      .from('payment_transactions')
      .select('id, metadata')
      .eq('id', txnId)
      .maybeSingle();

    if (findErr || !existing) {
      res.status(404).json({ error: 'Payment transaction not found or unauthorized.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    let proofSignedUrl = null;
    let finalProofName = proofName ? String(proofName) : 'payment-proof.png';
    if (svc) {
      const { data: asset } = await svc
        .from('media_assets')
        .select('id, bucket_name, storage_path, file_name')
        .eq('id', proofMediaId)
        .eq('entity_type', 'payment_proof')
        .maybeSingle();
      if (!asset) {
        res.status(400).json({ error: 'Uploaded payment proof not found in media_assets.' });
        return;
      }
      finalProofName = asset.file_name || finalProofName;
      const { data: signed } = await svc.storage.from(asset.bucket_name).createSignedUrl(asset.storage_path, 120);
      proofSignedUrl = signed?.signedUrl || null;
    }

    const nextMeta = { ...(existing.metadata || {}), proofName: finalProofName };
    delete nextMeta.proofDataUrl;

    const writeClient = svc || req.supabaseUser;
    const { data: updated, error: updErr } = await writeClient
      .from('payment_transactions')
      .update({
        proof_media_id: proofMediaId,
        metadata: nextMeta,
      })
      .eq('id', txnId)
      .select('*')
      .single();

    if (updErr) {
      res.status(400).json({ error: updErr.message || 'Unable to update screenshot.' });
      return;
    }

    res.json({ ok: true, transaction: { ...updated, proofSignedUrl, proofFileName: finalProofName } });
  });

  return router;
}
