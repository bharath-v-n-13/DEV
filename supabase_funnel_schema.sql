-- Enable pgvector extension for similarity search (Look-alike engine)
create extension if not exists vector;

-- 1. ICP Definitions Table
-- Stores the user-defined Ideal Customer Profiles
create table if not exists icp_definitions (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null, -- e.g. "Enterprise Fintech"
  description text,
  target_industries text[],
  company_size_range text,
  revenue_range text,
  key_characteristics text[], -- e.g. "High growth", "Recent funding"
  is_active boolean default false
);

-- 2. Accounts Table (Refining 'prospects' to be more robust)
create table if not exists accounts (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  company_name text not null,
  website text,
  industry text,
  employee_count text,
  revenue_range text,
  description text,
  
  -- AI Analysis Fields
  fit_score integer, -- 0-100
  icp_match_reason text, -- "Why this account?"
  executive_summary text,
  
  -- Vector embedding for Look-alike search (384 dimensions for small models, or 768 for Gemini)
  -- We'll use 768 as a placeholder for Gemini embeddings
  embedding vector(768)
);

-- 3. Buying Signals Table
-- Links an account to specific time-based signals (e.g., "Funding Round", "Hiring Spree")
create table if not exists account_signals (
  id uuid default gen_random_uuid() primary key,
  account_id uuid references accounts(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  signal_type text, -- "Funding", "Hiring", "News", "Usage"
  description text,
  detected_at timestamp with time zone default now()
);

-- Enable RLS
alter table icp_definitions enable row level security;
alter table accounts enable row level security;
alter table account_signals enable row level security;

-- Open Access Policies (For MVP/Dev Simplicity)
create policy "Allow all access to icp_definitions" on icp_definitions for all using (true) with check (true);
create policy "Allow all access to accounts" on accounts for all using (true) with check (true);
create policy "Allow all access to account_signals" on account_signals for all using (true) with check (true);
