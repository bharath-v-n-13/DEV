-- Add missing columns to prospects table to support enrichment
alter table prospects 
add column if not exists description text,
add column if not exists signals jsonb,
add column if not exists contact_email text,
add column if not exists score integer;
