import express from 'express';
import { createSupabaseServiceClient } from '../shared/supabase.js';
import { requireAuth, requireRole } from '../shared/authMiddleware.js';

const PRODUCT_STAGE_LABELS = [
  'Order placed',
  'Payment confirmed',
  'Processing',
  'Personalisation',
  'Production',
  'Quality check',
  'Packed',
  'Shipped',
  'Out for delivery',
  'Delivered',
];

export function createPmProductRouter() {
  const router = express.Router();
  const pmAuth = [requireAuth, requireRole('pm', 'admin')];

  // Verified paid orders enter PM queue directly (no RM assignment required)
  router.get('/api/pm/orders', ...pmAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('product_orders')
      .select('*, product_order_items(*), product_order_progress(*), quality_checks(*), deliveries(*), production_jobs(*)')
      .eq('payment_status', 'Paid')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: 'Failed to load PM order queue.' });
      return;
    }
    res.json({ ok: true, orders: data || [] });
  });

  router.get('/api/pm/orders/:id', ...pmAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('product_orders')
      .select('*, product_order_items(*), product_order_progress(*), quality_checks(*), deliveries(*), production_jobs(*)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: 'Failed to load PM order.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Product order not found.' });
      return;
    }
    res.json({ ok: true, order: data });
  });

  // Sequential 10-stage PM fulfilment update
  router.patch('/api/pm/orders/:id/progress', ...pmAuth, async (req, res) => {
    const orderId = req.params.id;
    const stageIndex = Number(req.body?.stageIndex);
    const remarks = req.body?.remarks ? String(req.body.remarks) : null;

    if (!Number.isInteger(stageIndex) || stageIndex < 1 || stageIndex >= PRODUCT_STAGE_LABELS.length) {
      res.status(400).json({ error: 'stageIndex must be an integer between 1 and 9.' });
      return;
    }

    const { data: order } = await req.supabaseUser
      .from('product_orders')
      .select('id, payment_status, current_stage_index, fulfilment_status')
      .eq('id', orderId)
      .maybeSingle();

    if (!order) {
      res.status(404).json({ error: 'Product order not found.' });
      return;
    }
    if (order.payment_status !== 'Paid') {
      res.status(400).json({ error: 'Cannot advance fulfilment for an unpaid order.' });
      return;
    }
    if (stageIndex > order.current_stage_index + 1) {
      res.status(400).json({ error: 'Cannot skip fulfilment stages.' });
      return;
    }

    // Block advancing past Quality check (5) unless a passed quality check exists
    if (stageIndex >= 6) {
      const { data: qcs } = await req.supabaseUser
        .from('quality_checks')
        .select('passed')
        .eq('order_id', orderId)
        .order('created_at', { ascending: false })
        .limit(1);
      if (!qcs || qcs.length === 0 || qcs[0].passed !== true) {
        res.status(400).json({ error: 'A completed and passed quality check is required before packing or shipping.' });
        return;
      }
    }

    const stageLabel = PRODUCT_STAGE_LABELS[stageIndex];
    const { data: updatedOrder, error: updErr } = await req.supabaseUser
      .from('product_orders')
      .update({
        current_stage_index: stageIndex,
        fulfilment_status: stageLabel,
      })
      .eq('id', orderId)
      .select('*')
      .single();

    if (updErr) {
      res.status(400).json({ error: updErr.message || 'Unable to update order stage.' });
      return;
    }

    await req.supabaseUser
      .from('product_order_progress')
      .update({
        completed: true,
        completed_at: new Date().toISOString(),
        updated_by: req.user.id,
        remarks,
      })
      .eq('order_id', orderId)
      .eq('stage_index', stageIndex);

    const svc = createSupabaseServiceClient();
    if (svc) {
      await svc.from('audit_logs').insert({
        actor_id: req.user.id,
        actor_role: 'pm',
        action: 'PRODUCT_STAGE_UPDATED',
        table_name: 'product_orders',
        record_id: orderId,
        new_data: { stageIndex, stageLabel },
      });
    }

    res.json({ ok: true, order: updatedOrder });
  });

  // Production job creation (paid orders only)
  router.post('/api/pm/orders/:id/production', ...pmAuth, async (req, res) => {
    const orderId = req.params.id;
    const { jobStatus = 'In Production', notes = null, specs = {} } = req.body || {};

    const { data: order } = await req.supabaseUser
      .from('product_orders')
      .select('id, payment_status')
      .eq('id', orderId)
      .maybeSingle();

    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.payment_status !== 'Paid') {
      res.status(400).json({ error: 'Cannot start production for an unpaid order.' });
      return;
    }

    const { data: job, error } = await req.supabaseUser
      .from('production_jobs')
      .insert({
        order_id: orderId,
        pm_user_id: req.user.id,
        job_status: jobStatus,
        specs,
        started_at: new Date().toISOString(),
        notes,
      })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to create production job.' });
      return;
    }
    res.status(201).json({ ok: true, job });
  });

  // Quality check creation
  router.post('/api/pm/orders/:id/quality-check', ...pmAuth, async (req, res) => {
    const { passed, checklist = [], remarks = null, productionJobId = null } = req.body || {};
    if (typeof passed !== 'boolean') {
      res.status(400).json({ error: 'Boolean passed field is required.' });
      return;
    }

    const { data: qc, error } = await req.supabaseUser
      .from('quality_checks')
      .insert({
        order_id: req.params.id,
        production_job_id: productionJobId,
        inspector_id: req.user.id,
        checklist,
        passed,
        checked_at: new Date().toISOString(),
        remarks,
      })
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to record quality check.' });
      return;
    }
    res.status(201).json({ ok: true, qualityCheck: qc });
  });

  // Shipping & delivery management
  router.post('/api/pm/orders/:id/delivery', ...pmAuth, async (req, res) => {
    const { courier = null, trackingId = null, dispatchStatus = 'Pending', estimatedDelivery = null } = req.body || {};
    const { data, error } = await req.supabaseUser
      .from('deliveries')
      .upsert(
        {
          order_id: req.params.id,
          courier,
          tracking_id: trackingId,
          dispatch_status: dispatchStatus,
          estimated_delivery: estimatedDelivery,
          updated_by: req.user.id,
          ...(dispatchStatus === 'Shipped' ? { dispatched_at: new Date().toISOString() } : {}),
          ...(dispatchStatus === 'Delivered' ? { delivered_at: new Date().toISOString() } : {}),
        },
        { onConflict: 'order_id' }
      )
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to save delivery record.' });
      return;
    }
    res.status(201).json({ ok: true, delivery: data });
  });

  router.patch('/api/pm/deliveries/:id', ...pmAuth, async (req, res) => {
    const { courier, trackingId, dispatchStatus } = req.body || {};
    const patch = {
      ...(courier !== undefined ? { courier } : {}),
      ...(trackingId !== undefined ? { tracking_id: trackingId } : {}),
      ...(dispatchStatus !== undefined ? { dispatch_status: dispatchStatus } : {}),
      updated_by: req.user.id,
      ...(dispatchStatus === 'Shipped' ? { dispatched_at: new Date().toISOString() } : {}),
      ...(dispatchStatus === 'Delivered' ? { delivered_at: new Date().toISOString() } : {}),
    };
    const { data, error } = await req.supabaseUser
      .from('deliveries')
      .update(patch)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update delivery.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Delivery record not found.' });
      return;
    }
    res.json({ ok: true, delivery: data });
  });

  return router;
}
