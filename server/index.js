import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { fileURLToPath } from 'url';
import { getSupabase } from './supabase.js';
import { isCloudinaryConfigured, uploadBufferToCloudinary } from './cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

// In-memory admin tokens
const adminTokens = new Set();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'bharatnatyam1948';

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token || !adminTokens.has(token)) {
    return res.status(401).json({ error: 'Unauthorized. Please log in as admin.' });
  }
  next();
}

function requireSupabase(res) {
  const supabase = getSupabase();
  if (!supabase) {
    res.status(503).json({
      error:
        'Supabase is not configured. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment variables.',
    });
    return null;
  }
  return supabase;
}

// Row mappers (DB snake_case <-> API camelCase)
function mapProductFromDB(row) {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    category: row.category,
    metalType: row.metal_type,
    purity: row.metal_purity,
    weightGrams: Number(row.weight_grams) || 0,
    occasion: row.occasion,
    price: Number(row.price) || 0,
    goldValue: Number(row.gold_value) || 0,
    makingCharges: Number(row.making_charges) || 0,
    gstAmount: Number(row.gst_amount) || 0,
    stockStatus: row.stock_status,
    stockCount: Number(row.stock_count) || 0,
    featured: Boolean(row.featured),
    isNew: Boolean(row.is_new),
    description: row.description || '',
    images: Array.isArray(row.images) ? row.images : [],
    createdAt: row.created_at,
  };
}

function mapInquiryFromDB(row) {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    productSku: row.sku,
    productImage: row.product_image,
    name: row.customer_name,
    phone: row.phone,
    email: row.email || '',
    message: row.message,
    status: row.status,
    source: row.source,
    createdAt: row.created_at,
  };
}

function mapOrderFromDB(row) {
  return {
    id: row.order_ref || row.id,
    customerName: row.customer_name,
    phone: row.phone,
    email: row.email || '',
    address: row.address || '',
    city: row.city || 'Ahmedabad',
    state: row.state || 'Gujarat',
    pincode: row.pincode || '',
    items: Array.isArray(row.items) ? row.items : [],
    totalAmount: Number(row.total_amount) || 0,
    amountInPaise: row.amount_in_paise ? Number(row.amount_in_paise) : Number(row.total_amount) * 100,
    currency: row.currency || 'INR',
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    razorpayOrderId: row.razorpay_order_id,
    razorpayPaymentId: row.razorpay_payment_id,
    paidAt: row.paid_at,
    createdAt: row.created_at,
  };
}

function mapReviewFromDB(row) {
  return {
    id: row.id,
    name: row.reviewer_name,
    rating: Number(row.rating) || 5,
    timeAgo: row.time_label || '',
    badge: row.badge || null,
    text: row.comment,
    ownerReply: row.owner_reply || null,
  };
}

// Multer memory storage for direct Cloudinary streaming (Vercel-compatible)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  },
});

const app = express();
app.use(cors());

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
const RAZORPAY_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || '';

function getRazorpayClient() {
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) return null;
  return new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
}

function timingSafeHexEquals(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// ---- Razorpay Webhook (MUST be mounted before express.json()) ----
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!RAZORPAY_WEBHOOK_SECRET) {
    return res.status(503).json({
      error: 'Razorpay webhook secret is not configured (RAZORPAY_WEBHOOK_SECRET).',
    });
  }

  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.body;
  if (!signature || !Buffer.isBuffer(rawBody)) {
    return res.status(400).json({ error: 'Missing webhook signature or raw body.' });
  }

  const expectedSignature = crypto
    .createHmac('sha256', RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');

  if (!timingSafeHexEquals(expectedSignature, String(signature))) {
    return res.status(400).json({ error: 'Invalid webhook signature.' });
  }

  const supabase = requireSupabase(res);
  if (!supabase) return;

  let payload;
  try {
    payload = JSON.parse(rawBody.toString('utf8'));
  } catch {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }

  const event = payload.event;
  const paymentEntity = payload.payload?.payment?.entity;
  const razorpayOrderId = paymentEntity?.order_id;
  const razorpayPaymentId = paymentEntity?.id;
  const eventKey = `${event}:${razorpayPaymentId || ''}`;

  if (razorpayOrderId && (event === 'payment.captured' || event === 'payment.failed')) {
    const { data: existingEvent } = await supabase
      .from('processed_webhook_events')
      .select('event_key')
      .eq('event_key', eventKey)
      .maybeSingle();

    if (!existingEvent) {
      const { data: order } = await supabase
        .from('orders')
        .select('*')
        .eq('razorpay_order_id', razorpayOrderId)
        .maybeSingle();

      if (order) {
        if (event === 'payment.captured') {
          const capturedAmount = Number(paymentEntity.amount);
          if (capturedAmount === Number(order.total_amount) * 100) {
            await supabase
              .from('orders')
              .update({
                payment_status: 'Paid',
                razorpay_payment_id: razorpayPaymentId || order.razorpay_payment_id,
                order_status: order.order_status === 'Pending Payment' ? 'Processing' : order.order_status,
                paid_at: new Date().toISOString(),
              })
              .eq('id', order.id);
          }
        } else if (event === 'payment.failed' && order.payment_status !== 'Paid') {
          await supabase
            .from('orders')
            .update({
              payment_status: 'Failed',
              razorpay_payment_id: razorpayPaymentId || order.razorpay_payment_id,
            })
            .eq('id', order.id);
        }
      }

      await supabase.from('processed_webhook_events').insert({ event_key: eventKey });
    }
  }

  res.json({ received: true });
});

