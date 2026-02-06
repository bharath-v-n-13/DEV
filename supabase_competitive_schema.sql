-- Create a table for Competitive Intelligence Battlecards
create table if not exists competitive_battlecards (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Core Identity
  thermo_product text not null,
  competitor_company text not null,
  competitor_product text not null,
  
  -- High Level Assessment
  comparative_position text, -- e.g. "Thermo Advantage", "Neutral"
  net_assessment_summary text,
  customer_decision_driver text,
  
  -- Detailed Analysis (Stored as JSONB for flexibility)
  -- Contains: competitor_strengths, competitor_cons, thermo_strengths, thermo_cons (each with technical, workflow, commercial)
  details jsonb,
  
  -- Vector embedding for semantic search (optional, for finding relevant battlecards via natural language)
  embedding vector(768) 
);

-- Enable Row Level Security (RLS)
alter table competitive_battlecards enable row level security;

-- Create a policy for reading (public for now, or authenticated)
create policy "Allow public read access"
  on competitive_battlecards
  for select
  to anon
  using (true);

-- Create a policy for inserting (service role only ideally, but anon for dev script)
create policy "Allow public insert usage"
  on competitive_battlecards
  for insert
  to anon
  with check (true);
