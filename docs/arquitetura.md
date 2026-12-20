# Zelo — Arquitetura e Fluxo de Dados

## Visão geral
O Zelo é uma aplicação web estática (HTML/CSS/JS puro) hospedada na Cloudflare Pages, com banco de dados e autenticação no Supabase. Não há backend próprio; toda a lógica de dados vive no Supabase via cliente JavaScript (`supabase.js`).

## Mapa de páginas

### Públicas (sem login)
| Página | URL params | Função |
|--------|------------|--------|
| `index.html` | — | Landing com simulação de leitura NFC |
| `emergencia.html` | `?id=<uuid>` | Página pública de emergência aberta via NFC/QR |
| `perdidos.html` | — | Mural comunitário (desaparecidas / encontradas) |
| `alerta.html` | `?id=<uuid>` | Alerta individual de desaparecimento |
| `como-usar.html` | — | Guia rápido de uso |
| `privacidade.html` | — | Privacidade e termos (LGPD) |

### Autenticadas (exigem sessão Supabase Auth)
| Página | Função |
|--------|--------|
| `login.html` | Entrar / criar conta / recuperar senha (e-mail/senha + Google) |
| `painel.html` | Painel do responsável: lista perfis, QR Code, marcar perdido/encontrado, convites |
| `configurador.html` | Cadastro/edição do perfil da criança com preview ao vivo |

## Fluxo de dados

```
[Responsável]
   │
   ├─> login.html ──► Supabase Auth (sessão)
   │
   ├─> painel.html ──► listProfiles() ──► Supabase (profiles, user_id)
   │
   ├─> configurador.html ──► saveProfile(config) ──► Supabase (insert profiles)
   │                              │
   │                              └─> gera link: /emergencia.html?id=<uuid>
   │
   └─> marca perdido ──► markAsLost() ──► Supabase (is_lost=true + lost_reports)
                                         │
                                         └─> aparece em perdidos.html e alerta.html

[Quem encontra a mochila]
   │
   ├─> lê NFC ou escanea QR ──► emergencia.html?id=<uuid>
   │                              │
   │                              └─> loadProfile(id) ──► Supabase (select público)
   │
   └─> acessa mural ──► perdidos.html ──► listLostChildren() / listFoundChildren()
```

## Modelo de dados resumido

### `profiles`
- `id` (uuid, PK)
- `child_name` (text)
- `data` (jsonb — toda a configuração: child, contacts, allergies, medications, condition, communication, healthPlan, finalMessage)
- `created_at` (timestamptz)
- `is_lost` (boolean, default false)
- `user_id` (uuid, FK auth.users)

### `lost_reports`
- `id` (uuid, PK)
- `profile_id` (uuid, FK profiles.id)
- `last_seen_location` (text)
- `expires_at` (timestamptz)
- `resolved_at` (timestamptz, null enquanto ativo)
- `created_at` (timestamptz)

## Funções principais em `supabase.js`

| Função | Operação | Descrição |
|--------|----------|-----------|
| `saveProfile(config)` | INSERT profiles | Cadastra perfil vinculado ao usuário logado |
| `loadProfile(id)` | SELECT profiles | Carrega perfil público por id (emergencia.html) |
| `listProfiles()` | SELECT profiles | Lista perfis do usuário logado (painel) |
| `updateProfile(id, config)` | UPDATE profiles | Atualiza perfil existente |
| `deleteProfile(id)` | DELETE profiles | Exclui perfil |
| `markAsLost(id, location)` | UPDATE profiles + INSERT lost_reports | Marca como desaparecido |
| `markAsFound(id)` | UPDATE profiles + UPDATE lost_reports | Marca como encontrado |
| `listLostChildren()` | SELECT lost_reports | Alertas ativos (mural perdidos) |
| `listFoundChildren()` | SELECT lost_reports | Alertas resolvidos (mural encontradas) |
| `createInvite(profileId, role)` | INSERT profile_invites | Gera código de convite |
| `redeemInvite(code)` | RPC redeem_invite | Resgata convite |
| `listGuardians(profileId)` | RPC get_profile_guardians | Lista responsáveis vinculados |
| `logout()` | Auth signOut | Encerra sessão |

## Limitações atuais
- Sem upload de foto da criança (usa apenas inicial/avatar de texto)
- Sem histórico de leituras da tag NFC
- Sem notificações push/email quando alguém acessa a emergência
- Convites são uso único e expiram em 7 dias