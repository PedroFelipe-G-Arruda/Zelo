-- ============================================================================
-- ZELO — Script de Inspeção do Supabase
-- ============================================================================
-- Execute este script no SQL Editor do Supabase (dashboard.supabase.com > SQL Editor)
-- para entender o estado atual do banco de dados antes de fazer qualquer alteração.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. QUAL PROJETO / BANCO ESTAMOS USANDO?
-- ----------------------------------------------------------------------------
select current_database() as banco_atual,
       current_user as usuario_atual,
       version() as versao_postgres;

-- ----------------------------------------------------------------------------
-- 2. QUAIS TABELAS EXISTEM NO SCHEMA PUBLIC?
-- ----------------------------------------------------------------------------
select table_name
from information_schema.tables
where table_schema = 'public'
  and table_type = 'BASE TABLE'
order by table_name;

-- ----------------------------------------------------------------------------
-- 3. COLUNAS DE CADA TABELA (estrutura detalhada)
-- ----------------------------------------------------------------------------
select table_name,
       column_name,
       data_type,
       is_nullable,
       column_default
from information_schema.columns
where table_schema = 'public'
order by table_name, ordinal_position;

-- ----------------------------------------------------------------------------
-- 4. CHAVES ESTRANGEIRA (relacionamentos entre tabelas)
-- ----------------------------------------------------------------------------
select
  tc.table_name as tabela_origem,
  kcu.column_name as coluna,
  ccu.table_name as tabela_destino,
  ccu.column_name as coluna_destino
from information_schema.table_constraints tc
join information_schema.key_column_usage kcu
  on tc.constraint_name = kcu.constraint_name
  and tc.table_schema = kcu.table_schema
join information_schema.constraint_column_usage ccu
  on ccu.constraint_name = tc.constraint_name
  and ccu.table_schema = tc.table_schema
where tc.constraint_type = 'FOREIGN KEY'
  and tc.table_schema = 'public'
order by tc.table_name, kcu.column_name;

-- ----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS) — Está ativo?
-- ----------------------------------------------------------------------------
select relname as tabela,
       relrowsecurity as rls_ativo,
       relforcerowsecurity as rls_forcado
from pg_class
where relnamespace = 'public'::regnamespace
  and relkind = 'r'
order by relname;

-- ----------------------------------------------------------------------------
-- 6. POLÍTICAS DE RLS (quem pode fazer o quê)
-- ----------------------------------------------------------------------------
select
  polrelid::regclass as tabela,
  polname as nome_politica,
  case polcmd
    when 'r' then 'SELECT'
    when 'a' then 'INSERT'
    when 'w' then 'UPDATE'
    when 'd' then 'DELETE'
    else polcmd::text
  end as operacao,
  polqual::text as condicao_uso,
  polwithcheck::text as condicao_insercao
from pg_policy
where polrelid::regnamespace = 'public'::regnamespace
order by polrelid::regclass::text, polname;

-- ----------------------------------------------------------------------------
-- 7. PERMISSÕES CONCEDIDAS (GRANTS)
-- ----------------------------------------------------------------------------
select
  grantee as usuario_ou_role,
  table_name as tabela,
  privilege_type as permissao
from information_schema.table_privileges
where table_schema = 'public'
order by table_name, grantee, privilege_type;

-- ----------------------------------------------------------------------------
-- 8. SEQUENCES (usadas para IDs automáticos, se houver)
-- ----------------------------------------------------------------------------
select sequence_name,
       data_type,
       start_value,
       increment
from information_schema.sequences
where sequence_schema = 'public'
order by sequence_name;

-- ----------------------------------------------------------------------------
-- 9. FUNÇÕES / PROCEDIMENTOS (RPCs, como redeem_invite, get_profile_guardians)
-- ----------------------------------------------------------------------------
select
  n.nspname as schema,
  p.proname as nome_funcao,
  pg_get_function_arguments(p.oid) as argumentos,
  pg_get_function_result(p.oid) as retorno
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
order by p.proname;

-- ----------------------------------------------------------------------------
-- 10. VERIFICAÇÃO ESPECÍFICA: TABELAS ESPERADAS PELO ZELO
-- ----------------------------------------------------------------------------
-- Verifica se as tabelas principais existem
select
  to_regclass('public.profiles') as tabela_profiles,
  to_regclass('public.lost_reports') as tabela_lost_reports,
  to_regclass('public.profile_guardians') as tabela_profile_guardians,
  to_regclass('public.profile_invites') as tabela_profile_invites;

-- ----------------------------------------------------------------------------
-- 11. VERIFICAÇÃO ESPECÍFICA: COLUNAS ESPERADAS NA TABELA profiles
-- ----------------------------------------------------------------------------
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name = 'profiles'
order by ordinal_position;

-- ----------------------------------------------------------------------------
-- 12. VERIFICAÇÃO ESPECÍFICA: COLUNAS ESPERADAS NA TABELA lost_reports
-- ----------------------------------------------------------------------------
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and table_name = 'lost_reports'
order by ordinal_position;

-- ----------------------------------------------------------------------------
-- 13. CONTAGEM DE LINHAS (visão rápida dos dados)
-- ----------------------------------------------------------------------------
-- Descomente as linhas abaixo conforme as tabelas existirem
/*
select 'profiles' as tabela, count(*) as total from public.profiles
union all
select 'lost_reports', count(*) from public.lost_reports
union all
select 'profile_guardians', count(*) from public.profile_guardians
union all
select 'profile_invites', count(*) from public.profile_invites;
*/

-- ----------------------------------------------------------------------------
-- 14. PERFIS EXISTENTES (debug rápido)
-- ----------------------------------------------------------------------------
-- select id, child_name, is_lost, active, public_token, user_id, created_at
-- from public.profiles
-- order by created_at desc
-- limit 20;

-- ----------------------------------------------------------------------------
-- 15. ALERTAS ATIVOS (debug rápido)
-- ----------------------------------------------------------------------------
-- select lr.id, p.child_name, lr.last_seen_location, lr.city,
--        lr.expires_at, lr.resolved_at, lr.created_at
-- from public.lost_reports lr
-- join public.profiles p on p.id = lr.profile_id
-- order by lr.created_at desc
-- limit 20;

-- ============================================================================
-- FIM DO SCRIPT
-- ============================================================================
