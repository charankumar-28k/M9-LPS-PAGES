import crypto from 'node:crypto';
import express from 'express';
import { createSupabaseServiceClient, createSupabaseUserClient } from '../shared/supabase.js';
import { requireAuth, requireRole } from '../shared/authMiddleware.js';

const TAX_RATE = 0.09;
const EXPRESS_DELIVERY_CHARGE = 149;

async function computeAuthoritativeCheckout(supabaseClient, items, deliveryMethod = 'standard', pointsToRedeem = 0) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'At least one item is required for checkout.', status: 400 };
  }

  const productIds = [...new Set(items.map((i) => i.productId).filter(Boolean))];
  let dbProducts = [];
  let dbVariants = [];
  if (productIds.length > 0) {
    const [{ data: prods, error: pErr }, { data: vars, error: vErr }] = await Promise.all([
      supabaseClient
        .from('products')
        .select('id, sku, name, base_price, status, category_id')
        .in('id', productIds),
      supabaseClient
        .from('product_variants')
        .select('id, product_id, variant_type, label, price_delta, is_active')
        .in('product_id', productIds)
        .eq('is_active', true),
    ]);
    if (pErr || vErr) {
      return { error: 'Failed to verify product pricing from database.', status: 500 };
    }
    dbProducts = prods || [];
    dbVariants = vars || [];
  }

  const prodMap = new Map(dbProducts.map((p) => [p.id, p]));
  const varMap = new Map(dbVariants.map((v) => [v.id, v]));

  let subtotal = 0;
  const resolvedItems = [];

  for (const item of items) {
    const qty = Number(item.quantity || 1);
    if (!Number.isInteger(qty) || qty <= 0) {
      return { error: 'Item quantity must be a positive integer.', status: 400 };
    }

    const dbProd = item.productId ? prodMap.get(item.productId) : null;
    if (item.productId && (!dbProd || dbProd.status !== 'Available')) {
      return { error: `Product ${item.productName || item.productId} is unavailable.`, status: 400 };
    }

    const basePrice = dbProd ? Number(dbProd.base_price || 0) : 0;
    if (dbProd && basePrice <= 0 && !item.allowCustomQuote) {
      return { error: `Product ${dbProd.name} requires a valid catalogue price.`, status: 400 };
    }

    let variantDelta = 0;
    if (Array.isArray(item.variantIds)) {
      for (const vid of item.variantIds) {
        const v = varMap.get(vid);
        if (!v || v.product_id !== dbProd?.id) {
          return { error: 'Invalid or inactive product variant selected.', status: 400 };
        }
        variantDelta += Number(v.price_delta || 0);
      }
    }

    const unitPrice = Number((basePrice + variantDelta).toFixed(2));
    const lineTotal = Number((unitPrice * qty).toFixed(2));
    subtotal += lineTotal;

    resolvedItems.push({
      product_id: dbProd?.id || null,
      product_name: dbProd?.name || String(item.productName || 'Custom Product'),
      category_name: item.categoryName ? String(item.categoryName) : null,
      quantity: qty,
      unit_price: unitPrice,
      line_total: lineTotal,
      specs: item.specs ? String(item.specs) : null,
      customization: item.customization && typeof item.customization === 'object' ? item.customization : {},
      engraving: item.engraving ? String(item.engraving) : null,
    });
  }

  const deliveryCharge = deliveryMethod === 'express' ? EXPRESS_DELIVERY_CHARGE : 0;
  const taxAmount = Number((subtotal * TAX_RATE).toFixed(2));
  const pointsDiscount = Math.max(Number(pointsToRedeem || 0), 0);
  const totalAmount = Math.max(Number((subtotal + deliveryCharge + taxAmount - pointsDiscount).toFixed(2)), 0);

  return {
    items: resolvedItems,
    totals: {
      subtotalAmount: Number(subtotal.toFixed(2)),
      deliveryCharge,
      taxAmount,
      pointsRedeemed: pointsDiscount,
      pointsDiscount,
      totalAmount,
      currency: 'INR',
    },
  };
}

