import express from 'express';
import { createSupabaseServiceClient, createSupabaseUserClient } from '../shared/supabase.js';
import { requireAuth, requireRole } from '../shared/authMiddleware.js';
import { generateAndStoreEventEBillPdf, generateAndStoreQuotationPdf } from '../shared/pdfStorage.js';

export function createAdminEventRouter() {
  const router = express.Router();

  // Public active event categories
  router.get('/api/events/categories', async (_req, res) => {
    const anon = createSupabaseUserClient();
    if (!anon) {
      res.status(503).json({ error: 'Supabase client is not configured.' });
      return;
    }
    const { data, error } = await anon
      .from('event_categories')
      .select('id, slug, name, description, image_url, services_catalog, is_active, sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error) {
      res.status(500).json({ error: 'Failed to load event categories.' });
      return;
    }
    res.json({ ok: true, categories: data || [] });
  });

  // Customer event enquiry submission (customer_id derived strictly from verified JWT)
  router.post('/api/events/enquiries', requireAuth, async (req, res) => {
    const body = req.body || {};
    const customerName = String(body.customerName || req.user.fullName || '').trim();
    const phone = String(body.phone || '').trim();
    const eventType = String(body.eventType || '').trim();
    const email = String(req.user.email || body.email || '').trim().toLowerCase();

    if (!customerName || !phone || !eventType || !email) {
      res.status(400).json({ error: 'customerName, phone, email, and eventType are required.' });
      return;
    }

    const eventDate = body.eventDate ? String(body.eventDate).slice(0, 10) : null;
    if (eventDate && Number.isNaN(Date.parse(eventDate))) {
      res.status(400).json({ error: 'Invalid eventDate format.' });
      return;
    }

    const allowedPackages = ['budget', 'premium', 'elite', 'luxury'];
    const packageType = allowedPackages.includes(body.packageType) ? body.packageType : null;
    const guestCount = body.guestCount != null ? Number(body.guestCount) : null;
    const budgetAmount = body.budgetAmount != null ? Number(body.budgetAmount) : null;
    if ((guestCount !== null && (Number.isNaN(guestCount) || guestCount < 0)) ||
        (budgetAmount !== null && (Number.isNaN(budgetAmount) || budgetAmount < 0))) {
      res.status(400).json({ error: 'guestCount and budgetAmount must be non-negative numbers.' });
      return;
    }

    try {
      // Duplicate submission guard (same customer, eventType, eventDate within last 30s)
      const cutoff = new Date(Date.now() - 30_000).toISOString();
      const { data: recent } = await req.supabaseUser
        .from('event_enquiries')
        .select('id, enquiry_number')
        .eq('customer_id', req.user.id)
        .eq('event_type', eventType)
        .gte('created_at', cutoff)
        .limit(1);

      if (recent && recent.length > 0) {
        res.status(409).json({
          error: 'Duplicate enquiry submission detected.',
          enquiry: recent[0],
        });
        return;
      }

      let venueId = null;
      const venueName = body.venue ? String(body.venue).trim() : '';
      const city = body.city ? String(body.city).trim() : '';
      if (venueName || city) {
        const svc = createSupabaseServiceClient();
        if (svc) {
          const { data: vRow } = await svc
            .from('event_venues')
            .insert({ name: venueName || city, city: city || 'TBD' })
            .select('id')
            .single();
          venueId = vRow?.id || null;
        }
      }

      const enquiryNumber = `ENQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const { data: inserted, error: insErr } = await req.supabaseUser
        .from('event_enquiries')
        .insert({
          enquiry_number: enquiryNumber,
          customer_id: req.user.id,
          venue_id: venueId,
          customer_name: customerName,
          email,
          phone,
          city: city || null,
          event_type: eventType,
          event_date: eventDate,
          venue_name: venueName || null,
          guest_count: guestCount,
          package_type: packageType,
          budget_tier: body.budgetTier ? String(body.budgetTier) : null,
          budget_amount: budgetAmount,
          selected_services: Array.isArray(body.selectedServices) ? body.selectedServices : [],
          selected_features: Array.isArray(body.selectedFeatures) ? body.selectedFeatures : [],
          preferred_contact_time: body.preferredContactTime ? String(body.preferredContactTime) : null,
          special_instructions: body.specialInstructions ? String(body.specialInstructions) : null,
          special_requirements: body.specialRequirements ? String(body.specialRequirements) : null,
          status: 'New',
          priority: 'Medium',
          source: 'm9-booking',
        })
        .select('*')
        .single();

      if (insErr) {
        res.status(400).json({ error: insErr.message || 'Unable to submit event enquiry.' });
        return;
      }

      res.status(201).json({ ok: true, enquiry: inserted });
    } catch {
      res.status(500).json({ error: 'Internal error creating event enquiry.' });
    }
  });

  // Customer own enquiries
  router.get('/api/customer/event-enquiries', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('event_enquiries')
      .select('id, enquiry_number, customer_name, event_type, event_date, venue_name, city, package_type, budget_tier, budget_amount, selected_services, selected_features, special_requirements, status, received_date, created_at')
      .eq('customer_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load enquiries.' });
      return;
    }
    res.json({ ok: true, enquiries: data || [] });
  });

  router.get('/api/customer/event-enquiries/:id', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('event_enquiries')
      .select('id, enquiry_number, customer_name, event_type, event_date, venue_name, city, package_type, budget_tier, budget_amount, selected_services, selected_features, special_requirements, status, received_date, created_at')
      .eq('id', req.params.id)
      .eq('customer_id', req.user.id)
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: 'Failed to load enquiry.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true, enquiry: data });
  });

  // Customer non-draft quotations
  router.get('/api/customer/quotations', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('quotations')
      .select('id, quotation_number, enquiry_id, title, category, status, subtotal_amount, discount_amount, tax_amount, total_amount, currency, valid_until, notes, terms, sent_at, viewed_at, approved_at, quotation_items(id, item_name, description, quantity, unit_price, total_price, sort_order)')
      .eq('customer_id', req.user.id)
      .neq('status', 'Draft')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load quotations.' });
      return;
    }
    res.json({ ok: true, quotations: data || [] });
  });

  router.patch('/api/customer/quotations/:id/respond', requireAuth, async (req, res) => {
    const status = String(req.body?.status || '').trim();
    if (!['Viewed', 'Approved', 'Rejected'].includes(status)) {
      res.status(400).json({ error: 'Status must be Viewed, Approved, or Rejected.' });
      return;
    }

    const patch = {
      status,
      ...(status === 'Viewed' ? { viewed_at: new Date().toISOString() } : {}),
      ...(status === 'Approved' ? { approved_at: new Date().toISOString() } : {}),
    };

    const { data, error } = await req.supabaseUser
      .from('quotations')
      .update(patch)
      .eq('id', req.params.id)
      .eq('customer_id', req.user.id)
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
    res.json({ ok: true, quotation: data });
  });

  // Customer own event bookings & 8-stage progress
  router.get('/api/customer/event-bookings', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('event_bookings')
      .select('id, booking_number, enquiry_id, quotation_id, title, event_type, event_date, venue_name, total_package_amount, advance_amount, balance_due, currency, verification_status, status, confirmed_at, completed_at, customer_rating, customer_review, reviewed_at, booking_progress(id, stage_key, stage_label, stage_order, completed, delayed, completed_at, remarks), payment_transactions(id, transaction_ref, amount, method, payment_type, payment_date, verification_status, status, verified_at, created_at)')
      .eq('customer_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load bookings.' });
      return;
    }
    res.json({ ok: true, bookings: data || [] });
  });

  // Customer: submit rating & comment for their event booking
  router.post('/api/customer/event-bookings/:id/review', requireAuth, async (req, res) => {
    const rating = Number(req.body?.rating);
    const review = String(req.body?.review ?? req.body?.comment ?? '').trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
      return;
    }

    const { data: ownedBooking, error: findErr } = await req.supabaseUser
      .from('event_bookings')
      .select('id, customer_id')
      .eq('id', req.params.id)
      .eq('customer_id', req.user.id)
      .maybeSingle();

    if (findErr || !ownedBooking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    if (!svc) {
      res.status(503).json({ error: 'Database service client is not configured.' });
      return;
    }

    const { data: updated, error: updErr } = await svc
      .from('event_bookings')
      .update({
        customer_rating: rating,
        customer_review: review || null,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', ownedBooking.id)
      .select('id, customer_rating, customer_review, reviewed_at')
      .single();

    if (updErr) {
      res.status(400).json({ error: updErr.message || 'Unable to save review. Ensure latest database migration is applied.' });
      return;
    }

    res.json({ ok: true, review: updated });
  });

  router.get('/api/customer/event-bookings/:id', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('event_bookings')
      .select('id, booking_number, enquiry_id, quotation_id, title, event_type, event_date, venue_name, total_package_amount, advance_amount, balance_due, currency, verification_status, status, confirmed_at, completed_at')
      .eq('id', req.params.id)
      .eq('customer_id', req.user.id)
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: 'Failed to load booking.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }
    res.json({ ok: true, booking: data });
  });

  router.get('/api/customer/event-bookings/:id/progress', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('booking_progress')
      .select('id, booking_id, stage_key, stage_label, stage_order, completed, delayed, completed_at, remarks')
      .eq('booking_id', req.params.id)
      .order('stage_order', { ascending: true });

    if (error) {
      res.status(500).json({ error: 'Failed to load booking progress.' });
      return;
    }
    res.json({ ok: true, progress: data || [] });
  });

  // Customer: download quotation PDF (persisted in Supabase Storage `quotation-docs` & `media_assets`)
  router.get('/api/customer/quotations/:id/pdf', requireAuth, async (req, res) => {
    const { data: qRow, error: qErr } = await req.supabaseUser
      .from('quotations')
      .select('id, status')
      .eq('id', req.params.id)
      .eq('customer_id', req.user.id)
      .neq('status', 'Draft')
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

  // Customer: download Event E-Bill PDF (persisted in Supabase Storage `delivery-files` & `media_assets`)
  router.get('/api/customer/event-enquiries/:id/ebill', requireAuth, async (req, res) => {
    const result = await generateAndStoreEventEBillPdf({
      enquiryId: req.params.id,
      customerId: req.user.id,
    });

    if (result.error || !result.pdfBuffer) {
      res.status(result.status || 500).json({ error: result.error || 'Failed to generate Event E-Bill PDF.' });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
    res.send(result.pdfBuffer);
  });

  // Admin: list all enquiries + active RM assignments
  router.get('/api/admin/event-enquiries', requireAuth, requireRole('admin'), async (req, res) => {
    const { data: enquiries, error } = await req.supabaseUser
      .from('event_enquiries')
      .select('id, enquiry_number, customer_id, customer_name, email, phone, city, event_type, event_date, venue_name, budget_tier, budget_amount, special_requirements, status, created_at, rm_assignments(id, rm_user_id, region, admin_note, is_active, assigned_at)')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load event enquiries.' });
      return;
    }

    const rmIds = [
      ...new Set(
        (enquiries || [])
          .flatMap((e) => (e.rm_assignments || []).filter((a) => a.is_active).map((a) => a.rm_user_id))
          .filter(Boolean)
      ),
    ];

    let rmMap = {};
    if (rmIds.length > 0) {
      const { data: rmProfiles } = await req.supabaseUser
        .from('profiles')
        .select('id, full_name, email, region')
        .in('id', rmIds);
      for (const p of rmProfiles || []) rmMap[p.id] = p;
    }

    const enriched = (enquiries || []).map((e) => {
      const active = (e.rm_assignments || []).find((a) => a.is_active) || null;
      const rmProf = active ? rmMap[active.rm_user_id] : null;
      return {
        ...e,
        assignedRm: active
          ? {
              id: active.rm_user_id,
              name: rmProf?.full_name || 'Assigned RM',
              email: rmProf?.email || '',
              region: active.region || rmProf?.region || '',
              assignedAt: active.assigned_at,
              note: active.admin_note || '',
            }
          : null,
      };
    });

    res.json({ ok: true, enquiries: enriched });
  });

  router.get('/api/admin/event-enquiries/:id', requireAuth, requireRole('admin'), async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('event_enquiries')
      .select('*, rm_assignments(id, rm_user_id, region, admin_note, is_active, assigned_at)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: 'Failed to load enquiry.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true, enquiry: data });
  });

  // Admin: list active Relationship Managers
  router.get('/api/admin/rms', requireAuth, requireRole('admin'), async (_req, res) => {
    const svc = createSupabaseServiceClient();
    const client = svc || _req.supabaseUser;
    const { data: roleRows, error: rErr } = await client
      .from('user_roles')
      .select('user_id')
      .eq('role', 'rm')
      .eq('is_active', true);

    if (rErr) {
      res.status(500).json({ error: 'Failed to load RM roles.' });
      return;
    }
    const ids = [...new Set((roleRows || []).map((r) => r.user_id))];
    if (ids.length === 0) {
      res.json({ ok: true, rms: [] });
      return;
    }

    const { data: profiles, error: pErr } = await client
      .from('profiles')
      .select('id, full_name, email, phone, region, branch, availability_status')
      .in('id', ids)
      .neq('availability_status', 'Inactive');

    if (pErr) {
      res.status(500).json({ error: 'Failed to load RM profiles.' });
      return;
    }
    res.json({ ok: true, rms: profiles || [] });
  });

  // Admin: manually assign or reassign an RM to an enquiry
  router.post('/api/admin/event-enquiries/:id/assign-rm', requireAuth, requireRole('admin'), async (req, res) => {
    const enquiryId = req.params.id;
    const { rmUserId, region = null, adminNote = null } = req.body || {};
    if (!rmUserId) {
      res.status(400).json({ error: 'rmUserId is required.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    const roleChecker = svc || req.supabaseUser;

    // Validate RM role and active status
    const [{ data: rmRole }, { data: rmProfile }] = await Promise.all([
      roleChecker
        .from('user_roles')
        .select('user_id')
        .eq('user_id', rmUserId)
        .eq('role', 'rm')
        .eq('is_active', true)
        .maybeSingle(),
      roleChecker
        .from('profiles')
        .select('id, full_name, availability_status, region')
        .eq('id', rmUserId)
        .maybeSingle(),
    ]);

    if (!rmRole || !rmProfile || rmProfile.availability_status === 'Inactive') {
      res.status(400).json({ error: 'Selected user is not an active Relationship Manager.' });
      return;
    }

    const { data: enquiry, error: enqErr } = await req.supabaseUser
      .from('event_enquiries')
      .select('id, enquiry_number, status')
      .eq('id', enquiryId)
      .maybeSingle();

    if (enqErr || !enquiry) {
      res.status(404).json({ error: 'Event enquiry not found.' });
      return;
    }

    // Deactivate prior active assignments so previous RM loses access immediately
    await req.supabaseUser
      .from('rm_assignments')
      .update({ is_active: false, unassigned_at: new Date().toISOString() })
      .eq('enquiry_id', enquiryId)
      .eq('is_active', true);

    const { data: assignment, error: assignErr } = await req.supabaseUser
      .from('rm_assignments')
      .insert({
        enquiry_id: enquiryId,
        rm_user_id: rmUserId,
        assigned_by: req.user.id,
        region: region || rmProfile.region || null,
        admin_note: adminNote,
        is_active: true,
      })
      .select('*')
      .single();

    if (assignErr) {
      res.status(400).json({ error: assignErr.message || 'Unable to assign RM.' });
      return;
    }

    if (svc) {
      await Promise.all([
        svc.from('notifications').insert({
          recipient_id: rmUserId,
          recipient_role: 'rm',
          title: `New Enquiry Assigned (${enquiry.enquiry_number})`,
          message: adminNote || 'Admin assigned a new event enquiry to you.',
          route: '/enquiries',
          entity_type: 'event_enquiry',
          entity_id: enquiryId,
        }),
        svc.from('audit_logs').insert({
          actor_id: req.user.id,
          actor_role: 'admin',
          action: 'RM_ASSIGNED',
          table_name: 'rm_assignments',
          record_id: assignment.id,
          new_data: { enquiryId, rmUserId, region: assignment.region },
        }),
      ]);
    }

    res.status(201).json({ ok: true, assignment });
  });

  // Admin: bookings & live event metrics
  router.get('/api/admin/event-bookings', requireAuth, requireRole('admin'), async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('event_bookings')
      .select('*, booking_progress(stage_key, stage_label, stage_order, completed, delayed, completed_at), payment_transactions(id, transaction_ref, amount, method, payment_type, payment_date, verification_status, status, verified_at)')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load event bookings.' });
      return;
    }
    res.json({ ok: true, bookings: data || [] });
  });

  // Admin: view or download Event E-Bill PDF for any booking
  router.get('/api/admin/event-bookings/:id/ebill', requireAuth, requireRole('admin'), async (req, res) => {
    const { data: booking, error: bErr } = await req.supabaseUser
      .from('event_bookings')
      .select('id, enquiry_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (bErr || !booking?.enquiry_id) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    const result = await generateAndStoreEventEBillPdf({ enquiryId: booking.enquiry_id });
    if (result.error || !result.pdfBuffer) {
      res.status(result.status || 500).json({ error: result.error || 'Failed to generate E-Bill PDF.' });
      return;
    }

    const isInline = String(req.query?.inline || '') === '1';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${isInline ? 'inline' : 'attachment'}; filename="${result.fileName}"`
    );
    res.send(result.pdfBuffer);
  });

  router.get('/api/admin/event-metrics', requireAuth, requireRole('admin'), async (req, res) => {
    const [{ data: enquiries }, { data: assignments }, { data: quotations }, { data: bookings }, { data: txns }] =
      await Promise.all([
        req.supabaseUser.from('event_enquiries').select('id, status, event_date'),
        req.supabaseUser.from('rm_assignments').select('enquiry_id, rm_user_id, is_active').eq('is_active', true),
        req.supabaseUser.from('quotations').select('id, status'),
        req.supabaseUser.from('event_bookings').select('id, enquiry_id, status, event_date, total_package_amount, advance_amount'),
        req.supabaseUser
          .from('payment_transactions')
          .select('enquiry_id, amount, payment_type, payment_purpose, verification_status, status, created_at')
          .order('created_at', { ascending: false }),
      ]);

    const activeEnqSet = new Set((assignments || []).map((a) => a.enquiry_id));
    const totalEnquiries = (enquiries || []).length;
    const newEnquiries = (enquiries || []).filter((e) => e.status === 'New').length;
    const unassignedEnquiries = (enquiries || []).filter((e) => !activeEnqSet.has(e.id)).length;
    const assignedEnquiries = activeEnqSet.size;
    const pendingQuotations = (quotations || []).filter((q) => ['Draft', 'Sent', 'Viewed'].includes(q.status)).length;
    const totalBookings = (bookings || []).length;
    const confirmedBookings = (bookings || []).filter((b) => b.status === 'Confirmed').length;
    const activeBookings = (bookings || []).filter((b) => ['Confirmed', 'In Progress'].includes(b.status)).length;
    const completedBookings = (bookings || []).filter((b) => b.status === 'Completed').length;

    const txnsByEnq = new Map();
    for (const t of txns || []) {
      if (t.verification_status !== 'Verified' && t.status !== 'Captured') continue;
      if (!t.enquiry_id) continue;
      const arr = txnsByEnq.get(t.enquiry_id) || [];
      arr.push(t);
      txnsByEnq.set(t.enquiry_id, arr);
    }

    const bookingByEnq = new Map((bookings || []).map((b) => [b.enquiry_id, b]));
    const allEnqIds = new Set([...txnsByEnq.keys(), ...bookingByEnq.keys()]);
    let eventRevenue = 0;
    for (const enqId of allEnqIds) {
      const list = txnsByEnq.get(enqId) || [];
      const b = bookingByEnq.get(enqId);
      const totalPkg = Number(b?.total_package_amount || 0);
      if (b?.status === 'Completed' && totalPkg > 0) {
        eventRevenue += totalPkg;
      } else if (list.length > 0) {
        const latestAdv = list.find((t) => !['final', 'partial'].includes(t.payment_type) && t.payment_purpose !== 'booking_balance');
        const latestBal = list.find((t) => ['final', 'partial'].includes(t.payment_type) || t.payment_purpose === 'booking_balance');
        const advAmt = latestAdv ? Number(latestAdv.amount || 0) : 0;
        const balAmt = latestBal ? Number(latestBal.amount || 0) : 0;
        const rawPaid = advAmt + balAmt;
        const fallbackPaid = b ? Number(b.advance_amount || 0) : 0;
        const effectivePaid = Math.max(rawPaid, fallbackPaid);
        eventRevenue += totalPkg > 0 ? Math.min(totalPkg, effectivePaid) : effectivePaid;
      } else if (b) {
        eventRevenue += Number(b.advance_amount || 0);
      }
    }
    const cancelledCount =
      (enquiries || []).filter((e) => e.status === 'Cancelled').length +
      (bookings || []).filter((b) => b.status === 'Cancelled').length;

    res.json({
      ok: true,
      metrics: {
        totalEnquiries,
        newEnquiries,
        unassignedEnquiries,
        assignedEnquiries,
        activeRmAssignments: assignedEnquiries,
        pendingQuotations,
        totalBookings,
        confirmedBookings,
        activeBookings,
        completedBookings,
        eventRevenue,
        cancelledCount,
      },
    });
  });

  // Admin: genuine active RM assignments joined with enquiry, RM profile, quotation, payment & 8-stage progress
  router.get('/api/admin/rm-assignments', requireAuth, requireRole('admin'), async (req, res) => {
    const { data: rows, error } = await req.supabaseUser
      .from('rm_assignments')
      .select(`
        id, enquiry_id, rm_user_id, assigned_by, region, admin_note, is_active, assigned_at,
        event_enquiries!inner(id, enquiry_number, customer_name, email, phone, city, event_type, event_date, venue_name, guest_count, package_type, budget_tier, budget_amount, special_requirements, source, status, created_at)
      `)
      .eq('is_active', true)
      .order('assigned_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load RM assignments.' });
      return;
    }

    const rmIds = [...new Set((rows || []).map((r) => r.rm_user_id).filter(Boolean))];
    const enquiryIds = [...new Set((rows || []).map((r) => r.enquiry_id).filter(Boolean))];

    const [rmProfRes, qtnRes, bkgRes, payRes] = await Promise.all([
      rmIds.length > 0
        ? req.supabaseUser
            .from('profiles')
            .select('id, full_name, email, employee_id, region, availability_status')
            .in('id', rmIds)
        : Promise.resolve({ data: [] }),
      enquiryIds.length > 0
        ? req.supabaseUser
            .from('quotations')
            .select('id, quotation_number, enquiry_id, title, total_amount, status, sent_at')
            .in('enquiry_id', enquiryIds)
            .order('created_at', { ascending: false })
        : Promise.resolve({ data: [] }),
      enquiryIds.length > 0
        ? req.supabaseUser
            .from('event_bookings')
            .select('id, booking_number, enquiry_id, title, total_package_amount, advance_amount, balance_due, verification_checklist, verification_status, status, booking_progress(stage_key, stage_label, stage_order, completed, delayed, completed_at)')
            .in('enquiry_id', enquiryIds)
        : Promise.resolve({ data: [] }),
      enquiryIds.length > 0
        ? req.supabaseUser
            .from('payment_transactions')
            .select('id, enquiry_id, booking_id, proof_media_id, transaction_ref, amount, method, payment_type, payment_date, status, verification_status, verified_at, metadata, created_at')
            .in('enquiry_id', enquiryIds)
            .order('created_at', { ascending: false })
        : Promise.resolve({ data: [] }),
    ]);

    const rmMap = {};
    for (const p of rmProfRes.data || []) rmMap[p.id] = p;

    const qtnByEnq = new Map();
    for (const q of qtnRes.data || []) {
      if (!qtnByEnq.has(q.enquiry_id)) qtnByEnq.set(q.enquiry_id, q);
    }

    const bkgByEnq = new Map();
    for (const b of bkgRes.data || []) {
      if (!bkgByEnq.has(b.enquiry_id)) bkgByEnq.set(b.enquiry_id, b);
    }

    const payByEnq = new Map();
    for (const p of payRes.data || []) {
      const arr = payByEnq.get(p.enquiry_id) || [];
      arr.push(p);
      payByEnq.set(p.enquiry_id, arr);
    }

    const proofMediaIds = [...new Set((payRes.data || []).map((p) => p.proof_media_id).filter(Boolean))];
    const proofSignedMap = new Map();
    const svc = createSupabaseServiceClient();
    if (svc && proofMediaIds.length > 0) {
      const { data: mediaRows } = await svc
        .from('media_assets')
        .select('id, bucket_name, storage_path, file_name')
        .in('id', proofMediaIds);
      await Promise.all(
        (mediaRows || []).map(async (m) => {
          const { data: signed } = await svc.storage.from(m.bucket_name).createSignedUrl(m.storage_path, 120);
          if (signed?.signedUrl) {
            proofSignedMap.set(m.id, { url: signed.signedUrl, fileName: m.file_name });
          }
        })
      );
    }

    const assignments = (rows || []).map((r) => {
      const enq = r.event_enquiries || {};
      const rm = rmMap[r.rm_user_id] || null;
      const quote = qtnByEnq.get(r.enquiry_id) || null;
      const booking = bkgByEnq.get(r.enquiry_id) || null;
      const txns = payByEnq.get(r.enquiry_id) || [];

      const totalNum =
        Number(booking?.total_package_amount) ||
        Number(quote?.total_amount) ||
        Number(txns[0]?.metadata?.totalPackageAmount) ||
        Number(enq.budget_amount) ||
        0;

      const verifiedTxns = txns.filter((t) => t.verification_status === 'Verified' || t.status === 'Captured');
      const latestAdvTxn = verifiedTxns.find((t) => t.payment_type !== 'final' && t.payment_type !== 'partial' && t.payment_purpose !== 'booking_balance');
      const latestBalTxn = verifiedTxns.find((t) => t.payment_type === 'final' || t.payment_type === 'partial' || t.payment_purpose === 'booking_balance');
      const balanceTxns = txns.filter((t) => t.payment_type === 'final' || t.payment_type === 'partial' || t.payment_purpose === 'booking_balance');

      const rawAdvNum = latestAdvTxn
        ? Number(latestAdvTxn.amount || 0)
        : Number(booking?.advance_amount || 0);
      const advNum = totalNum > 0 ? Math.min(totalNum, rawAdvNum) : rawAdvNum;
      const rawBalPaid = latestBalTxn ? Number(latestBalTxn.amount || 0) : 0;
      const isBookingDone = booking?.status === 'Completed';
      const balancePaidNum = isBookingDone && totalNum > 0 && rawBalPaid === 0 ? Math.max(totalNum - advNum, 0) : rawBalPaid;
      const rawTotalPaid = advNum + balancePaidNum;
      const totalPaidNum = isBookingDone && totalNum > 0
        ? totalNum
        : totalNum > 0
          ? Math.min(totalNum, rawTotalPaid)
          : rawTotalPaid;
      const balNum = isBookingDone ? 0 : totalNum > 0 ? Math.max(totalNum - totalPaidNum, 0) : 0;
      const latestTxn = verifiedTxns[0] || txns[0] || null;

      const progressRows = Array.isArray(booking?.booking_progress)
        ? [...booking.booking_progress].sort((a, b) => a.stage_order - b.stage_order)
        : [];

      const balancePayments = balanceTxns.map((t) => {
        const media = t.proof_media_id ? proofSignedMap.get(t.proof_media_id) : null;
        return {
          id: t.id,
          amount: `₹${Number(t.amount || 0).toLocaleString('en-IN')}`,
          method: t.method || 'UPI',
          transactionRef: t.transaction_ref || '—',
          paymentDate: t.payment_date || (t.created_at ? t.created_at.slice(0, 10) : '—'),
          status: t.verification_status || t.status || 'Pending',
          proofName: media?.fileName || t.metadata?.proofName || 'balance-proof.png',
          proofSignedUrl: media?.url || t.metadata?.proofDataUrl || '',
        };
      });

      const screenshots = txns
        .filter((t) => t.proof_media_id || t.metadata?.proofDataUrl || t.metadata?.proofName)
        .map((t) => {
          const media = t.proof_media_id ? proofSignedMap.get(t.proof_media_id) : null;
          return {
            id: t.id,
            title: media?.fileName || t.metadata?.proofName || `Payment Proof (${t.transaction_ref})`,
            type: `${(t.payment_type || 'advance').toUpperCase()} · ${t.verification_status || t.status}`,
            uploadedAt: t.payment_date || (t.created_at ? t.created_at.slice(0, 10) : ''),
            dataUrl: media?.url || t.metadata?.proofDataUrl || '',
          };
        });

      const allStagesDone =
        booking?.status === 'Completed' ||
        (progressRows.length > 0 && progressRows.every((s) => Boolean(s.completed)));

      return {
        id: r.id,
        enquiryId: r.enquiry_id,
        orderId: enq.enquiry_number || r.enquiry_id,
        customerName: enq.customer_name || 'Customer',
        email: enq.email || '',
        phone: enq.phone || '',
        city: enq.city || '',
        guests: enq.guest_count ?? null,
        source: enq.source || 'Website',
        eventType: enq.event_type || 'Event',
        eventDate: enq.event_date || '',
        venue: enq.venue_name || '',
        packageType: quote?.title || enq.package_type || '',
        budget: totalNum > 0 ? `₹${totalNum.toLocaleString('en-IN')}` : enq.budget_tier || 'Pending',
        notes: enq.special_requirements || '',
        enquiryStatus: enq.status || 'New',
        assignedAt: r.assigned_at,
        adminNote: r.admin_note || '',
        isCompleted: allStagesDone,
        bookingProgress: progressRows.map((p) => ({
          id: p.stage_key,
          label: p.stage_label,
          done: Boolean(p.completed),
        })),
        balancePayments,
        payment: {
          totalAmount: totalNum > 0 ? `₹${totalNum.toLocaleString('en-IN')}` : enq.budget_tier || 'Pending',
          advancePaid: `₹${advNum.toLocaleString('en-IN')}`,
          totalPaid: `₹${totalPaidNum.toLocaleString('en-IN')}`,
          balanceReceived: balNum === 0 && totalPaidNum > 0,
          balanceReceivedAmount: balancePaidNum > 0 ? `₹${balancePaidNum.toLocaleString('en-IN')}` : '₹0',
          balanceDue: totalNum > 0 ? `₹${balNum.toLocaleString('en-IN')}` : enq.budget_tier || 'Pending',
          method: latestTxn?.method || 'Manual / Studio',
          transactionId: latestTxn?.transaction_ref || 'Pending',
          paymentStatus: latestTxn?.verification_status || booking?.verification_status || 'Pending',
        },
        screenshots,
        assignedRm: {
          id: r.rm_user_id,
          name: rm?.full_name || rm?.email || 'Assigned RM',
          email: rm?.email || '',
          employeeId: rm?.employee_id || '',
          region: r.region || rm?.region || 'General',
        },
      };
    });

    res.json({ ok: true, assignments });
  });

  // Admin: genuine RM tasks from rm_tasks
  router.get('/api/admin/rm-tasks', requireAuth, requireRole('admin'), async (req, res) => {
    const { data: tasks, error } = await req.supabaseUser
      .from('rm_tasks')
      .select('id, rm_user_id, enquiry_id, booking_id, title, description, priority, due_date, due_label, is_completed, completed_at, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load RM tasks.' });
      return;
    }
    res.json({ ok: true, tasks: tasks || [] });
  });

  // Admin: event categories / services CRUD
  router.get('/api/admin/event-categories', requireAuth, requireRole('admin'), async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('event_categories')
      .select('id, slug, name, description, image_url, is_active, sort_order, created_at, updated_at')
      .order('sort_order', { ascending: true });
    if (error) {
      res.status(500).json({ error: 'Failed to load event categories.' });
      return;
    }
    res.json({ ok: true, categories: data || [] });
  });

  router.post('/api/admin/event-categories', requireAuth, requireRole('admin'), async (req, res) => {
    const name = String(req.body?.name || '').trim();
    if (!name) {
      res.status(400).json({ error: 'Service / category name is required.' });
      return;
    }
    const slug =
      String(req.body?.slug || '').trim().toLowerCase() ||
      `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now().toString(36)}`;
    const isActive = req.body?.isActive !== false;
    const { data, error } = await req.supabaseUser
      .from('event_categories')
      .insert({
        slug,
        name,
        description: req.body?.description ? String(req.body.description).trim() : null,
        image_url: req.body?.imageUrl ? String(req.body.imageUrl).trim() : null,
        is_active: isActive,
      })
      .select('*')
      .single();
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to create event service.' });
      return;
    }
    res.status(201).json({ ok: true, category: data });
  });

  router.patch('/api/admin/event-categories/:id', requireAuth, requireRole('admin'), async (req, res) => {
    const patch = {};
    if (req.body?.name !== undefined) patch.name = String(req.body.name).trim();
    if (req.body?.description !== undefined) patch.description = req.body.description ? String(req.body.description).trim() : null;
    if (req.body?.imageUrl !== undefined) patch.image_url = req.body.imageUrl ? String(req.body.imageUrl).trim() : null;
    if (req.body?.isActive !== undefined) patch.is_active = Boolean(req.body.isActive);
    if (Object.keys(patch).length === 0) {
      res.status(400).json({ error: 'No valid event service fields provided.' });
      return;
    }
    const { data, error } = await req.supabaseUser
      .from('event_categories')
      .update(patch)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update event service.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Event service not found.' });
      return;
    }
    res.json({ ok: true, category: data });
  });

  return router;
}
