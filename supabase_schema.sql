-- Create a table for leads
create table leads (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  email text,
  linkedin_url text,
  company text,
  job_title text,
  status text default 'new' check (status in ('new', 'contacted', 'qualified', 'closed', 'rejected')),
  summary text,
  raw_data jsonb
);

-- Set up Row Level Security (RLS)
-- For development, we might want to allow public access or authenticated access depending on the auth setup.
-- If you are not using Auth yet, you might need to disable RLS or add a policy for anon access (NOT RECOMMENDED FOR PRODUCTION).

alter table leads enable row level security;

create policy "Enable read access for all users"
on "public"."leads"
as PERMISSIVE
for SELECT
to public
using (true);

create policy "Enable insert access for all users"
on "public"."leads"
as PERMISSIVE
for INSERT
to public
with check (true);

create policy "Enable update access for all users"
on "public"."leads"
as PERMISSIVE
for UPDATE
to public
using (true);
