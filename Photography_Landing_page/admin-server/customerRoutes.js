import express from 'express';
import { requireAuth } from '../shared/authMiddleware.js';
import { createSupabaseServiceClient, createSupabaseUserClient } from '../shared/supabase.js';

export function createCustomerPortalRouter() {
  const router = express.Router();

  // Forgot Password (verify registered email in profiles + trigger Supabase Auth recovery)
  router.post('/api/customer/auth/forgot-password', async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const redirectTo = req.body?.redirectTo ? String(req.body.redirectTo) : undefined;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    const anon = createSupabaseUserClient();
    if (!svc || !anon) {
      res.status(503).json({ error: 'Authentication service is not configured.' });
      return;
    }

    const { data: profile } = await svc
      .from('profiles')
      .select('id, email')
      .ilike('email', email)
      .maybeSingle();

    if (!profile) {
      res.status(404).json({ error: 'No account found with this email address.' });
      return;
    }

    const { error } = await anon.auth.resetPasswordForEmail(email, {
      ...(redirectTo ? { redirectTo } : {}),
    });
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to send verification code.' });
      return;
    }

    await svc.from('audit_logs').insert({
      actor_id: profile.id,
      actor_role: 'customer',
      action: 'PASSWORD_RESET_REQUESTED',
      table_name: 'profiles',
      record_id: profile.id,
    }).catch(() => {});

    res.json({ ok: true });
  });

  // Reset Password (update password in Supabase Auth via backend)
  router.post('/api/customer/auth/reset-password', requireAuth, async (req, res) => {
    const newPassword = String(req.body?.newPassword || '');
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const svc = createSupabaseServiceClient();
    if (!svc) {
      res.status(503).json({ error: 'Authentication service is not configured.' });
      return;
    }

    const { error } = await svc.auth.admin.updateUserById(req.user.id, {
      password: newPassword,
    });
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update password.' });
      return;
    }

    await svc.from('audit_logs').insert({
      actor_id: req.user.id,
      actor_role: 'customer',
      action: 'PASSWORD_RESET_COMPLETED',
      table_name: 'profiles',
      record_id: req.user.id,
    }).catch(() => {});

    res.json({ ok: true });
  });

  // Customer Profile
  router.get('/api/customer/profile', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('profiles')
      .select('id, customer_code, full_name, email, phone, city, avatar_url, member_since')
      .eq('id', req.user.id)
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: 'Failed to load customer profile.' });
      return;
    }
    res.json({ ok: true, profile: data || null });
  });

  router.patch('/api/customer/profile', requireAuth, async (req, res) => {
    const { fullName, phone, city } = req.body || {};
    const patch = {
      ...(fullName !== undefined ? { full_name: String(fullName).trim() } : {}),
      ...(phone !== undefined ? { phone: String(phone).trim() } : {}),
      ...(city !== undefined ? { city: String(city).trim() } : {}),
    };
    const { data, error } = await req.supabaseUser
      .from('profiles')
      .update(patch)
      .eq('id', req.user.id)
      .select('id, customer_code, full_name, email, phone, city, avatar_url, member_since')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update profile.' });
      return;
    }
    res.json({ ok: true, profile: data });
  });

  // Customer Notifications
  router.get('/api/customer/notifications', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('notifications')
      .select('id, title, message, route, entity_type, entity_id, is_read, read_at, created_at')
      .eq('recipient_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load notifications.' });
      return;
    }
    const items = data || [];
    res.json({
      ok: true,
      notifications: items,
      unreadCount: items.filter((n) => !n.is_read).length,
    });
  });

  router.patch('/api/customer/notifications/:id/read', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .eq('recipient_id', req.user.id)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to mark notification read.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }
    res.json({ ok: true, notification: data });
  });

  // Customer Support Tickets
  router.get('/api/customer/support-tickets', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('support_tickets')
      .select('id, ticket_number, subject, message, status, priority, resolved_at, created_at')
      .eq('customer_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load support tickets.' });
      return;
    }
    res.json({ ok: true, tickets: data || [] });
  });

  router.post('/api/customer/support-tickets', requireAuth, async (req, res) => {
    const subject = String(req.body?.subject || '').trim();
    const message = String(req.body?.message || '').trim();
    if (!subject || !message) {
      res.status(400).json({ error: 'Subject and message are required.' });
      return;
    }
    const ticketNumber = `TKT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const { data, error } = await req.supabaseUser
      .from('support_tickets')
      .insert({
        ticket_number: ticketNumber,
        customer_id: req.user.id,
        subject,
        message,
        status: 'Open',
        priority: 'Medium',
      })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to submit support ticket.' });
      return;
    }
    res.status(201).json({ ok: true, ticket: data });
  });

  // Customer Loyalty Ledger
  router.get('/api/customer/loyalty', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('loyalty_ledger')
      .select('id, entry_type, points_delta, balance_after, title, status, created_at')
      .eq('customer_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load loyalty ledger.' });
      return;
    }
    const entries = data || [];
    const availablePoints = entries.length > 0 ? Number(entries[0].balance_after || 0) : 0;
    res.json({ ok: true, availablePoints, entries });
  });

  return router;
}
