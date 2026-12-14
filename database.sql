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


-- 1. Adiciona a coluna 'is_lost' na tabela profiles (para sinalizar perdido)
alter table public.profiles add column if not exists is_lost boolean default false;

-- 2. Cria a tabela de alertas (histórico de desaparecimentos)
create table if not exists public.lost_reports (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references public.profiles(id) on delete cascade not null,
  last_seen_location text,
  expires_at timestamptz not null,
  resolved_at timestamptz,
  created_at timestamptz default now() not null
);

-- 3. Ativa a segurança
alter table public.lost_reports enable row level security;

-- 4. Permite leitura pública dos alertas ativos (para a página de perdidos)
create policy "Public read active lost reports"
  on public.lost_reports for select to anon
  using (resolved_at is null and expires_at > now());

-- 5. Permite inserção e atualização (temporário, sem login)
create policy "Public insert lost reports"
  on public.lost_reports for insert to anon with check (true);

create policy "Public update lost reports"
  on public.lost_reports for update to anon using (true);

-- 6. Libera permissões de acesso
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to anon, authenticated;
grant select, insert, update on public.lost_reports to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

-- 7. Atualiza a regra de atualização dos perfis (para podermos marcar is_lost = true)
drop policy if exists "Public update profiles" on public.profiles;
create policy "Public update profiles"
  on public.profiles for update to anon using (true) with check (true);





  -- 1. Garante que a coluna is_lost existe
alter table public.profiles add column if not exists is_lost boolean default false;

-- 2. Garante que a tabela de alertas existe
create table if not exists public.lost_reports (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references public.profiles(id) on delete cascade not null,
  last_seen_location text,
  expires_at timestamptz not null,
  resolved_at timestamptz,
  created_at timestamptz default now() not null
);

-- 3. Remove as regras antigas e cria as novas (para não dar erro)
drop policy if exists "Public read active lost reports" on public.lost_reports;
drop policy if exists "Public insert lost reports" on public.lost_reports;
drop policy if exists "Public update lost reports" on public.lost_reports;

alter table public.lost_reports enable row level security;

create policy "Public read active lost reports"
  on public.lost_reports for select to anon using (true); -- Libera leitura total para o mural

create policy "Public insert lost reports"
  on public.lost_reports for insert to anon with check (true);

create policy "Public update lost reports"
  on public.lost_reports for update to anon using (true) with check (true);

-- 4. Dá as permissões de acesso
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to anon, authenticated;
grant select, insert, update on public.lost_reports to anon, authenticated;


-- 1. Remove as políticas antigas e permissivas
drop policy if exists "Public read profiles" on public.profiles;
drop policy if exists "Public insert profiles" on public.profiles;
drop policy if exists "Public update profiles" on public.profiles;
drop policy if exists "Public delete profiles" on public.profiles;

drop policy if exists "Public read active lost reports" on public.lost_reports;
drop policy if exists "Public insert lost reports" on public.lost_reports;
drop policy if exists "Public update lost reports" on public.lost_reports;

-- 2. Cria a coluna user_id na tabela profiles (se não existir)
alter table public.profiles add column if not exists user_id uuid references auth.users(id) on delete cascade;

-- 3. Cria novas políticas seguras
-- LEITURA PÚBLICA (necessário para a página de emergência funcionar sem login)
create policy "Public read profiles for emergency"
  on public.profiles for select to anon
  using (true);

-- LEITURA PARA O DONO (permite que o usuário logado veja seus perfis no painel)
create policy "Users can view own profiles"
  on public.profiles for select to authenticated
  using ( (select auth.uid()) = user_id );

-- INSERÇÃO (só o dono pode criar um perfil)
create policy "Users can insert own profiles"
  on public.profiles for insert to authenticated
  with check ( (select auth.uid()) = user_id );

-- ATUALIZAÇÃO (só o dono pode editar)
create policy "Users can update own profiles"
  on public.profiles for update to authenticated
  using ( (select auth.uid()) = user_id )
  with check ( (select auth.uid()) = user_id );

-- EXCLUSÃO (só o dono pode deletar)
create policy "Users can delete own profiles"
  on public.profiles for delete to authenticated
  using ( (select auth.uid()) = user_id );

-- As regras para lost_reports (perdidos) continuam públicas para leitura,
-- mas a inserção e atualização agora exigem que o usuário seja o dono do perfil.
drop policy if exists "Public insert lost reports" on public.lost_reports;
drop policy if exists "Public update lost reports" on public.lost_reports;

create policy "Users can insert lost reports for own profiles"
  on public.lost_reports for insert to authenticated
  with check ( exists (select 1 from public.profiles p where p.id = lost_reports.profile_id and p.user_id = (select auth.uid())) );

create policy "Users can update own lost reports"
  on public.lost_reports for update to authenticated
  using ( exists (select 1 from public.profiles p where p.id = lost_reports.profile_id and p.user_id = (select auth.uid())) );