app.use(express.json({ limit: '5mb' }));

// ---- Health ----
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    brand: 'Bharatnatyam Jewellers',
    supabaseConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
    cloudinaryConfigured: isCloudinaryConfigured,
  });
});

// ---- Admin Auth ----
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {};
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Invalid admin password' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  adminTokens.add(token);
  res.json({ token, message: 'Authenticated successfully' });
});

app.post('/api/admin/logout', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (token) adminTokens.delete(token);
  res.json({ ok: true });
});

app.get('/api/admin/verify', requireAdmin, (_req, res) => {
  res.json({ ok: true });
});

// ---- Image Upload (Admin -> Cloudinary) ----
app.post('/api/upload', requireAdmin, upload.array('images', 8), async (req, res) => {
  if (!isCloudinaryConfigured) {
    return res.status(503).json({
      error:
        'Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your environment variables.',
    });
  }

  const files = req.files || [];
  if (files.length === 0) {
    return res.status(400).json({ error: 'No images provided.' });
  }

  try {
    const uploads = await Promise.all(
      files.map((file) => uploadBufferToCloudinary(file.buffer, 'bharatnatyam-jewellers/products'))
    );
    const urls = uploads.map((u) => u.secure_url);
    const publicIds = uploads.map((u) => u.public_id);
    res.json({ urls, publicIds });
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    res.status(502).json({ error: 'Failed to upload images to Cloudinary.' });
  }
});

// ---- Customer Reviews ----
app.get('/api/reviews', async (_req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json((data || []).map(mapReviewFromDB));
});

// ---- Products ----
app.get('/api/products', async (req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  let query = supabase.from('products').select('*');
  const { category, metalType, occasion, featured, sort } = req.query;

  if (category && category !== 'All') query = query.eq('category', category);
  if (metalType && metalType !== 'All') query = query.eq('metal_type', metalType);
  if (occasion && occasion !== 'All') query = query.eq('occasion', occasion);
  if (featured === 'true') query = query.eq('featured', true);

  if (sort === 'price_asc') query = query.order('price', { ascending: true });
  else if (sort === 'price_desc') query = query.order('price', { ascending: false });
  else query = query.order('created_at', { ascending: false });

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json((data || []).map(mapProductFromDB));
});

app.get('/api/products/:id', async (req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Product not found' });
  res.json(mapProductFromDB(data));
});

app.post('/api/products', requireAdmin, async (req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const body = req.body || {};
  const price = Number(body.price) || 0;
  const gstAmount = Math.round(price * 0.03);
  const goldValue = body.goldValue ? Number(body.goldValue) : Math.round(price * 0.8);
  const makingCharges = body.makingCharges ? Number(body.makingCharges) : Math.max(0, price - goldValue - gstAmount);

  const row = {
    id: `prod-${Date.now()}`,
    name: body.name || 'Untitled Creation',
    sku: body.sku || `BJ-${Math.floor(1000 + Math.random() * 9000)}`,
    category: body.category || 'Gold',
    metal_type: body.metalType || 'Gold',
    metal_purity: body.purity || '22K BIS Hallmarked Gold',
    weight_grams: Number(body.weightGrams) || 0,
    occasion: body.occasion || 'Festive',
    price,
    gold_value: goldValue,
    making_charges: makingCharges,
    gst_amount: gstAmount,
    stock_status: body.stockStatus || 'In Stock',
    stock_count: Number(body.stockCount ?? 1),
    featured: Boolean(body.featured),
    is_new: Boolean(body.isNew ?? true),
    description: body.description || '',
    images: Array.isArray(body.images) ? body.images : [],
  };

  const { data, error } = await supabase.from('products').insert(row).select('*').single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(mapProductFromDB(data));
});

