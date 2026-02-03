-- Ensure raw_data column exists for storing the full AI analysis
alter table prospects add column if not exists raw_data jsonb;
