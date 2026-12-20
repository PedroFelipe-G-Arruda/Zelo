# Zelo — Segurança e Boas Práticas

## 1. Chave anon exposta
A `supabase.js` contém `SUPABASE_URL` e `SUPABASE_ANON_KEY`. A `anon key` pode ser exposta no frontend **apenas se** o Supabase tiver RLS configurado corretamente. Sem RLS, qualquer pessoa poderia ler/gravar dados.

```javascript
const SUPABASE_URL = 'https://kiaeuqwdktwmdzvkmkdz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_YngN8yIYIjew45Y1mNgahw_L0VCLEW6';
```

## 2. Row Level Security (RLS)
As políticas estão definidas em `database.sql` e devem ser aplicadas no Supabase:

### `profiles`
- `SELECT público` — necessário para `emergencia.html` funcionar sem login
- `SELECT/INSERT/UPDATE/DELETE por usuário` — apenas o dono (`user_id = auth.uid()`)

### `lost_reports`
- `SELECT público` — mural de perdidos acessível por todos
- `INSERT/UPDATE por usuário` — apenas o dono do perfil

## 3. Autenticação
O projeto usa Supabase Auth:
- E-mail + senha
- Google OAuth
- Recuperação de senha por e-mail

Páginas que exigem login: `login.html`, `painel.html`, `configurador.html`.
Páginas públicas: `index.html`, `emergencia.html`, `perdidos.html`, `alerta.html`, `como-usar.html`, `privacidade.html`.

## 4. Proteção de dados pessoais (LGPD)
O Zelo armazena dados pessoais de crianças. Recomendações:

- A página de emergência é pública por design (qualquer um com o link/NFC vê os dados)
- **Não cadastre informações que não devam ser públicas** (endereço, CPF, número da carteirinha)
- O responsável pode excluir o perfil a qualquer momento no painel
- Códigos de convite são uso único e expiram em 7 dias

## 5. XSS
Todos os pontos que renderizam dados do banco usam a função `escape()` para converter caracteres perigosos (`& < > " '`).

## 6. Checklist de segurança antes de lançar
- [ ] RLS ativado em `profiles` e `lost_reports`
- [ ] Política de `SELECT` pública em `profiles` (emergência sem login)
- [ ] Políticas de gravação restritas ao dono (`user_id = auth.uid()`)
- [ ] HTTPS obrigatório (Cloudflare Pages já fornece)
- [ ] Função `escape()` aplicada em toda renderização de dados do banco
- [ ] `.env` não commitado (já está no `.gitignore`)