export function createAdminProductRouter() {
  const router = express.Router();

  // ---------------- Public Catalogue ----------------
  router.get('/api/products/categories', async (_req, res) => {
    const anon = createSupabaseUserClient();
    if (!anon) {
      res.status(503).json({ error: 'Supabase client not configured.' });
      return;
    }
    const { data, error } = await anon
      .from('product_categories')
      .select('id, slug, name, description, sort_order')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error) {
      res.status(500).json({ error: 'Failed to load product categories.' });
      return;
    }
    res.json({ ok: true, categories: data || [] });
  });

  router.get('/api/products', async (req, res) => {
    const anon = createSupabaseUserClient();
    if (!anon) {
      res.status(503).json({ error: 'Supabase client not configured.' });
      return;
    }
    let query = anon
      .from('products')
      .select('id, sku, category_id, name, slug, description, base_price, currency, image_url, occasion_tags, is_customizable, status')
      .eq('status', 'Available')
      .order('created_at', { ascending: true });

    if (req.query.categoryId) {
      query = query.eq('category_id', String(req.query.categoryId));
    }
    const { data, error } = await query;
    if (error) {
      res.status(500).json({ error: 'Failed to load products.' });
      return;
    }
    res.json({ ok: true, products: data || [] });
  });

  router.get('/api/products/:id', async (req, res) => {
    const anon = createSupabaseUserClient();
    if (!anon) {
      res.status(503).json({ error: 'Supabase client not configured.' });
      return;
    }
    const { data, error } = await anon
      .from('products')
      .select('*, product_variants(*)')
      .eq('id', req.params.id)
      .eq('status', 'Available')
      .maybeSingle();
    if (error) {
      res.status(500).json({ error: 'Failed to load product.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true, product: data });
  });

  router.get('/api/products/:id/variants', async (req, res) => {
    const anon = createSupabaseUserClient();
    if (!anon) {
      res.status(503).json({ error: 'Supabase client not configured.' });
      return;
    }
    const { data, error } = await anon
      .from('product_variants')
      .select('id, product_id, variant_type, label, price_delta')
      .eq('product_id', req.params.id)
      .eq('is_active', true);
    if (error) {
      res.status(500).json({ error: 'Failed to load product variants.' });
      return;
    }
    res.json({ ok: true, variants: data || [] });
  });

  // ---------------- Customer Cart ----------------
  router.get('/api/customer/cart', requireAuth, async (req, res) => {
    const { data: cart } = await req.supabaseUser
      .from('carts')
      .select('*, cart_items(*)')
      .eq('customer_id', req.user.id)
      .maybeSingle();
    res.json({ ok: true, cart: cart || null });
  });

  router.post('/api/customer/cart/items', requireAuth, async (req, res) => {
    const { productId = null, itemKey, quantity = 1, customization = {}, engraving = null, specs = null } = req.body || {};
    if (!itemKey || Number(quantity) <= 0) {
      res.status(400).json({ error: 'Valid itemKey and positive quantity are required.' });
      return;
    }

    let unitPrice = 0;
    if (productId) {
      const { data: prod } = await req.supabaseUser
        .from('products')
        .select('id, base_price, status')
        .eq('id', productId)
        .eq('status', 'Available')
        .maybeSingle();
      if (!prod) {
        res.status(400).json({ error: 'Product is unavailable.' });
        return;
      }
      unitPrice = Number(prod.base_price || 0);
    }

    let { data: cart } = await req.supabaseUser
      .from('carts')
      .select('id')
      .eq('customer_id', req.user.id)
      .maybeSingle();

    if (!cart) {
      const { data: created, error: cErr } = await req.supabaseUser
        .from('carts')
        .insert({ customer_id: req.user.id })
        .select('id')
        .single();
      if (cErr) {
        res.status(400).json({ error: cErr.message || 'Unable to create cart.' });
        return;
      }
      cart = created;
    }

    const { data: item, error: iErr } = await req.supabaseUser
      .from('cart_items')
      .upsert(
        {
          cart_id: cart.id,
          product_id: productId,
          item_key: String(itemKey),
          quantity: Number(quantity),
          unit_price: unitPrice,
          customization,
          engraving,
          specs,
        },
        { onConflict: 'cart_id,item_key' }
      )
      .select('*')
      .single();

    if (iErr) {
      res.status(400).json({ error: iErr.message || 'Unable to add cart item.' });
      return;
    }
    res.status(201).json({ ok: true, item });
  });

  router.patch('/api/customer/cart/items/:id', requireAuth, async (req, res) => {
    const qty = Number(req.body?.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      res.status(400).json({ error: 'Quantity must be a positive integer.' });
      return;
    }
    const { data, error } = await req.supabaseUser
      .from('cart_items')
      .update({ quantity: qty })
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update cart item.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Cart item not found.' });
      return;
    }
    res.json({ ok: true, item: data });
  });

  router.delete('/api/customer/cart/items/:id', requireAuth, async (req, res) => {
    const { error } = await req.supabaseUser.from('cart_items').delete().eq('id', req.params.id);
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to remove cart item.' });
      return;
    }
    res.json({ ok: true });
  });

  // ---------------- Customer Addresses ----------------
  router.get('/api/customer/addresses', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('customer_addresses')
      .select('*')
      .eq('user_id', req.user.id)
      .order('is_default', { ascending: false });
    if (error) {
      res.status(500).json({ error: 'Failed to load addresses.' });
      return;
    }
    res.json({ ok: true, addresses: data || [] });
  });

  router.post('/api/customer/addresses', requireAuth, async (req, res) => {
    const { label = 'Home', recipientName, phone, line1, line2 = null, city, state, pincode, country = 'India', isDefault = false } = req.body || {};
    if (!recipientName || !phone || !line1 || !city || !state || !pincode) {
      res.status(400).json({ error: 'recipientName, phone, line1, city, state, and pincode are required.' });
      return;
    }
    const { data, error } = await req.supabaseUser
      .from('customer_addresses')
      .insert({
        user_id: req.user.id,
        label,
        recipient_name: recipientName,
        phone,
        line1,
        line2,
        city,
        state,
        pincode,
        country,
        is_default: Boolean(isDefault),
      })
      .select('*')
      .single();
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to save address.' });
      return;
    }
    res.status(201).json({ ok: true, address: data });
  });

  router.patch('/api/customer/addresses/:id', requireAuth, async (req, res) => {
    const { label, recipientName, phone, line1, line2, city, state, pincode, isDefault } = req.body || {};
    const patch = {
      ...(label !== undefined ? { label } : {}),
      ...(recipientName !== undefined ? { recipient_name: recipientName } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(line1 !== undefined ? { line1 } : {}),
      ...(line2 !== undefined ? { line2 } : {}),
      ...(city !== undefined ? { city } : {}),
      ...(state !== undefined ? { state } : {}),
      ...(pincode !== undefined ? { pincode } : {}),
      ...(isDefault !== undefined ? { is_default: Boolean(isDefault) } : {}),
    };
    const { data, error } = await req.supabaseUser
      .from('customer_addresses')
      .update(patch)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select('*')
      .maybeSingle();
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update address.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Address not found.' });
      return;
    }
    res.json({ ok: true, address: data });
  });

  // ---------------- Checkout & Product Orders ----------------
  router.post('/api/products/checkout/validate', requireAuth, async (req, res) => {
    const { items = [], deliveryMethod = 'standard', pointsToRedeem = 0 } = req.body || {};
    const result = await computeAuthoritativeCheckout(req.supabaseUser, items, deliveryMethod, pointsToRedeem);
    if (result.error) {
      res.status(result.status || 400).json({ error: result.error });
      return;
    }
    res.json({ ok: true, ...result });
  });

  router.post('/api/products/orders', requireAuth, async (req, res) => {
    const {
      items = [],
      customerName,
      phone,
      shippingAddress = {},
      billingAddress = {},
      deliveryMethod = 'standard',
      deliveryInstructions = null,
      pointsToRedeem = 0,
      idempotencyKey = null,
    } = req.body || {};

    const email = String(req.user.email || req.body?.email || '').trim().toLowerCase();
    const resolvedName = String(customerName || req.user.fullName || '').trim();
    const resolvedPhone = String(phone || '').trim();
    if (!resolvedName || !resolvedPhone || !email) {
      res.status(400).json({ error: 'customerName, phone, and email are required.' });
      return;
    }

    // Duplicate order guard within 30s
    const cutoff = new Date(Date.now() - 30_000).toISOString();
    const { data: recent } = await req.supabaseUser
      .from('product_orders')
      .select('id, order_number')
      .eq('customer_id', req.user.id)
      .gte('created_at', cutoff)
      .limit(1);
    if (recent && recent.length > 0 && !idempotencyKey) {
      res.status(409).json({ error: 'Duplicate order submission detected.', order: recent[0] });
      return;
    }

    const calc = await computeAuthoritativeCheckout(req.supabaseUser, items, deliveryMethod, pointsToRedeem);
    if (calc.error) {
      res.status(calc.status || 400).json({ error: calc.error });
      return;
    }

    const orderNumber = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const { data: order, error: oErr } = await req.supabaseUser
      .from('product_orders')
      .insert({
        order_number: orderNumber,
        customer_id: req.user.id,
        customer_name: resolvedName,
        email,
        phone: resolvedPhone,
        shipping_address: shippingAddress,
        billing_address: billingAddress,
        delivery_method: deliveryMethod === 'express' ? 'express' : 'standard',
        delivery_instructions: deliveryInstructions,
        subtotal_amount: calc.totals.subtotalAmount,
        delivery_charge: calc.totals.deliveryCharge,
        tax_amount: calc.totals.taxAmount,
        points_redeemed: calc.totals.pointsRedeemed,
        points_discount: calc.totals.pointsDiscount,
        total_amount: calc.totals.totalAmount,
        payment_status: 'Pending',
        fulfilment_status: 'Order placed',
        current_stage_index: 0,
      })
      .select('*')
      .single();

    if (oErr) {
      res.status(400).json({ error: oErr.message || 'Unable to create product order.' });
      return;
    }

    await req.supabaseUser
      .from('product_order_items')
      .insert(calc.items.map((it) => ({ ...it, order_id: order.id })));

    // Initialize 10 product_order_progress stages from canonical workflow_stages
    const { data: wfStages } = await req.supabaseUser
      .from('workflow_stages')
      .select('stage_index, stage_key, stage_label')
      .eq('workflow_type', 'product_order')
      .eq('is_active', true)
      .order('stage_index', { ascending: true });

    const svc = createSupabaseServiceClient();
    if (svc && wfStages && wfStages.length > 0) {
      await svc.from('product_order_progress').insert(
        wfStages.map((s) => ({
          order_id: order.id,
          stage_index: s.stage_index,
          stage_key: s.stage_key,
          stage_label: s.stage_label,
          completed: s.stage_index === 0,
          completed_at: s.stage_index === 0 ? new Date().toISOString() : null,
          updated_by: s.stage_index === 0 ? req.user.id : null,
        }))
      );
    }

    res.status(201).json({ ok: true, order });
  });

  router.get('/api/customer/product-orders', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('product_orders')
      .select('*, product_order_items(*), product_order_progress(*), deliveries(courier, tracking_id, dispatch_status, estimated_delivery, delivered_at)')
      .eq('customer_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) {
      res.status(500).json({ error: 'Failed to load product orders.' });
      return;
    }
    res.json({ ok: true, orders: data || [] });
  });

  router.get('/api/customer/product-orders/:id', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('product_orders')
      .select('*, product_order_items(*), deliveries(courier, tracking_id, dispatch_status, estimated_delivery, delivered_at)')
      .eq('id', req.params.id)
      .eq('customer_id', req.user.id)
      .maybeSingle();
    if (error) {
      res.status(500).json({ error: 'Failed to load product order.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Product order not found.' });
      return;
    }
    res.json({ ok: true, order: data });
  });

  router.get('/api/customer/product-orders/:id/progress', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('product_order_progress')
      .select('id, order_id, stage_index, stage_key, stage_label, completed, completed_at, remarks')
      .eq('order_id', req.params.id)
      .order('stage_index', { ascending: true });
    if (error) {
      res.status(500).json({ error: 'Failed to load order progress.' });
      return;
    }
    res.json({ ok: true, progress: data || [] });
  });

  // ---------------- Provider-Independent Payment Interface ----------------
  router.post('/api/payments/initiate', requireAuth, async (req, res) => {
    const { orderId, method = 'UPI', idempotencyKey = null } = req.body || {};
    if (!orderId) {
      res.status(400).json({ error: 'orderId is required.' });
      return;
    }

    const { data: order } = await req.supabaseUser
      .from('product_orders')
      .select('id, customer_id, total_amount, payment_status')
      .eq('id', orderId)
      .eq('customer_id', req.user.id)
      .maybeSingle();

    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.payment_status === 'Paid') {
      res.status(409).json({ error: 'Order is already paid.' });
      return;
    }

    const providerConfigured = Boolean(process.env.PAYMENT_PROVIDER_SECRET || process.env.RAZORPAY_KEY_SECRET || process.env.STRIPE_SECRET_KEY);
    const txRef = `TXN-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const idem = idempotencyKey || `idem-${order.id}-${req.user.id}`;

    const { data: tx, error: txErr } = await req.supabaseUser
      .from('payment_transactions')
      .insert({
        transaction_ref: txRef,
        idempotency_key: idem,
        customer_id: req.user.id,
        order_id: order.id,
        payment_purpose: 'product_order',
        provider: 'pending_gateway',
        method: ['UPI', 'Card', 'NetBanking', 'BankTransfer', 'Cash'].includes(method) ? method : 'UPI',
        amount: Number(order.total_amount),
        status: 'Pending',
      })
      .select('*')
      .single();

    if (txErr) {
      res.status(400).json({ error: txErr.message || 'Unable to initiate payment transaction.' });
      return;
    }

    res.status(201).json({
      ok: true,
      providerConfigured,
      status: 'Pending',
      message: providerConfigured
        ? 'Payment initiated.'
        : 'Order saved with Pending payment. Configure an approved payment provider to complete checkout.',
      transaction: tx,
    });
  });

  router.get('/api/payments/:id/status', requireAuth, async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('payment_transactions')
      .select('id, transaction_ref, order_id, booking_id, amount, currency, status, provider, method, created_at')
      .eq('id', req.params.id)
      .eq('customer_id', req.user.id)
      .maybeSingle();
    if (error) {
      res.status(500).json({ error: 'Failed to load payment status.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Payment transaction not found.' });
      return;
    }
    res.json({ ok: true, transaction: data });
  });

  router.post('/api/payments/webhook', async (req, res) => {
    const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET || '';
    if (!webhookSecret) {
      res.status(503).json({ error: 'Payment provider webhook is not configured.' });
      return;
    }
    const sig = req.headers['x-webhook-signature'] || '';
    if (!sig) {
      res.status(401).json({ error: 'Missing payment webhook signature.' });
      return;
    }
    res.status(501).json({ error: 'Provider-specific webhook handler pending provider selection.' });
  });

  // ---------------- Admin Product & Order Monitoring ----------------
  router.get('/api/admin/products', requireAuth, requireRole('admin'), async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('products')
      .select('*, product_categories(name, slug)')
      .order('created_at', { ascending: false });
    if (error) {
      res.status(500).json({ error: 'Failed to load admin products.' });
      return;
    }
    res.json({ ok: true, products: data || [] });
  });

  router.post('/api/admin/products', requireAuth, requireRole('admin'), async (req, res) => {
    const { sku, name, slug, categoryId = null, description = null, basePrice = null, imageUrl = null, status = 'Available' } = req.body || {};
    if (!sku || !name || !slug) {
      res.status(400).json({ error: 'sku, name, and slug are required.' });
      return;
    }
    const svc = createSupabaseServiceClient() || req.supabaseUser;
    const { data, error } = await svc
      .from('products')
      .insert({
        sku: String(sku).trim(),
        name: String(name).trim(),
        slug: String(slug).trim(),
        category_id: categoryId,
        description,
        base_price: basePrice !== null ? Number(basePrice) : null,
        image_url: imageUrl,
        status,
      })
      .select('*')
      .single();
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to create product.' });
      return;
    }
    res.status(201).json({ ok: true, product: data });
  });

  router.patch('/api/admin/products/:id', requireAuth, requireRole('admin'), async (req, res) => {
    const { name, description, basePrice, status, imageUrl } = req.body || {};
    const patch = {
      ...(name !== undefined ? { name } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(basePrice !== undefined ? { base_price: Number(basePrice) } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(imageUrl !== undefined ? { image_url: imageUrl } : {}),
    };
    const svc = createSupabaseServiceClient() || req.supabaseUser;
    const { data, error } = await svc
      .from('products')
      .update(patch)
      .eq('id', req.params.id)
      .select('*')
      .maybeSingle();
    if (error) {
      res.status(400).json({ error: error.message || 'Unable to update product.' });
      return;
    }
    if (!data) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true, product: data });
  });

  router.get('/api/admin/product-orders', requireAuth, requireRole('admin'), async (req, res) => {
    const { data, error } = await req.supabaseUser
      .from('product_orders')
      .select('id, order_number, customer_id, customer_name, email, phone, shipping_address, delivery_method, total_amount, payment_status, fulfilment_status, current_stage_index, placed_at, created_at, product_order_items(id, product_name, specs, quantity)')
      .order('created_at', { ascending: false });
    if (error) {
      res.status(500).json({ error: 'Failed to load product orders.' });
      return;
    }
    res.json({ ok: true, orders: data || [] });
  });

  router.get('/api/admin/product-metrics', requireAuth, requireRole('admin'), async (req, res) => {
    const { data: orders } = await req.supabaseUser
      .from('product_orders')
      .select('id, payment_status, fulfilment_status, total_amount');

    const all = orders || [];
    const paidOrders = all.filter((o) => o.payment_status === 'Paid');
    const verifiedRevenue = paidOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    res.json({
      ok: true,
      metrics: {
        totalOrders: all.length,
        pendingPaymentOrders: all.filter((o) => o.payment_status === 'Pending').length,
        paidOrders: paidOrders.length,
        deliveredOrders: all.filter((o) => o.fulfilment_status === 'Delivered').length,
        verifiedRevenue: Number(verifiedRevenue.toFixed(2)),
      },
    });
  });

  return router;
}
