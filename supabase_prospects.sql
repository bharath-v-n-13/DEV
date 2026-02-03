-- Create a table for prospects (matching the upload page)
create table prospects (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  company_name text not null,
  website text,
  status text default 'new'
);

-- Enable RLS
alter table prospects enable row level security;

-- Policies
create policy "Enable read access for all users"
on "public"."prospects"
as PERMISSIVE
for SELECT
to public
using (true);

create policy "Enable insert access for all users"
on "public"."prospects"
as PERMISSIVE
for INSERT
to public
with check (true);

create policy "Enable update access for all users"
on "public"."prospects"
as PERMISSIVE
for UPDATE
to public
using (true);
