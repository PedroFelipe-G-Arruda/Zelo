# Zelo — Documento de Entendimento do Projeto

Este documento resume o entendimento completo do projeto Zelo, baseado na leitura de todos os arquivos-fonte, documentação e configurações existentes na raiz do repositório.

---

## 1. Visão Geral

**Zelo** é um sistema de identificação de emergência para mochilas infantis usando **NFC** e **QR Code**. Uma tag NFC ou QR Code fica na mochila da criança. Se a mochila for perdida ou a criança precisar de ajuda, qualquer pessoa pode aproximar o celular da tag ou escanear o QR Code e abrir uma página com os dados de emergência (nome, idade, tipo sanguíneo, alergias, medicamentos, contatos dos pais, plano de saúde e instruções de como ajudar), permitindo ligar rapidamente para os responsáveis.

A aplicação é **100% estática** (HTML/CSS/JS puro), hospedada na **Cloudflare Pages**, com banco de dados e autenticação no **Supabase**. Não há backend próprio; toda a lógica de dados vive no Supabase via cliente JavaScript (`supabase.js`).

---

## 2. Stack

| Camada | Tecnologia |
|--------|------------|
| Hospedagem | Cloudflare Pages (site estático, sem build) |
| Banco de dados + Auth | Supabase (PostgreSQL + Supabase Auth) |
| Frontend | HTML5, CSS3, JavaScript puro (módulos ES, `type="module"`) |
| Design system | `zelo.css` + `emergencia.css` |
| QR Code | biblioteca `qrcode` via CDN (`qrcode-generator@1.4.4`) |
| NFC | Gravação externa via app (ex: NFC Tools); leitura nativa no Android via Web NFC API |
| Fontes | Inter (texto) + JetBrains Mono (códigos/URLs) via Google Fonts |

---

## 3. Arquitetura e Fluxo de Dados

### Páginas públicas (sem login)
| Página | Parâmetros | Função |
|--------|------------|--------|
| `index.html` | — | Landing com simulação de leitura NFC (tag 3D em CSS com tilt por mouse) e preview da página de emergência |
| `emergencia.html` | `?id=<uuid>` ou `?t=<token>` | Página pública de emergência aberta via NFC/QR |
| `perdidos.html` | — | Mural comunitário (desaparecidas / encontradas) |
| `alerta.html` | `?id=<uuid>` | Alerta individual de desaparecimento |
| `como-usar.html` | — | Guia rápido de uso |
| `privacidade.html` | — | Privacidade e termos (LGPD) |
| `tag-conceito.html` | — | Tag NFC 3D premium (conceito visual isolado, estilo Awwwards) |

### Páginas autenticadas (exigem sessão Supabase)
| Página | Função |
|--------|--------|
| `login.html` | Entrar / criar conta / recuperar senha (e-mail/senha + Google) |
| `painel.html` | Painel do responsável: lista perfis, QR Code, marcar perdido/encontrado, convites |
| `configurador.html` | Cadastro/edição de perfil com preview ao vivo |

### Fluxo principal
1. Responsável cria conta em `login.html`.
2. No `painel.html`, clica em "Novo perfil" e abre `configurador.html`.
3. Preenche dados da criança, escolhe o que aparece publicamente, salva no Supabase.
4. Sistema gera link único: `/emergencia.html?id=<UUID>`.
5. Link é gravado em chaveiro NFC (app NFC Tools) ou impresso como QR Code.
6. Quem encontrar a mochila aproxima o celular e acessa `emergencia.html?id=...`, vê os dados e liga para os pais.
7. Se a criança desaparecer, o responsável marca como perdido no `painel.html`, publicando um alerta em `perdidos.html` e gerando página individual em `alerta.html`.

### Fluxo de convidados
O responsável principal pode gerar códigos de convite (`ZELO-XXXX`) para vincular outros responsáveis (pai, mãe, avós, babá) ao mesmo perfil.

