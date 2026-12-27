import 'dotenv/config';
import { getSupabase } from './supabase.js';
import { seedProducts, seedInquiries, seedOrders, seedReviews } from './seed.js';

const supabase = getSupabase();
if (!supabase) {
  console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env');
  process.exit(1);
}

async function runSeed() {
  console.log('Seeding Supabase database for Bharatnatyam Jewellers...');

  // 1. Products
  const productRows = seedProducts.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    category: p.category,
    metal_type: p.metalType,
    metal_purity: p.purity,
    weight_grams: p.weightGrams,
    occasion: p.occasion,
    price: p.price,
    gold_value: p.goldValue,
    making_charges: p.makingCharges,
    gst_amount: p.gstAmount,
    stock_status: p.stockStatus,
    stock_count: p.stockCount,
    featured: p.featured,
    is_new: p.isNew,
    description: p.description,
    images: p.images || [],
    created_at: p.createdAt,
  }));

  const { error: prodErr } = await supabase.from('products').upsert(productRows, { onConflict: 'id' });
  if (prodErr) console.error('Products seed error:', prodErr.message);
  else console.log(`Seeded ${productRows.length} products.`);

  // 2. Inquiries
  const inquiryRows = seedInquiries.map((i) => ({
    id: i.id,
    product_id: i.productId || null,
    product_name: i.productName,
    sku: i.productSku,
    product_image: i.productImage || null,
    customer_name: i.name,
    phone: i.phone,
    email: i.email || '',
    message: i.message,
    status: i.status,
    source: i.source,
    created_at: i.createdAt,
  }));

  const { error: inqErr } = await supabase.from('inquiries').upsert(inquiryRows, { onConflict: 'id' });
  if (inqErr) console.error('Inquiries seed error:', inqErr.message);
  else console.log(`Seeded ${inquiryRows.length} inquiries.`);

  // 3. Orders
  const orderRows = seedOrders.map((o) => ({
    id: o.id,
    order_ref: o.id,
    customer_name: o.customerName,
    phone: o.phone,
    email: o.email || '',
    address: o.address || '',
    city: o.city || 'Ahmedabad',
    state: o.state || 'Gujarat',
    pincode: o.pincode || '',
    items: o.items || [],
    total_amount: o.totalAmount,
    amount_in_paise: o.totalAmount * 100,
    currency: 'INR',
    payment_method: o.paymentMethod,
    payment_status: o.paymentStatus,
    order_status: o.orderStatus,
    razorpay_order_id: null,
    razorpay_payment_id: o.razorpayPaymentId || null,
    created_at: o.createdAt,
  }));

  const { error: ordErr } = await supabase.from('orders').upsert(orderRows, { onConflict: 'id' });
  if (ordErr) console.error('Orders seed error:', ordErr.message);
  else console.log(`Seeded ${orderRows.length} orders.`);

  // 4. Reviews
  const reviewRows = seedReviews.map((r) => ({
    id: r.id,
    reviewer_name: r.name,
    rating: r.rating,
    time_label: r.timeAgo,
    badge: r.badge || null,
    comment: r.text,
    owner_reply: r.ownerReply || null,
  }));

  const { error: revErr } = await supabase.from('reviews').upsert(reviewRows, { onConflict: 'id' });
  if (revErr) console.error('Reviews seed error:', revErr.message);
  else console.log(`Seeded ${reviewRows.length} Google customer reviews.`);

  console.log('Supabase seed complete.');
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
