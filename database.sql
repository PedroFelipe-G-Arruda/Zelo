-- ============================================
-- ZELO — Schema inicial
-- ============================================

-- 1. Cria a tabela do zero
create table public.profiles (
  id uuid default gen_random_uuid() primary key,
  child_name text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz default now() not null
);

-- 2. Ativa a segurança (RLS)
alter table public.profiles enable row level security;

-- 3. Cria as políticas de acesso
create policy "Public read profiles" 
  on public.profiles for select to anon using (true);

create policy "Public insert profiles" 
  on public.profiles for insert to anon with check (true);

create policy "Public delete profiles" 
  on public.profiles for delete to anon using (true);

-- 4. Dá as permissões necessárias (essencial no Supabase novo)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to anon, authenticated;

