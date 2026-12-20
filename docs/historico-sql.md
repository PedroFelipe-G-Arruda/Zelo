# Zelo — Histórico do Banco de Dados (SQL)

Este arquivo documenta o histórico e o estado atual do schema do banco de dados Supabase do projeto Zelo. Qualquer IA ou pessoa que precise verificar como o banco está estruturado pode consultar este arquivo **antes** de gerar ou alterar SQL.

O SQL de referência está no arquivo `database.sql` na raiz do projeto.

---

## Versão 1.1 — Atual (com auth, perdido/encontrado, lost_reports)

**Data:** 19/12/2026  
**Status:** Atual / em uso  
**Arquivo:** `database.sql`

### Tabelas criadas
- `public.profiles` — perfis das crianças (com `user_id`, `is_lost`, `data` JSONB)
- `public.lost_reports` — alertas de desaparecimento

### Colunas principais de `profiles`
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK, gerado automaticamente |
| `child_name` | text | Nome da criança |
| `data` | jsonb | Toda a configuração (child, contacts, allergies, meds, condition, etc.) |
| `created_at` | timestamptz | Data de criação |
| `is_lost` | boolean | Sinaliza se a criança está desaparecida |
| `user_id` | uuid | FK para `auth.users(id)` — dono do perfil |

### Colunas principais de `lost_reports`
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `profile_id` | uuid | FK para `profiles.id` |
| `last_seen_location` | text | Último local visto |
| `expires_at` | timestamptz | Data de expiração do alerta |
| `resolved_at` | timestamptz | Quando foi resolvido (encontrado) |
| `created_at` | timestamptz | Criação do alerta |

### RLS (Row Level Security)
- `profiles`: leitura pública para emergência; gravação/edição/exclusão apenas pelo dono (`user_id = auth.uid()`)
- `lost_reports`: leitura pública para mural; gravação/edição apenas pelo dono do perfil

---

## Comandos de verificação

### Verificar tabelas
```sql
select to_regclass('public.profiles');
select to_regclass('public.lost_reports');
```

### Verificar RLS ativo
```sql
select relname, relrowsecurity
from pg_class
where relname in ('profiles', 'lost_reports');
```

### Verificar políticas
```sql
select polname, polcmd
from pg_policy
where polrelid in ('public.profiles'::regclass, 'public.lost_reports'::regclass);
```

### Listar perfis
```sql
select id, child_name, is_lost, user_id, created_at
from public.profiles
order by created_at desc;
```

### Listar alertas ativos
```sql
select lr.id, p.child_name, lr.last_seen_location, lr.created_at
from public.lost_reports lr
join public.profiles p on p.id = lr.profile_id
where lr.resolved_at is null
order by lr.created_at desc;
```

---

## Histórico de versões

| Versão | Data | Alteração | Status |
|--------|------|-----------|--------|
| 1.0 | 08/12/2026 | Criação inicial da tabela `profiles` | Obsoleta |
| 1.1 | 19/12/2026 | Adicionado `user_id`, `is_lost`, `lost_reports`, RLS por usuário, convites | Ativo |

---

## Observações para IA

- Não edite este arquivo manualmente para mudar o schema. O fonte da verdade é `database.sql`.
- Qualquer alteração no banco deve ser registrada aqui com nova versão.
- O campo `data` é JSONB; consulte `docs/banco-de-dados.md` para a estrutura esperada.
- A leitura pública de `profiles` é intencional (página de emergência sem login).
- Credenciais do Supabase não devem estar neste arquivo (veja `.gitignore` e `docs/seguranca.md`).