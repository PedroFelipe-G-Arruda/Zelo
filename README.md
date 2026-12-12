# Zelo

Sistema de identificação de emergência para mochilas infantis usando NFC.

## Stack
- Cloudflare Pages (hospedagem)
- Supabase (banco de dados)
- HTML/CSS/JS puro

## Rodar localmente
```bash
python -m http.server 5173
# Abrir: http://localhost:5173
```

## Documentação
| Documento | Conteúdo |
|-----------|----------|
| `PROJETO.md` | Contexto geral, objetivos, escopo e roadmap |
| `docs/arquitetura.md` | Como as peças se conectam e fluxo de dados |
| `docs/banco-de-dados.md` | Schema do Supabase, tabela `profiles` e RLS |
| `docs/frontend.md` | Páginas HTML/JS e fluxo de navegação |
| `docs/nfc.md` | Plano de leitura de tag NFC e fallback QR Code |
| `docs/deploy.md` | Deploy no Cloudflare Pages |
| `docs/seguranca.md` | RLS, chaves, LGPD e boas práticas |

## Arquivos do projeto
- `index.html` — teste de conexão com o Supabase
- `configurador.html` — cadastro da criança e geração do link de emergência
- `emergencia.html` — página de emergência aberta via `?id=`
- `supabase.js` — cliente Supabase e funções `saveProfile` / `loadProfile`