---

## 4. Modelo de Dados (Supabase)

### Tabela `public.profiles`
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK, `gen_random_uuid()` |
| `child_name` | text | Nome da criança |
| `data` | jsonb | Toda a configuração do perfil |
| `created_at` | timestamptz | Data de criação |
| `is_lost` | boolean | Sinaliza se a criança está desaparecida (default false) |
| `user_id` | uuid | FK `auth.users(id)` — dono do perfil |
| `active` | boolean | (implícita, usada pelo código) — página ativa/pausada |
| `public_token` | text | (implícita, usada pelo código) — token para link rotacionável |

### Estrutura do campo `data` (JSONB)
```json
{
  "child": {
    "name": "Beatriz",
    "initial": "BV",
    "birthDate": "2018-05-12",
    "age": "8 anos",
    "bloodType": "O+",
    "planName": "Unimed",
    "callMessage": "...",
    "showAge": true,
    "showBloodType": true,
    "showPlanTile": true,
    "showFullNameOnPublic": false
  },
  "contacts": [
    { "role": "Mãe", "name": "Maria", "phone": "(11) 99999-1111", "whatsapp": true, "color": "azul", "show": true }
  ],
  "allergies": { "show": true, "items": [ { "icon": "🥜", "title": "...", "text": "..." } ] },
  "medications": { "show": true, "items": [ ... ], "warning": "..." },
  "condition": { "show": true, "title": "...", "text": "..." },
  "communication": { "show": true, "title": "...", "text": "..." },
  "healthPlan": { "show": true, "name": "...", "text": "..." },
  "finalMessage": { "show": true, "text": "..." }
}
```

### Tabela `public.lost_reports`
| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | uuid | PK |
| `profile_id` | uuid | FK `public.profiles(id)` on delete cascade |
| `last_seen_location` | text | Último local visto |
| `city` | text | (implícita, usada pelo código) — cidade/região |
| `expires_at` | timestamptz | Data de expiração do alerta |
| `resolved_at` | timestamptz | Quando foi resolvido (null enquanto ativo) |
| `created_at` | timestamptz | Criação do alerta |

### Tabelas implícitas (referenciadas no código, ausentes do `database.sql`)
- `profile_guardians` — vínculos de responsáveis aos perfis (`profile_id`, `user_id`, `role`, `is_primary`, `created_at`)
- `profile_invites` — códigos de convite (`profile_id`, `code`, `role`, `created_by`, `expires_at`)

### RLS (Row Level Security)
- `profiles`: leitura pública (`anon` usando `true`) para emergência; gravação/edição/exclusão apenas pelo dono (`auth.uid() = user_id`)
- `lost_reports`: leitura pública de alertas ativos; gravação/edição apenas pelo dono do perfil

⚠️ **Inconsistência:** o `database.sql` começa com políticas totalmente públicas (insert/delete/update para `anon`) e só no final substitui por políticas restritas por usuário. Além disso, não cria as tabelas `profile_guardians` e `profile_invites` nem as colunas `active` e `public_token`.

---

## 5. Funções Principais em `supabase.js`

