# Zelo — Contexto Geral do Projeto

## O que é
**Zelo** é um sistema de identificação de emergência para mochilas infantis usando **NFC**. A ideia é simples: uma tag NFC fica presa na mochila da criança. Se a mochila for perdida ou a criança precisar de ajuda, qualquer pessoa pode aproximar o celular da tag e abrir uma página com os dados de emergência (nome, idade, tipo sanguíneo, alergias e contato dos pais), permitindo ligar rapidamente para os responsáveis.

## Problema que resolve
Crianças pequenas podem não saber dizer o nome completo dos pais, o telefone ou informar alergias em situações de estresse. A mochila com identificação NFC resolve isso de forma rápida e offline-friendly: basta ler a tag para acessar as informações críticas.

## Solução
Uma aplicação web estática (HTML/CSS/JS puro) hospedada no **Cloudflare Pages**, com dados armazenados no **Supabase**. O fluxo é:

1. **Configuração:** um responsável preenche os dados da criança no `configurador.html`, que grava um perfil no Supabase e gera um link único (`/emergencia.html?id=<UUID>`).
2. **NFC:** a tag NFC da mochila aponta para esse link único.
3. **Emergência:** quem encontrar a mochila lê a tag, abre o link no celular e vê os dados da criança, com botão direto para ligar para os pais.

## Stack
- **Hospedagem:** Cloudflare Pages (site estático)
- **Banco de dados:** Supabase (PostgreSQL)
- **Frontend:** HTML5, CSS, JavaScript puro (módulos ES)
- **NFC:** Web NFC API (planejada)

## Arquivos do projeto
| Arquivo | Função |
|---------|--------|
| `index.html` | Teste de conexão com o Supabase |
| `configurador.html` | Cadastro do perfil da criança e geração do link de emergência |
| `emergencia.html` | Página de emergência aberta via NFC/URL com `?id=` |
| `supabase.js` | Cliente Supabase e funções `saveProfile` / `loadProfile` |
| `PROJETO.md` | Este arquivo: contexto geral do projeto |
| `docs/` | Documentação modular por área do projeto |

## Roadmap / próximos passos
1. Criar a tabela `profiles` no Supabase com schema adequado (ver `docs/banco-de-dados.md`)
2. Configurar RLS (Row Level Security) no Supabase (ver `docs/seguranca.md`)
3. Adicionar leitura de NFC via Web NFC API (ver `docs/nfc.md`)
4. Migrar chaves sensíveis para variáveis de ambiente (ver `docs/seguranca.md`)
5. Fazer deploy no Cloudflare Pages (ver `docs/deploy.md`)
6. Melhorar design e UX das páginas

## Como rodar localmente
```bash
python -m http.server 5173
# Abrir: http://localhost:5173
```

---

Documentação detalhada por área em `docs/`.