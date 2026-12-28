-- ============================================================================
-- ZELO — Correção segura de políticas RLS
-- ============================================================================
-- O que este script faz:
--   - ADICIONA políticas de leitura/gravação nas 4 tabelas do Zelo.
--   - NÃO apaga tabelas, NÃO remove dados, NÃO altera colunas.
--   - Usa DROP IF EXISTS antes de criar, para não falhar se já existir algo.
--
-- Quando usar:
--   Só depois de confirmar que o banco está sem políticas RLS
--   (consulta 6 retornou "No rows returned").
--
-- Onde executar:
--   Supabase Dashboard > SQL Editor > cole e rode.
-- ============================================================================

-- ------------------------------------------------------------
-- 1. profiles — leitura pública (emergencia.html sem login)
-- ------------------------------------------------------------
drop policy if exists "Public read profiles for emergency" on public.profiles;
create policy "Public read profiles for emergency"
  on public.profiles for select to anon
  using (true);

-- Usuário autenticado vê/edita/exclui apenas seus próprios perfis
drop policy if exists "Users can view own profiles" on public.profiles;
create policy "Users can view own profiles"
  on public.profiles for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own profiles" on public.profiles;
create policy "Users can insert own profiles"
  on public.profiles for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own profiles" on public.profiles;
create policy "Users can update own profiles"
  on public.profiles for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own profiles" on public.profiles;
create policy "Users can delete own profiles"
  on public.profiles for delete to authenticated
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- 2. lost_reports — mural público de alertas ativos
-- ------------------------------------------------------------
drop policy if exists "Public read active lost reports" on public.lost_reports;
create policy "Public read active lost reports"
  on public.lost_reports for select to anon
  using (resolved_at is null and expires_at > now());

-- Usuário autenticado insere/atualiza apenas alertas de seus próprios perfis
drop policy if exists "Users can insert lost reports for own profiles" on public.lost_reports;
create policy "Users can insert lost reports for own profiles"
  on public.lost_reports for insert to authenticated
  with check (
    exists (
      select 1 from public.profiles p
      where p.id = lost_reports.profile_id
        and p.user_id = auth.uid()
    )
  );

drop policy if exists "Users can update own lost reports" on public.lost_reports;
create policy "Users can update own lost reports"
  on public.lost_reports for update to authenticated
  using (
    exists (
      select 1 from public.profiles p
      where p.id = lost_reports.profile_id
        and p.user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- 3. profile_guardians — vínculos de responsáveis
-- ------------------------------------------------------------
drop policy if exists "Guardians can view own profile links" on public.profile_guardians;
create policy "Guardians can view own profile links"
  on public.profile_guardians for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Guardians can manage own links" on public.profile_guardians;
create policy "Guardians can manage own links"
  on public.profile_guardians for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ------------------------------------------------------------
-- 4. profile_invites — códigos de convite
-- ------------------------------------------------------------
drop policy if exists "Public read invites" on public.profile_invites;
create policy "Public read invites"
  on public.profile_invites for select to anon
  using (true);

drop policy if exists "Users can manage own invites" on public.profile_invites;
create policy "Users can manage own invites"
  on public.profile_invites for all to authenticated
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

-- ============================================================================
-- FIM — Após rodar, teste:
--   1. emergencia.html?id=<UUID_de_um_perfil>
--   2. painel.html (com login)
--   3. configurador.html (salvar/atualizar)
-- ============================================================================
