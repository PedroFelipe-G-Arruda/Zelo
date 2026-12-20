# Zelo

Sistema de identificação de emergência para mochilas infantis usando NFC.

## O que é
O Zelo permite que responsáveis cadastrem perfis de crianças com contatos de emergência, alergias, medicamentos, tipo sanguíneo e outras informações médicas. Um chaveiro NFC ou QR Code na mochila aponta para uma página pública de emergência, onde quem encontrar pode ligar para os pais e ver os dados essenciais.

## Stack
- **Hospedagem:** Cloudflare Pages (site estático)
- **Banco de dados + Auth:** Supabase (PostgreSQL + Supabase Auth)
- **Frontend:** HTML5, CSS3, JavaScript puro (módulos ES)
- **Design system:** `zelo.css` + `emergencia.css`
- **NFC:** Web NFC API (leitura) + gravação externa via app (ex: NFC Tools)
- **QR Code:** biblioteca `qrcode` via CDN

## Como rodar localmente
```bash
python -m http.server 5173
# Abrir: http://localhost:5173
```

## Páginas do projeto

| Arquivo | Função |
|---------|--------|
| `index.html` | Página inicial (landing) com simulação de leitura NFC |
| `login.html` | Entrar / criar conta / recuperar senha (Supabase Auth) |
| `painel.html` | Painel do responsável: lista perfis, QR Code, marcar perdido/encontrado, convites |
| `configurador.html` | Cadastro/edição do perfil da criança com preview ao vivo |
| `emergencia.html` | Página pública de emergência aberta via NFC/QR (`?id=`) |
| `perdidos.html` | Mural comunitário de crianças desaparecidas e encontradas |
| `alerta.html` | Página de alerta individual de desaparecimento |
| `como-usar.html` | Guia rápido de uso do Zelo |
| `privacidade.html` | Privacidade e termos (LGPD) |
| `supabase.js` | Cliente Supabase + todas as funções de API |
| `zelo.css` | Design system (variáveis, componentes, utilitários) |
| `emergencia.css` | Estilos exclusivos da página de emergência |
| `database.sql` | Schema completo do banco (profiles, lost_reports, RLS) |
| `PROJETO.md` | Contexto geral, escopo e roadmap |
| `docs/` | Documentação modular por área |

## Banco de dados
Ver `database.sql` para o schema completo, incluindo:
- `profiles` — perfis das crianças com coluna `data` (JSONB) e `user_id` (RLS por usuário)
- `lost_reports` — alertas de desaparecimento
- Políticas de RLS para leitura pública de emergência e acesso restrito por dono

Ver `docs/historico-sql.md` para histórico e comandos de verificação.

## Documentação detalhada
| Documento | Conteúdo |
|-----------|----------|
| `PROJETO.md` | Contexto geral, objetivos, escopo e roadmap |
| `DESIGN.md` | Regras de design e correções (base da skill `learn-taste`) |
| `docs/arquitetura.md` | Como as peças se conectam e fluxo de dados |
| `docs/banco-de-dados.md` | Schema do Supabase, RLS e comandos de verificação |
| `docs/frontend.md` | Páginas HTML/JS e fluxo de navegação |
| `docs/nfc.md` | Plano de leitura de tag NFC e fallback QR Code |
| `docs/deploy.md` | Deploy no Cloudflare Pages |
| `docs/seguranca.md` | RLS, chaves, LGPD e boas práticas |
| `docs/historico-sql.md` | Histórico de versões do SQL e comandos de checagem |
| `docs/skills-ai.md` | Skills de IA base (emilkowalski/skills) para UI/UX |

## Base de design (IA)
Este projeto adota o conjunto **[emilkowalski/skills](https://github.com/emilkowalski/skills)** como referência para construção de interfaces com qualidade de design (animações, mobile nativo, layout shift, taste de UX). Ver `docs/skills-ai.md` e `DESIGN.md`.

## Autenticação
O projeto usa Supabase Auth (e-mail/senha + Google). O `configurador.html` e `painel.html` exigem sessão ativa. A página de emergência (`emergencia.html`) é pública (sem login) para permitir leitura por quem encontrar a mochila.

## Licença
Uso educacional / projeto pessoal.