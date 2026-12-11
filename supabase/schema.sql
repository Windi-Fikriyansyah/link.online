-- Jalankan script ini di Supabase Dashboard -> SQL Editor

-- 1. Tabel Customers
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabel Transactions
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  reference text not null unique,
  transaction_id text,
  product_slug text,
  product_title text not null,
  amount integer not null,
  currency text not null default 'IDR',
  payment_method text not null,
  payment_channel text,
  status text not null default 'pending',
  va_number text,
  qr_url text,
  qr_content text,
  payment_url text,
  expired_at timestamptz,
  raw_response jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index untuk pencarian cepat
create index if not exists idx_transactions_customer_id on public.transactions(customer_id);
create index if not exists idx_transactions_status on public.transactions(status);
create index if not exists idx_transactions_transaction_id on public.transactions(transaction_id);

-- Aktifkan Row Level Security (akses tulis/baca lewat server menggunakan service_role key)
alter table public.customers enable row level security;
alter table public.transactions enable row level security;