app.put('/api/products/:id', requireAdmin, async (req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const body = req.body || {};
  const updateRow = {};
  if (body.name !== undefined) updateRow.name = body.name;
  if (body.sku !== undefined) updateRow.sku = body.sku;
  if (body.category !== undefined) updateRow.category = body.category;
  if (body.metalType !== undefined) updateRow.metal_type = body.metalType;
  if (body.purity !== undefined) updateRow.metal_purity = body.purity;
  if (body.weightGrams !== undefined) updateRow.weight_grams = Number(body.weightGrams);
  if (body.occasion !== undefined) updateRow.occasion = body.occasion;
  if (body.price !== undefined) updateRow.price = Number(body.price);
  if (body.stockStatus !== undefined) updateRow.stock_status = body.stockStatus;
  if (body.stockCount !== undefined) updateRow.stock_count = Number(body.stockCount);
  if (body.featured !== undefined) updateRow.featured = Boolean(body.featured);
  if (body.description !== undefined) updateRow.description = body.description;
  if (body.images !== undefined) updateRow.images = Array.isArray(body.images) ? body.images : [];

  const { data, error } = await supabase
    .from('products')
    .update(updateRow)
    .eq('id', req.params.id)
    .select('*')
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Product not found' });
  res.json(mapProductFromDB(data));
});

app.delete('/api/products/:id', requireAdmin, async (req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const { error } = await supabase.from('products').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ ok: true });
});

// ---- Inquiries ----
app.get('/api/inquiries', requireAdmin, async (_req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const { data, error } = await supabase
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json((data || []).map(mapInquiryFromDB));
});

app.post('/api/inquiries', async (req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const body = req.body || {};
  if (!body.name || !body.phone || !body.message) {
    return res.status(400).json({ error: 'Name, phone, and message are required.' });
  }

  const row = {
    id: `inq-${Date.now()}`,
    product_id: body.productId || null,
    product_name: body.productName || 'General Inquiry',
    sku: body.productSku || 'GENERAL',
    product_image: body.productImage || null,
    customer_name: body.name,
    phone: body.phone,
    email: body.email || '',
    message: body.message,
    status: 'New',
    source: body.productId ? 'Product Page' : 'Contact Page',
  };

  const { data, error } = await supabase.from('inquiries').insert(row).select('*').single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(mapInquiryFromDB(data));
});

app.patch('/api/inquiries/:id', requireAdmin, async (req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const { data, error } = await supabase
    .from('inquiries')
    .update({ status: req.body.status })
    .eq('id', req.params.id)
    .select('*')
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Inquiry not found' });
  res.json(mapInquiryFromDB(data));
});

// ---- Orders & Real Razorpay Gateway ----
async function computeServerCartFromSupabase(supabase, requestedItems) {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    return { error: 'Cart is empty.' };
  }
  const ids = requestedItems.map((i) => i.id);
  const { data: products, error } = await supabase.from('products').select('*').in('id', ids);
  if (error) return { error: error.message };

  const verifiedItems = [];
  let totalAmount = 0;

  for (const reqItem of requestedItems) {
    const qty = Math.max(1, Math.floor(Number(reqItem.quantity) || 0));
    const product = (products || []).find((p) => p.id === reqItem.id);
    if (!product) return { error: `Product not found: ${reqItem.id}` };
    if (product.stock_status === 'Out of Stock' || product.stock_status === 'Sold Out') {
      return { error: `${product.name} is currently ${product.stock_status}.` };
    }
    totalAmount += Number(product.price) * qty;
    verifiedItems.push({
      id: product.id,
      name: product.name,
      sku: product.sku,
      price: Number(product.price),
      quantity: qty,
      image: Array.isArray(product.images) ? product.images[0] || '' : '',
    });
  }

  return { verifiedItems, totalAmount };
}

app.get('/api/orders', requireAdmin, async (_req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json((data || []).map(mapOrderFromDB));
});

