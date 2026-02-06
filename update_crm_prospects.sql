-- 1. Add AI fields to CRM Customers for individual cards
alter table crm_customers 
add column if not exists ai_buying_pattern text, 
add column if not exists ai_strategy_advice text;

-- 2. Add Vector & Competitor fields to Prospects for Discovery
alter table prospects 
add column if not exists embedding vector(768),
add column if not exists industry text,
add column if not exists revenue_range text,
add column if not exists employee_count text,
add column if not exists competitor_stack text[]; 

-- 3. Create Vector Search Function for Prospects
create or replace function match_prospects (
  query_embedding vector(768),
  match_threshold float,
  match_count int
)
returns table (
  id uuid,
  company_name text,
  industry text,
  description text,
  competitor_stack text[],
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    prospects.id,
    prospects.company_name,
    prospects.industry,
    prospects.description,
    prospects.competitor_stack,
    1 - (prospects.embedding <=> query_embedding) as similarity
  from prospects
  where 1 - (prospects.embedding <=> query_embedding) > match_threshold
  order by prospects.embedding <=> query_embedding
  limit match_count;
end;
$$;
