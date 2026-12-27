-- Bharatnatyam Jewellers — Supabase PostgreSQL Schema
-- Paste and run this in the Supabase SQL Editor.

-- 1. Products
create table if not exists public.products (
  id text primary key,
  name text not null,
  sku text unique not null,
  category text not null default 'Gold',
  metal_type text not null default 'Gold',
  metal_purity text not null default '22K BIS Hallmarked Gold',
  weight_grams numeric(10, 2) not null default 0,
  occasion text not null default 'Festive',
  price integer not null default 0,
  gold_value integer not null default 0,
  making_charges integer not null default 0,
  gst_amount integer not null default 0,
  stock_status text not null default 'In Stock',
  stock_count integer not null default 1,
  featured boolean not null default false,
  is_new boolean not null default true,
  description text not null default '',
  images jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Customer Inquiries
create table if not exists public.inquiries (
  id text primary key,
  product_id text references public.products(id) on delete set null,
  product_name text not null default 'General Inquiry',
  sku text not null default 'GENERAL',
  product_image text,
  customer_name text not null,
  phone text not null,
  email text not null default '',
  message text not null,
  status text not null default 'New',
  source text not null default 'Contact Page',
  created_at timestamptz not null default now()
);

-- 3. Orders
create table if not exists public.orders (
  id text primary key,
  order_ref text unique not null,
  customer_name text not null,
  phone text not null,
  email text not null default '',
  address text not null default '',
  city text not null default 'Ahmedabad',
  state text not null default 'Gujarat',
  pincode text not null default '',
  items jsonb not null default '[]'::jsonb,
  total_amount integer not null default 0,
  amount_in_paise integer,
  currency text not null default 'INR',
  payment_method text not null default 'Book Appointment / Pay at Ahmedabad Store',
  payment_status text not null default 'Pending',
  order_status text not null default 'Processing',
  razorpay_order_id text,
  razorpay_payment_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. Customer Reviews
create table if not exists public.reviews (
  id text primary key,
  reviewer_name text not null,
  rating integer not null default 5,
  time_label text not null default '',
  badge text,
  comment text not null,
  owner_reply text,
  created_at timestamptz not null default now()
);

-- 5. Idempotency table for Razorpay Webhook events
create table if not exists public.processed_webhook_events (
  event_key text primary key,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_created_at on public.products(created_at desc);
create index if not exists idx_inquiries_created_at on public.inquiries(created_at desc);
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_razorpay_order_id on public.orders(razorpay_order_id);
