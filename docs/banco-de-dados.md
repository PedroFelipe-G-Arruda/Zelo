# Zelo — Banco de Dados (Supabase)

Este documento descreve o schema atual do banco, refletindo o arquivo `database.sql` na raiz do projeto.

## Tabelas

### 1. `public.profiles`

Armazena os perfis das crianças. Cada perfil pertence a um usuário autenticado (`user_id`).

```sql
create table public.profiles (
  id uuid default gen_random_uuid() primary key,
  child_name text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz default now() not null,
  is_lost boolean default false,
  user_id uuid references auth.users(id) on delete cascade
);
```

#### Estrutura do campo `data` (JSONB)

O campo `data` guarda toda a configuração do perfil no formato usado pelo `configurador.html` e `emergencia.html`:

```json
{
  "child": {
    "name": "Beatriz",
    "initial": "BV",
    "birthDate": "2018-05-12",
    "age": "8 anos",
    "bloodType": "O+",
    "planName": "Unimed",
    "callMessage": "Se esta mochila foi encontrada, ligue para os pais agora.",
    "showAge": true,
    "showBloodType": true,
    "showPlanTile": true
  },
  "contacts": [
    {
      "role": "Mãe",
      "name": "Maria",
      "phone": "(11) 99999-1111",
      "whatsapp": true,
      "color": "azul",
      "show": true
    }
  ],
  "allergies": {
    "show": true,
    "items": [
      {
        "icon": "🥜",
        "title": "Alergia a amendoim",
        "text": "Amendoim e derivados"
      }
    ]
  },
  "medications": {
    "show": true,
    "items": [
      {
        "icon": "💨",
        "title": "Salbutamol",
        "text": "Bombinha para asma"
      }
    ],
    "warning": "Não administrar sem orientação dos pais ou médica."
  },
  "condition": {
    "show": true,
    "title": "Asma leve",
    "text": "Uso de bombinha em dias frios."
  },
  "communication": {
    "show": true,
    "title": "Fala normalmente",
    "text": "Pode ficar tímido com estranhos — fale com calma."
  },
  "healthPlan": {
    "show": true,
    "name": "Unimed",
    "text": "Carteirinha física na mochila."
  },
  "finalMessage": {
    "text": "Se a criança estiver sozinha, fique com ela e ligue para um dos contatos."
  }
}
```

### 2. `public.lost_reports`

Armazena alertas de desaparecimento vinculados a perfis.

```sql
create table public.lost_reports (
  id uuid default gen_random_uuid() primary key,
  profile_id uuid references public.profiles(id) on delete cascade not null,
  last_seen_location text,
  expires_at timestamptz not null,
  resolved_at timestamptz,
  created_at timestamptz default now() not null
);
```

### 3. Tabelas implícitas (via Supabase Auth)
- `auth.users` — usuários cadastrados (gerenciado pelo Supabase Auth)

---

## Row Level Security (RLS)

As políticas abaixo estão em `database.sql` e devem ser aplicadas no Supabase.

### `profiles`

| Política | Tipo | Usuário | Condição |
|----------|------|---------|----------|
| Public read profiles for emergency | SELECT | `anon` | `true` (permite emergencia.html sem login) |
| Users can view own profiles | SELECT | `authenticated` | `auth.uid() = user_id` |
| Users can insert own profiles | INSERT | `authenticated` | `auth.uid() = user_id` |
| Users can update own profiles | UPDATE | `authenticated` | `auth.uid() = user_id` |
| Users can delete own profiles | DELETE | `authenticated` | `auth.uid() = user_id` |

> A leitura pública é intencional: a página de emergência precisa ser acessível por qualquer pessoa com o link/NFC.

### `lost_reports`

| Política | Tipo | Usuário | Condição |
|----------|------|---------|----------|
| Public read active lost reports | SELECT | `anon` | `true` (mural público) |
| Users can insert lost reports for own profiles | INSERT | `authenticated` | dono do `profile_id` |
| Users can update own lost reports | UPDATE | `authenticated` | dono do `profile_id` |

---

## Permissões (grants)

```sql
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to anon, authenticated;
grant select, insert, update on public.lost_reports to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
```

---

## Comandos úteis para verificação

### Verificar se as tabelas existem
```sql
select to_regclass('public.profiles');
select to_regclass('public.lost_reports');
```

### Verificar colunas de profiles
```sql
select column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name = 'profiles'
order by ordinal_position;
```

### Verificar se RLS está ativo
```sql
select relname, relrowsecurity
from pg_class
where relname in ('profiles', 'lost_reports');
```

### Listar políticas de RLS
```sql
select polname, polcmd, polqual, polwithcheck
from pg_policy
where polrelid in ('public.profiles'::regclass, 'public.lost_reports'::regclass);
```

### Listar perfis existentes (debug)
```sql
select id, child_name, is_lost, created_at, user_id
from public.profiles
order by created_at desc;
```

---

## Histórico de alterações

| Versão | Data | Alteração |
|--------|------|-----------|
| 1.0 | 08/12/2026 | Criação inicial: `profiles` (id, child_name, data, created_at) |
| 1.1 | 19/12/2026 | Adicionado `is_lost`, `user_id`, tabela `lost_reports`, RLS por usuário, convites, lost_reports |