| Função | Operação | Descrição |
|--------|----------|-----------|
| `saveProfile(config)` | INSERT profiles | Cadastra perfil vinculado ao usuário logado |
| `updateProfile(id, config)` | UPDATE profiles | Atualiza perfil existente |
| `deleteProfile(id)` | DELETE profiles | Exclui perfil |
| `loadProfile(id)` | SELECT profiles | Carrega perfil por id |
| `loadProfileByToken(token)` | SELECT profiles | Carrega perfil por `public_token` |
| `loadPublicProfile(id, token)` | SELECT profiles | Ficha pública: prefere `?t=`, fallback legado `?id=` |
| `listProfiles()` | SELECT profiles | Lista perfis do usuário (via `profile_guardians`) |
| `pauseProfile(id, paused)` | UPDATE profiles | Pausa/reativa página (`active`) |
| `regeneratePublicToken(id)` | UPDATE profiles | Rotaciona `public_token` |
| `markAsLost(id, location, city)` | UPDATE + INSERT | Marca como desaparecido + cria `lost_reports` |
| `markAsFound(id)` | UPDATE + UPDATE | Marca como encontrado + resolve `lost_reports` |
| `renewLostReport(id)` | UPDATE | Renova expiração por 72h |
| `listLostChildren()` | SELECT lost_reports | Alertas ativos (mural perdidos) |
| `listFoundChildren()` | SELECT lost_reports | Alertas resolvidos (mural encontradas) |
| `getLostReport(profileId)` | SELECT lost_reports | Alerta ativo individual |
| `createInvite(profileId, role)` | INSERT profile_invites | Gera código `ZELO-XXXX` válido 7 dias |
| `redeemInvite(code)` | RPC redeem_invite | Resgata convite |
| `listGuardians(profileId)` | RPC get_profile_guardians | Lista responsáveis vinculados |
| `removeGuardian(profileId, userId)` | DELETE profile_guardians | Remove responsável |
| `logout()` | Auth signOut | Encerra sessão |

Helpers: `buildEmergencyUrl()`, `publicProfileUrl()`, `publicDisplayName()`, `publicInitials()`.

---

## 6. Design System e Regras de Design

### `zelo.css`
- Tema claro quente ("Warm Care"): fundo `#faf7f2`, texto `#241e18`, acento vermelho `#dc2f3d`, seguro verde `#16a34a`.
- Variáveis para cores, tipografia, espaçamento, border-radius, sombras, animações (`--ease-out`, durações).
- Componentes: botões (`.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-danger`, `.btn-success`), inputs, cards (`.surface`), modais (`.modal-backdrop`, `.modal`), badges, skip-link.
- Suporte a `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast: more`.
- Touch targets mínimos de 44px.

### `emergencia.css`
- Estilos escopados em `.em-page` para a página de emergência.
- Hero com gradiente vermelho, tiles (idade/sangue/plano), cards de contato com botões Ligar/WhatsApp, alertas médicos coloridos (red/orange/purple/blue), banner piscante de desaparecido, barra sticky para ligar em mobile.

### Regras registradas (`DESIGN.md`)
- Enter animations usam `ease-out`, duração 260-320ms; exit 160-200ms.
- Mobile-first, safe areas, não usar hover-only.
- WCAG AA contraste, skip-link, ARIA labels.
- Página de emergência: botão de ligar sticky em mobile (< 480px), dados críticos acima da dobra, escapar todo conteúdo (`esc()` / `escapeHtml()`) para evitar XSS, não exibir endereço/CPF/número da carteirinha.

### `AGENTE_DESIGN.md`
- Diretrizes premium/Awwwards para tag NFC 3D: paleta sóbria, profundidade tátil, tilt 3D, sombra reativa, brilho animado, touch targets ≥ 44px.

---

## 7. Documentos Existentes

| Arquivo | Conteúdo |
|---------|----------|
| `README.md` | Visão geral, stack, páginas, banco, documentação |
| `PROJETO.md` | Contexto, escopo, fluxo, roadmap, arquivos do projeto |
| `DESIGN.md` | Regras de design e correções (base da skill `learn-taste`) |
| `AGENTE_DESIGN.md` | Identidade visual premium, tag NFC 3D, checklist |
| `docs/arquitetura.md` | Mapa de páginas e fluxo de dados |
| `docs/banco-de-dados.md` | Schema, estrutura JSONB, RLS, comandos de verificação |
| `docs/frontend.md` | Páginas, fluxo de navegação, integração Supabase, melhorias sugeridas |
| `docs/nfc.md` | NFC e QR Code, gravação, limitações por plataforma |
| `docs/deploy.md` | Deploy no Cloudflare Pages, variáveis de ambiente, checklist |
| `docs/seguranca.md` | RLS, LGPD, XSS, chave anon exposta, checklist de segurança |
| `docs/historico-sql.md` | Histórico de versões do SQL (v1.0 → v1.1) |
| `docs/skills-ai.md` | Referência às skills `emilkowalski/skills` para UI/UX |