app.post('/api/payments/create-order', async (req, res) => {
  const razorpay = getRazorpayClient();
  if (!razorpay) {
    return res.status(503).json({
      error:
        'Razorpay payment gateway is not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.',
    });
  }

  const supabase = requireSupabase(res);
  if (!supabase) return;

  const body = req.body || {};
  if (!body.customerName || !body.phone || !body.address || !body.pincode) {
    return res.status(400).json({ error: 'Customer name, phone, address, and pincode are required.' });
  }

  const { verifiedItems, totalAmount, error } = await computeServerCartFromSupabase(supabase, body.items);
  if (error) return res.status(400).json({ error });

  const orderNumber = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const amountInPaise = Math.round(totalAmount * 100);

  try {
    const rzpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: orderNumber,
      notes: { customerName: body.customerName, phone: body.phone, localOrderId: orderNumber },
    });

    const { error: insertErr } = await supabase.from('orders').insert({
      id: orderNumber,
      order_ref: orderNumber,
      customer_name: body.customerName,
      phone: body.phone,
      email: body.email || '',
      address: body.address,
      city: body.city || 'Ahmedabad',
      state: body.state || 'Gujarat',
      pincode: body.pincode,
      items: verifiedItems,
      total_amount: totalAmount,
      amount_in_paise: amountInPaise,
      currency: 'INR',
      payment_method: `Razorpay (${body.paymentChannel || 'Online'})`,
      payment_status: 'Pending',
      order_status: 'Pending Payment',
      razorpay_order_id: rzpOrder.id,
      razorpay_payment_id: null,
    });

    if (insertErr) return res.status(500).json({ error: insertErr.message });

    res.status(201).json({
      keyId: RAZORPAY_KEY_ID,
      razorpayOrderId: rzpOrder.id,
      amount: amountInPaise,
      currency: 'INR',
      orderId: orderNumber,
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    res.status(502).json({ error: 'Failed to create Razorpay order.' });
  }
});

app.post('/api/payments/verify', async (req, res) => {
  if (!RAZORPAY_KEY_SECRET) {
    return res.status(503).json({
      error: 'Razorpay payment gateway is not configured (missing RAZORPAY_KEY_SECRET).',
    });
  }

  const supabase = requireSupabase(res);
  if (!supabase) return;

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing required payment verification fields.' });
  }

  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('order_ref', orderId)
    .eq('razorpay_order_id', razorpay_order_id)
    .maybeSingle();

  if (!order) {
    return res.status(404).json({ error: 'Order not found for this Razorpay order ID.' });
  }

  const expectedSignature = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (!timingSafeHexEquals(expectedSignature, String(razorpay_signature))) {
    await supabase.from('orders').update({ payment_status: 'Failed' }).eq('id', order.id);
    return res.status(400).json({ error: 'Payment signature verification failed. Order marked as Failed.' });
  }

  const { data: updated, error } = await supabase
    .from('orders')
    .update({
      payment_status: 'Paid',
      razorpay_payment_id,
      order_status: 'Processing',
      paid_at: new Date().toISOString(),
    })
    .eq('id', order.id)
    .select('*')
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ verified: true, order: mapOrderFromDB(updated) });
});

app.post('/api/orders', async (req, res) => {
  const body = req.body || {};
  if (body.paymentMethod !== 'store') {
    return res.status(400).json({
      error: 'Online payments must go through POST /api/payments/create-order and /api/payments/verify.',
    });
  }
  if (!body.customerName || !body.phone) {
    return res.status(400).json({ error: 'Customer name and phone are required.' });
  }

  const supabase = requireSupabase(res);
  if (!supabase) return;

  const { verifiedItems, totalAmount, error } = await computeServerCartFromSupabase(supabase, body.items);
  if (error) return res.status(400).json({ error });

  const orderNumber = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  const { data, error: insertErr } = await supabase
    .from('orders')
    .insert({
      id: orderNumber,
      order_ref: orderNumber,
      customer_name: body.customerName,
      phone: body.phone,
      email: body.email || '',
      address: body.address || '',
      city: body.city || 'Ahmedabad',
      state: body.state || 'Gujarat',
      pincode: body.pincode || '',
      items: verifiedItems,
      total_amount: totalAmount,
      amount_in_paise: totalAmount * 100,
      currency: 'INR',
      payment_method: 'Book Appointment / Pay at Ahmedabad Store',
      payment_status: 'Pending',
      order_status: 'Appointment Requested',
    })
    .select('*')
    .single();

  if (insertErr) return res.status(500).json({ error: insertErr.message });
  res.status(201).json(mapOrderFromDB(data));
});

app.patch('/api/orders/:id', requireAdmin, async (req, res) => {
  const supabase = requireSupabase(res);
  if (!supabase) return;

  const updateRow = {};
  if (req.body.orderStatus) updateRow.order_status = req.body.orderStatus;
  if (req.body.paymentStatus) updateRow.payment_status = req.body.paymentStatus;

  const { data, error } = await supabase
    .from('orders')
    .update(updateRow)
    .eq('order_ref', req.params.id)
    .select('*')
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: 'Order not found' });
  res.json(mapOrderFromDB(data));
});

// Serve built frontend in local production mode (Vercel serves dist/ directly via vercel.json)
const distPath = path.join(ROOT_DIR, 'dist');
if (!process.env.VERCEL && fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
}

// Start server only when running standalone (not inside Vercel Serverless)
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Bharatnatyam Jewellers API running on http://localhost:${PORT}`);
  });
}

export default app;
