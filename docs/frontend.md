# Zelo — Frontend (Páginas HTML/JS)

O frontend é 100% estático: HTML, CSS e JavaScript puro com módulos ES (`type="module"`).

## Design system
- `zelo.css` — variáveis CSS, componentes (botões, inputs, cards, modais, toast, badges) e utilitários
- `emergencia.css` — estilos exclusivos escopados em `.em-page` para a página de emergência

## Páginas públicas

### `index.html`
Landing com simulação de leitura NFC (tag 3D em CSS com tilt por mouse, simulação de scan em celular, modal com preview da página de emergência).

### `emergencia.html`
Página pública aberta via `?id=`. Busca o perfil com `loadProfile(id)` e renderiza:
- Cabeçalho com nome, avatar (inicial ou foto), mensagem de chamada
- Tiles: idade, sangue, plano de saúde
- Botão sticky para ligar (mobile)
- Contatos com botões Ligar / WhatsApp
- Alergias, medicamentos, condição de saúde, como ajudar, plano de saúde
- Banner piscante se `is_lost = true`
- Função `escape()` para evitar XSS

### `perdidos.html`
Mural comunitário com duas abas: "Desaparecidas" (alertas ativos) e "Encontradas" (resolvidos). Usa `listLostChildren()` e `listFoundChildren()`. Cada card linka para `alerta.html?id=...`.

### `alerta.html`
Página individual de desaparecimento. Carrega perfil + `getLostReport(id)`. Exibe local, horário, alerta médico (alergias/condição), botões Ligar / WhatsApp / compartilhar / ver ficha médica.

### `como-usar.html`
Guia rápido em 6 passos (criar conta, cadastrar perfil, gravar NFC, imprimir QR, colar na mochila, compartilhar com responsáveis).

### `privacidade.html`
Documento de privacidade e termos (LGPD): o que é público/privado, mural de perdidos, direitos do usuário, segurança.

## Páginas autenticadas

### `login.html`
Entrar / criar conta / recuperar senha. Suporta:
- E-mail + senha (Supabase Auth)
- Google OAuth
- Reset de senha por e-mail
- Redireciona para `painel.html` após login

### `painel.html`
Painel do responsável:
- Lista de perfis com skeleton loading
- Cartão por perfil: nome, data, URL da tag, botões (Abrir, Editar, QR, Compartilhar, Excluir, Responsáveis)
- Botão Perdido / Seguro (marcar `is_lost`)
- Modais: QR Code (gerar/baixar/imprimir), Responsáveis (convidar, listar, remover), Confirmar perdido, Confirmar exclusão
- Usa `listProfiles()`, `deleteProfile()`, `markAsLost()`, `markAsFound()`, `createInvite()`, `redeemInvite()`, `listGuardians()`, `removeGuardian()`, `logout()`

### `configurador.html`
Cadastro/edição de perfil:
- Formulário dividido em seções: Identificação, Plano de saúde, Contatos, Alergias, Medicamentos, Condição, Como ajudar
- Contatos, alergias e medicamentos são listas dinâmicas (adicionar/remover)
- Chips para ícones de alergia/medicamento
- Máscara de telefone automática
- Cálculo automático de idade a partir da data de nascimento
- Geração automática de iniciais do nome
- Preview ao vivo da página de emergência (desktop + modal mobile)
- Salvamento com `saveProfile()` ou `updateProfile()`
- Modais: sucesso (copiar link, abrir página, QR Code), QR Code (gerar/baixar)
- Exige sessão ativa (redireciona para `login.html` se não houver)

## Fluxo de navegação esperado
```
login.html → painel.html → configurador.html → salvar
                                           │
                                           ├─> gera emergencia.html?id=X
                                           │                                    │
                                           │                                    ▼ (NFC/QR)
                                           │                           emergencia.html?id=X → dados da criança
                                           │
                                           └─> painel.html → marcar perdido → perdidos.html → alerta.html?id=X
```

## Integração com Supabase
Todas as páginas autenticadas verificam a sessão ao carregar:
```javascript
const { data: { session } } = await supabase.auth.getSession();
if (!session) window.location.href = 'login.html';
```

O `supabase.js` também escuta mudanças de auth:
```javascript
supabase.auth.onAuthStateChange(function (event, session) {
  if (event === 'SIGNED_OUT' || !session) window.location.href = 'login.html';
});
```

## Melhorias sugeridas
- Upload de foto da criança (Supabase Storage)
- Validação de formulário no `configurador.html`
- Histórico de leituras da tag NFC
- PWA (installable, ícone na tela inicial)
- Testes automatizados