---

## 8. Segurança

- `supabase.js` contém `SUPABASE_URL` e `SUPABASE_ANON_KEY` hardcoded. A anon key pode ser exposta no frontend **apenas se** o Supabase tiver RLS configurado corretamente.
- Leitura pública de `profiles` é intencional (emergencia.html sem login).
- Função `escape()` / `esc()` usada em toda renderização de dados do banco para evitar XSS.
- Códigos de convite: uso único, expiram em 7 dias.
- `_headers` define CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy para Cloudflare Pages.
- Páginas autenticadas (`painel`, `configurador`) verificam sessão e redirecionam para login se não houver.
- Páginas públicas (`emergencia`, `perdidos`, `alerta`) não exigem login.

---

## 9. Pontos de Atenção / Inconsistências Identificadas

1. **`database.sql` incompleto:** não cria tabelas `profile_guardians` e `profile_invites` (usadas por `supabase.js`); não cria colunas `active` e `public_token` (usadas por `emergencia.html`, `painel.html`, `configurador.html`).
2. **Políticas de RLS conflitantes:** o SQL começa com políticas permissivas para `anon` e só no final substitui por políticas restritas por usuário. Precisa de uma versão definitiva limpa.
3. **Credenciais hardcoded:** `SUPABASE_URL` e `SUPABASE_ANON_KEY` estão em `supabase.js`; para produção devem ser movidas para variáveis de ambiente do Cloudflare Pages.
4. **Sem upload de foto:** o perfil usa apenas inicial/avatar de texto.
5. **Sem histórico de leituras NFC:** não há registro de quem leu a tag e quando.
6. **Sem notificações:** não há push/email quando alguém acessa a emergência.
7. **Web NFC limitada:** funciona no Android (Chrome), não no iOS até a v17; QR Code é o fallback.

---

## 10. Roadmap / Próximos Passos (do `PROJETO.md`)

1. Verificar se o schema SQL em `database.sql` está aplicado no Supabase.
2. Configurar variáveis de ambiente (URL e anon key) para produção.
3. Testar fluxo completo: login → cadastro → NFC/QR → emergência → mural de perdidos.
4. Fazer deploy no Cloudflare Pages.
5. Revisar RLS e políticas de segurança.

Melhorias sugeridas (`docs/frontend.md`): upload de foto, validação de formulário, histórico de leituras NFC, PWA, testes automatizados.

---

## 11. Como Rodar Localmente

```bash
python -m http.server 5173
# Abrir: http://localhost:5173
```

---

## 11. ⚠️ DIAGNÓSTICO CRÍTICO — RLS do Supabase

### Situação atual (verificada em 27/12/2026)

O banco do Supabase tem as 4 tabelas criadas (`profiles`, `lost_reports`, `profile_guardians`, `profile_invites`) com dados existentes (11 perfis, 4 alertas, 11 guardiões, 1 convite), e o RLS está **ativado** em todas as tabelas. Porém, a consulta de políticas RLS retornou **"No rows returned"** — ou seja:

> **Não existem políticas de RLS definidas em nenhuma tabela.**

Quando o RLS está ligado sem políticas, o PostgreSQL bloqueia **todo acesso** por padrão, exceto o superusuário `postgres`. Apesar dos `GRANT` mostrarem que `anon` e `authenticated` têm permissões de SELECT/INSERT/UPDATE/DELETE, o RLS está barrando tudo.

### Impacto na aplicação

