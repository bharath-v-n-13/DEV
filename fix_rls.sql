-- The error "new row violates row-level security policy" means the database is blocking the update.
-- Since we are in development, the quickest fix is to simply disable RLS (Row Level Security) for the prospects table.
-- Run this single line in your Supabase SQL Editor:

alter table prospects disable row level security;
