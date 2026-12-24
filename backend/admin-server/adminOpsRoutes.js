import express from 'express';
import { createSupabaseServiceClient } from '../shared/supabase.js';
import { requireAuth, requireRole } from '../shared/authMiddleware.js';

export function createAdminOpsRouter() {
  const router = express.Router();
  const adminOnly = [requireAuth, requireRole('admin')];

  // ---------------- Support Tickets ----------------
  router.get('/api/admin/support-tickets', ...adminOnly, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('support_tickets')
      .select('id, ticket_number, customer_id, assigned_to, subject, message, status, priority, resolved_at, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load support tickets.' });
      return;
    }

    const userIds = [...new Set((data || []).flatMap((t) => [t.customer_id, t.assigned_to]).filter(Boolean))];
    let userMap = {};
    if (userIds.length > 0) {
      const { data: profs } = await req.supabaseUser
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds);
      for (const p of profs || []) userMap[p.id] = p;
    }

    const tickets = (data || []).map((t) => ({
      ...t,
      customerName: userMap[t.customer_id]?.full_name || userMap[t.customer_id]?.email || 'Customer',
      assignedToName: t.assigned_to ? (userMap[t.assigned_to]?.full_name || userMap[t.assigned_to]?.email || 'Assigned') : 'Unassigned',
    }));
    res.json({ ok: true, tickets });
  });

  router.patch('/api/admin/support-tickets/:id', ...adminOnly, async (req, res) => {
    const allowedStatuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
    const allowedPriorities = ['Low', 'Medium', 'High'];
    const patch = {};
    if (req.body?.status && allowedStatuses.includes(req.body.status)) {
      patch.status = req.body.status;
      if (['Resolved', 'Closed'].includes(req.body.status)) {
        patch.resolved_at = new Date().toISOString();
      }
    }
    if (req.body?.priority && allowedPriorities.includes(req.body.priority)) {
      patch.priority = req.body.priority;
    }
    if (req.body?.assignedTo !== undefined) {
      patch.assigned_to = req.body.assignedTo || null;
    }
    if (Object.keys(patch).length === 0) {
      res.status(400).json({ error: 'No valid support ticket updates provided.' });
      return;
    }

    const { data, error } = await req.supabaseUser
      .from('support_tickets')
      .update(patch)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update support ticket.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Support ticket not found.' });
      return;
    }
    res.json({ ok: true, ticket: data });
  });

  // ---------------- Admin Notifications ----------------
  router.get('/api/admin/notifications', ...adminOnly, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('notifications')
      .select('id, recipient_id, recipient_role, title, message, route, entity_type, entity_id, is_read, read_at, created_at')
      .or(`recipient_id.eq.${req.user.id},recipient_role.eq.admin`)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      res.status(500).json({ error: 'Failed to load notifications.' });
      return;
    }
    res.json({ ok: true, notifications: data || [] });
  });

  router.patch('/api/admin/notifications/:id/read', ...adminOnly, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select('id, is_read, read_at')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: 'Unable to mark notification as read.' });
      return;
    }
    res.json({ ok: true, notification: data });
  });

  // ---------------- Activity Logs (audit_logs + status_history) ----------------
  router.get('/api/admin/activity-logs', ...adminOnly, async (req, res) => {
    const [{ data: auditRows, error: aErr }, { data: statusRows, error: sErr }] = await Promise.all([
      req.supabaseUser
        .from('audit_logs')
        .select('id, actor_id, actor_role, action, table_name, record_id, new_data, created_at')
        .order('created_at', { ascending: false })
        .limit(80),
      req.supabaseUser
        .from('status_history')
        .select('id, entity_type, entity_id, from_status, to_status, changed_by, actor_role, reason, metadata, created_at')
        .order('created_at', { ascending: false })
        .limit(80),
    ]);

    if (aErr && sErr) {
      res.status(500).json({ error: 'Failed to load activity logs.' });
      return;
    }

    const actorIds = [
      ...new Set([
        ...(auditRows || []).map((l) => l.actor_id),
        ...(statusRows || []).map((s) => s.changed_by),
      ].filter(Boolean)),
    ];
    let actorMap = {};
    if (actorIds.length > 0) {
      const { data: profs } = await req.supabaseUser
        .from('profiles')
        .select('id, full_name, email, employee_id')
        .in('id', actorIds);
      for (const p of profs || []) actorMap[p.id] = p;
    }

    const normalizedAudit = (auditRows || []).map((l) => ({
      ...l,
      actorName: actorMap[l.actor_id]?.full_name || actorMap[l.actor_id]?.email || 'System',
      actorEmployeeId: actorMap[l.actor_id]?.employee_id || '',
    }));

    const normalizedStatus = (statusRows || []).map((s) => ({
      id: `sh-${s.id}`,
      actor_id: s.changed_by,
      actor_role: s.actor_role || 'system',
      action: `STATUS: ${s.from_status || 'Initial'} -> ${s.to_status}`,
      table_name: s.entity_type,
      record_id: s.entity_id,
      new_data: { reason: s.reason || null, ...(s.metadata || {}) },
      created_at: s.created_at,
      actorName: actorMap[s.changed_by]?.full_name || actorMap[s.changed_by]?.email || 'System',
      actorEmployeeId: actorMap[s.changed_by]?.employee_id || '',
    }));

    const logs = [...normalizedAudit, ...normalizedStatus].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );
    res.json({ ok: true, logs });
  });

  // ---------------- Analytics & Reports ----------------
  router.get('/api/admin/analytics', ...adminOnly, async (req, res) => {
    const [{ data: enquiries }, { data: bookings }, { data: orders }, { data: tasks }] = await Promise.all([
      req.supabaseUser.from('event_enquiries').select('id, event_type, status, created_at'),
      req.supabaseUser.from('event_bookings').select('id, status, total_package_amount, created_at'),
      req.supabaseUser.from('product_orders').select('id, payment_status, fulfilment_status, total_amount, created_at'),
      req.supabaseUser.from('rm_tasks').select('id, is_completed'),
    ]);

    const catCounts = new Map();
    for (const e of enquiries || []) {
      const k = e.event_type || 'Other';
      const cur = catCounts.get(k) || { category: k, enquiries: 0, bookings: 0, revenue: 0 };
      cur.enquiries += 1;
      catCounts.set(k, cur);
    }

    const paidOrders = (orders || []).filter((o) => o.payment_status === 'Paid');
    const verifiedOrderRevenue = paidOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0);
    const totalTasks = (tasks || []).length;
    const completedTasks = (tasks || []).filter((t) => t.is_completed).length;

    res.json({
      ok: true,
      analytics: {
        totalEnquiries: (enquiries || []).length,
        totalBookings: (bookings || []).length,
        totalOrders: (orders || []).length,
        paidOrders: paidOrders.length,
        pendingOrders: (orders || []).filter((o) => o.payment_status === 'Pending').length,
        verifiedRevenue: Number(verifiedOrderRevenue.toFixed(2)),
        totalTasks,
        completedTasks,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        categoryBreakdown: [...catCounts.values()],
      },
    });
  });

  // ---------------- System Settings ----------------
  router.get('/api/admin/settings', ...adminOnly, async (req, res) => {
    const { data: prof } = await req.supabaseUser
      .from('profiles')
      .select('full_name, email')
      .eq('id', req.user.id)
      .maybeSingle();

    const defaults = {
      name: 'Memories 9',
      email: 'support@memories9.in',
      currency: 'INR',
      adminName: prof?.full_name || 'Admin User',
      emailAlerts: true,
      push: true,
      digest: false,
      twoFactor: true,
      loginAlerts: false,
      maintenance: false,
    };

    const { data: sysRow, error: sysErr } = await req.supabaseUser
      .from('system_settings')
      .select('platform_name, support_email, currency, email_alerts, push_notifications, weekly_digest, two_factor, login_alerts, maintenance_mode')
      .eq('key', 'default')
      .maybeSingle();

    if (sysErr || !sysRow) {
      res.json({ ok: true, settings: defaults, systemSettingsTableReady: !sysErr });
      return;
    }

    res.json({
      ok: true,
      systemSettingsTableReady: true,
      settings: {
        name: sysRow.platform_name,
        email: sysRow.support_email,
        currency: sysRow.currency,
        adminName: prof?.full_name || 'Admin User',
        emailAlerts: sysRow.email_alerts,
        push: sysRow.push_notifications,
        digest: sysRow.weekly_digest,
        twoFactor: sysRow.two_factor,
        loginAlerts: sysRow.login_alerts,
        maintenance: sysRow.maintenance_mode,
      },
    });
  });

  router.patch('/api/admin/settings', ...adminOnly, async (req, res) => {
    const body = req.body || {};
    if (body.adminName) {
      await req.supabaseUser
        .from('profiles')
        .update({ full_name: String(body.adminName).trim() })
        .eq('id', req.user.id);
    }

    const { error: sysErr } = await req.supabaseUser
      .from('system_settings')
      .upsert(
        {
          key: 'default',
          platform_name: String(body.name || 'Memories 9').trim(),
          support_email: String(body.email || 'support@memories9.in').trim(),
          currency: 'INR',
          email_alerts: Boolean(body.emailAlerts),
          push_notifications: Boolean(body.push),
          weekly_digest: Boolean(body.digest),
          two_factor: Boolean(body.twoFactor),
          login_alerts: Boolean(body.loginAlerts),
          maintenance_mode: Boolean(body.maintenance),
          updated_by: req.user.id,
        },
        { onConflict: 'key' }
      );

    const svc = createSupabaseServiceClient();
    if (svc) {
      await svc.from('audit_logs').insert({
        actor_id: req.user.id,
        actor_role: 'admin',
        action: 'SYSTEM_SETTINGS_UPDATED',
        table_name: sysErr ? 'profiles' : 'system_settings',
        record_id: req.user.id,
        new_data: { adminName: body.adminName, platformName: body.name },
      });
    }

    if (sysErr) {
      res.status(200).json({
        ok: true,
        profileSaved: true,
        systemSettingsTableReady: false,
        note: 'Admin display name saved to profiles. Apply proposed Migration 011 (system_settings) to persist platform-wide toggles.',
      });
      return;
    }

    res.json({ ok: true, profileSaved: true, systemSettingsTableReady: true });
  });

  // ---------------- Payment Transactions (Product + Manual Event Payments) ----------------
  router.get('/api/admin/payment-transactions', ...adminOnly, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('payment_transactions')
      .select('id, transaction_ref, idempotency_key, order_id, booking_id, enquiry_id, proof_media_id, customer_id, payment_purpose, payment_type, provider, method, amount, currency, status, verification_status, payment_date, recorded_by, verified_by, verified_at, metadata, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[admin-server] GET /api/admin/payment-transactions error:', error.message);
      res.status(500).json({ error: 'Failed to load payment transactions.' });
      return;
    }

    const rows = data || [];
    const profileIds = [...new Set(rows.flatMap((t) => [t.customer_id, t.recorded_by, t.verified_by]).filter(Boolean))];
    const enquiryIds = [...new Set(rows.map((t) => t.enquiry_id).filter(Boolean))];
    const bookingIds = [...new Set(rows.map((t) => t.booking_id).filter(Boolean))];
    const mediaIds = [...new Set(rows.map((t) => t.proof_media_id).filter(Boolean))];
    const svc = createSupabaseServiceClient();

    const [profRes, enqRes, bkgRes, mediaRes] = await Promise.all([
      profileIds.length > 0
        ? req.supabaseUser.from('profiles').select('id, full_name, email').in('id', profileIds)
        : Promise.resolve({ data: [] }),
      enquiryIds.length > 0
        ? req.supabaseUser.from('event_enquiries').select('id, enquiry_number, event_type, event_date, budget_amount').in('id', enquiryIds)
        : Promise.resolve({ data: [] }),
      bookingIds.length > 0
        ? req.supabaseUser.from('event_bookings').select('id, booking_number, title, total_package_amount, advance_amount, balance_due').in('id', bookingIds)
        : Promise.resolve({ data: [] }),
      mediaIds.length > 0 && svc
        ? svc.from('media_assets').select('id, bucket_name, storage_path, file_name').in('id', mediaIds)
        : Promise.resolve({ data: [] }),
    ]);

    const profMap = new Map((profRes.data || []).map((p) => [p.id, p]));
    const enqMap = new Map((enqRes.data || []).map((e) => [e.id, e]));
    const bkgMap = new Map((bkgRes.data || []).map((b) => [b.id, b]));
    const signedUrlMap = new Map();
    if (svc && mediaRes.data?.length) {
      await Promise.all(
        mediaRes.data.map(async (m) => {
          const { data: signed } = await svc.storage.from(m.bucket_name).createSignedUrl(m.storage_path, 120);
          if (signed?.signedUrl) {
            signedUrlMap.set(m.id, { url: signed.signedUrl, fileName: m.file_name });
          }
        })
      );
    }

    const enriched = rows.map((t) => {
      const cust = profMap.get(t.customer_id);
      const rec = profMap.get(t.recorded_by);
      const ver = profMap.get(t.verified_by);
      const enq = enqMap.get(t.enquiry_id);
      const bkg = bkgMap.get(t.booking_id);
      const mediaInfo = t.proof_media_id ? signedUrlMap.get(t.proof_media_id) : null;
      return {
        ...t,
        customerName: cust?.full_name || cust?.email || 'Customer',
        customerEmail: cust?.email || '',
        recordedByName: rec?.full_name || rec?.email || '',
        verifiedByName: ver?.full_name || ver?.email || '',
        enquiryNumber: enq?.enquiry_number || '',
        bookingNumber: bkg?.booking_number || '',
        eventType: enq?.event_type || bkg?.title || '',
        eventDate: enq?.event_date || '',
        totalPackageAmount: Number(bkg?.total_package_amount ?? t.metadata?.totalPackageAmount ?? enq?.budget_amount ?? t.amount ?? 0),
        proofSignedUrl: mediaInfo?.url || null,
        proofFileName: mediaInfo?.fileName || t.metadata?.proofName || null,
      };
    });

    res.json({ ok: true, transactions: enriched });
  });

  return router;
}