| Funcionalidade | Status |
|----------------|--------|
| `emergencia.html` (leitura pública sem login) | ❌ Bloqueado — não carrega dados |
| `painel.html` (listar perfis do usuário logado) | ❌ Bloqueado |
| `configurador.html` (salvar/atualizar perfil) | ❌ Bloqueado |
| `perdidos.html` (mural público de alertas) | ❌ Bloqueado |
| `alerta.html` | ❌ Bloqueado |
| Convites e responsáveis | ❌ Bloqueado |

### Correção necessária (arquivo: `sql/corrigir-rls-seguro.sql`)

O script adiciona apenas políticas de RLS — **não apaga tabelas, não remove dados, não altera colunas existentes**. Usa `DROP IF EXISTS` antes de criar, para ser idempotente e seguro.

Políticas criadas:
- `profiles`: leitura pública (`anon` usando `true`) + gravação restrita ao dono (`auth.uid() = user_id`)
- `lost_reports`: leitura pública de alertas ativos + gravação restrita ao dono do perfil
- `profile_guardians`: select e gestão restritos ao `user_id` vinculado
- `profile_invites`: leitura pública + gestão restrita ao `created_by`

### Como aplicar com segurança

1. No Supabase Dashboard > SQL Editor, cole o conteúdo de `sql/corrigir-rls-seguro.sql`.
2. Clique em **Run**.
3. Teste: `emergencia.html?id=<UUID_de_um_perfil_existente>` deve carregar.
4. Faça login e teste `painel.html` — deve listar os perfis.
5. Teste `configurador.html` — salvar/atualizar deve funcionar.

> Este é o **primeiro passo obrigatório** antes de qualquer desenvolvimento novo. Sem essas políticas, o Zelo não funciona, mesmo estando em Alfa.

---

## 12. Contatos de Suporte do Projeto

- E-mail: `suportezelobr@gmail.com`
- WhatsApp: `(65) 99602-2396` (5565996022396)

---

## 13. Estrutura de Pastas do Repositório

```
raiz/
  *.html              — Páginas da aplicação (11 páginas HTML)
  .gitignore          — Ignora .env, node_modules, logs, bak
  _headers            — Cabeçalhos de segurança Cloudflare Pages
  README.md           — Visão geral
  PROJETO.md          — Contexto, escopo, roadmap
  DESIGN.md           — Regras de design
  AGENTE_DESIGN.md    — Diretrizes premium/tag NFC 3D
  DOCUMENTO_ENTENDIMENTO.md  — Este documento
  database.sql        — Schema original do Supabase (mantido na raiz por compatibilidade)
  zelo.css            — CSS original (mantido na raiz por compatibilidade)
  emergencia.css      — CSS original (mantido na raiz por compatibilidade)
  supabase.js         — JS original (mantido na raiz por compatibilidade)

  assets/
    css/
      zelo.css            — Design system (cópia da raiz)
      emergencia.css      — Estilos da emergência (cópia da raiz)
    js/
      supabase.js         — Cliente Supabase + funções de API (cópia da raiz)

  database/
    schema.sql            — Schema original do Supabase (cópia da raiz)

  scripts/                — Scripts auxiliares (README apenas)
  sql/
    schema.sql            — Schema original do Supabase
    corrigir-rls-seguro.sql — Políticas de RLS para habilitar a aplicação
    inspecao-supabase.sql — Script de inspeção do banco
    README.md             — Instruções de uso

  tests/                  — Testes automatizados (README apenas)
  docs/                   — Documentação modular por área
```

> **Nota sobre compatibilidade:** Os arquivos originais da raiz (`zelo.css`, `emergencia.css`, `supabase.js`, `database.sql`) foram mantidos na raiz para não quebrar referências antigas. Os HTMLs agora apontam para os novos caminhos em `assets/css/` e `assets/js/`.

---

*Este documento reflete o estado do projeto em 27/12/2026. Deve ser atualizado sempre que houver alterações no schema, funcionalidades ou arquitetura.*
