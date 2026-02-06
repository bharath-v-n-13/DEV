-- Enable pgvector extension if not already enabled
create extension if not exists vector;

-- 1. CRM Customers Table
-- Stores historical customer data ingested from CSV
create table if not exists crm_customers (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  external_id text, -- ID from the CSV
  company_name text not null,
  industry text,
  region text,
  total_spend numeric,
  last_purchase_date timestamp with time zone,
  
  -- AI Analysis Fields
  embedding vector(768) -- Embedding of company description/metadata for look-alike search
);

-- 2. CRM Purchases Table
-- Stores individual transactions
create table if not exists crm_purchases (
  id uuid default gen_random_uuid() primary key,
  customer_id uuid references crm_customers(id) on delete cascade,
  product_name text not null,
  category text,
  amount numeric,
  purchase_date timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. CRM Patterns Table
-- Stores AI-identified buying patterns
create table if not exists crm_patterns (
  id uuid default gen_random_uuid() primary key,
  pattern_name text not null, -- e.g. "Biotech Expansion"
  description text,
  affected_industries text[],
  typical_products text[],
  confidence_score numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies
alter table crm_customers enable row level security;
alter table crm_purchases enable row level security;
alter table crm_patterns enable row level security;

create policy "Allow all access to crm_customers" on crm_customers for all using (true) with check (true);
create policy "Allow all access to crm_purchases" on crm_purchases for all using (true) with check (true);
create policy "Allow all access to crm_patterns" on crm_patterns for all using (true) with check (true);
