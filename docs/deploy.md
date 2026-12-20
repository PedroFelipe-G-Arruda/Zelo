# Zelo — Deploy no Cloudflare Pages

## Por que Cloudflare Pages
Gratuito, hospeda sites estáticos, CDN global, SSL automático, integra com Git/GitHub.

## Como fazer o deploy

### 1. Enviar o código para um repositório Git
```bash
git add .
git commit -m "feat: versão completa do Zelo com auth, painel e mural de perdidos"
git push origin main
```

### 2. Conectar ao Cloudflare Pages
1. Acessar [dash.cloudflare.com](https://dash.cloudflare.com)
2. Workers & Pages → Create a project → Pages
3. Conectar o repositório do Zelo
4. Configurar build:
   - **Framework preset:** None (ou HTML)
   - **Build command:** deixar em branco (não há build)
   - **Build output directory:** `/` (raiz do repositório)
5. Salvar e implantar

### 3. Variáveis de ambiente (opcional)
A `SUPABASE_URL` e `SUPABASE_ANON_KEY` estão em `supabase.js`. Para produção, considerar movê-las para variáveis de ambiente do Cloudflare Pages ou usar um `.env` local (não commitar).

### 4. Domínio personalizado
O Cloudflare Pages gera um domínio tipo `zelo.pages.dev`. É possível adicionar domínio próprio nas configurações do projeto.

## Rodar localmente
```bash
python -m http.server 5173
# Abrir: http://localhost:5173
```

## Checklist antes do deploy
- [ ] Schema SQL aplicado no Supabase (`database.sql`)
- [ ] URL e key do Supabase configuradas em `supabase.js`
- [ ] `index.html` carrega corretamente
- [ ] `login.html` permite criar conta e entrar
- [ ] `configurador.html` salva perfil e gera link
- [ ] `emergencia.html?id=<uuid>` exibe dados da criança
- [ ] `painel.html` lista perfis e gera QR Code
- [ ] `perdidos.html` exibe mural (pode estar vazio inicialmente)
- [ ] RLS configurado no Supabase (ver `docs/seguranca.md`)
- [ ] HTTPS obrigatório (Cloudflare Pages já fornece)