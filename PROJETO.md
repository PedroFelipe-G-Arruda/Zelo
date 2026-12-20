# Zelo — Contexto Geral do Projeto

## O que é
**Zelo** é um sistema de identificação de emergência para mochilas infantis usando **NFC** e **QR Code**. Uma tag NFC ou QR Code fica na mochila da criança. Se a mochila for perdida ou a criança precisar de ajuda, qualquer pessoa pode aproximar o celular da tag ou escanear o QR Code e abrir uma página com os dados de emergência (nome, idade, tipo sanguíneo, alergias, medicamentos, contatos dos pais, plano de saúde e instruções de como ajudar), permitindo ligar rapidamente para os responsáveis.

## Problema que resolve
Crianças pequenas podem não saber dizer o nome completo dos pais, o telefone ou informar alergias em situações de estresse. A mochila com identificação NFC/QR resolve isso de forma rápida: basta ler a tag para acessar as informações críticas.

## Solução
Uma aplicação web estática (HTML/CSS/JS puro) hospedada no **Cloudflare Pages**, com banco de dados e autenticação no **Supabase**.

### Fluxo principal
1. **Conta:** o responsável cria conta (e-mail/senha ou Google) em `login.html`.
2. **Cadastro:** no `configurador.html`, preenche os dados da criança, escolhe o que aparece publicamente, salva no Supabase e gera um link único (`/emergencia.html?id=<UUID>`).
3. **Tag NFC / QR:** grava a URL no chaveiro NFC (app externo, ex: NFC Tools) ou imprime o QR Code do painel. Cola na mochila.
4. **Emergência:** quem encontrar aproxima o celular da tag ou escaneia o QR, abre `emergencia.html?id=...`, vê os dados e liga para os pais.
5. **Mural de perdidos:** se a criança desaparecer, o responsável marca como perdido no `painel.html`, publicando um alerta no `perdidos.html` e gerando uma página individual em `alerta.html`.

### Fluxo de convidados
O responsável principal pode gerar códigos de convite (`ZELO-XXXX`) para vincular outros responsáveis (pai, mãe, avós, babá) ao mesmo perfil.

## Stack
| Camada | Tecnologia |
|--------|------------|
| Hospedagem | Cloudflare Pages |
| Banco + Auth | Supabase (PostgreSQL + Supabase Auth) |
| Frontend | HTML5, CSS3, JavaScript puro (módulos ES) |
| CSS | `zelo.css` (design system) + `emergencia.css` (página de emergência) |
| QR Code | biblioteca `qrcode` via CDN |
| NFC | Gravação externa (app NFC Tools); leitura nativa no Android via Web NFC API |
| Base de design (IA) | [emilkowalski/skills](https://github.com/emilkowalski/skills) — skills de UI/UX para Claude Code |

## Base de design (IA)
O projeto adota o conjunto **[emilkowalski/skills](https://github.com/emilkowalski/skills)** como referência para construir interfaces com qualidade de design. As skills auxiliam em animações com curvas corretas, comportamento nativo em mobile, correção de layout shift, escolha de bibliotecas de UI e registro de regras de design em `DESIGN.md`.

Ver `docs/skills-ai.md` para instalação e uso, e `DESIGN.md` para as regras de design já estabelecidas.

## Arquivos do projeto

### Páginas públicas
- `index.html` — landing com simulação de leitura NFC
- `emergencia.html` — página pública de emergência (`?id=`)
- `perdidos.html` — mural comunitário (desaparecidas / encontradas)
- `alerta.html` — alerta individual de desaparecimento
- `como-usar.html` — guia rápido
- `privacidade.html` — privacidade e termos (LGPD)

### Páginas autenticadas
- `login.html` — entrar / criar conta / recuperar senha
- `painel.html` — painel do responsável (perfis, QR, perdido/encontrado, convidados)
- `configurador.html` — cadastro/edição de perfil com preview ao vivo

### Recursos compartilhados
- `supabase.js` — cliente Supabase + funções de API (profiles, lost_reports, auth, convites)
- `zelo.css` — design system
- `emergencia.css` — estilos da página de emergência
- `database.sql` — schema completo do banco
- `.gitignore` — arquivos ignorados pelo git

### Documentação
- `PROJETO.md` — este arquivo
- `docs/` — documentação modular por área

## Roadmap / próximos passos
1. Verificar se o schema SQL em `database.sql` está aplicado no Supabase
2. Configurar variáveis de ambiente (URL e anon key) para produção
3. Testar fluxo completo: login → cadastro → NFC/QR → emergência → mural de perdidos
4. Fazer deploy no Cloudflare Pages (ver `docs/deploy.md`)
5. Revisar RLS e políticas de segurança (ver `docs/seguranca.md`)

## Como rodar localmente
```bash
python -m http.server 5173
# Abrir: http://localhost:5173
```

---

Documentação detalhada por área em `docs/`.