# Zelo — Skills de IA (emilkowalski/skills)

Este projeto adota o conjunto de skills **[emilkowalski/skills](https://github.com/emilkowalski/skills)** como base de referência para construção de interfaces com qualidade de design.

## O que é
Não é uma biblioteca de código para instalar no Zelo. É um conjunto de **skills (prompts especializados)** para o Claude Code que auxiliam agentes de IA a tomar melhores decisões de UI/UX: animações, gestures, mobile nativo, layout shift, taste de design, escolha de bibliotecas, etc.

## Como instalar (no seu ambiente Claude Code)

```bash
# Via npx
npx skills@latest add emilkowalski/skills

# Ou como plugin no Claude Code
/plugin marketplace add emilkowalski/skills
/plugin install emil@emilkowalski
```

Após instalar, as skills ficam disponíveis como comandos, por exemplo:
- `/emil:animate` — construir animação com curva e duração corretas
- `/emil:review-animations` — revisar animações do projeto
- `/emil:mobile-native` — deixar a web app com comportamento nativo no celular
- `/emil:fix-layout-shift` — corrigir deslocamentos de layout
- `/emil:break-ui` — testar a interface com dados extremos (nomes longos, listas vazias, etc.)
- `/emil:learn-taste` — registrar regras de design corrigidas em `DESIGN.md`

## Arquivos do projeto relacionados

| Arquivo | Propósito |
|---------|-----------|
| `DESIGN.md` | Regras de design e correções registradas (usado por `learn-taste`) |
| `docs/nfc.md` | Diretrizes de NFC e QR Code |
| `docs/seguranca.md` | RLS, LGPD, XSS |
| `zelo.css` | Design system (variáveis, componentes) |
| `emergencia.css` | Estilos da página de emergência |

## Quando usar cada skill no Zelo

| Situação | Skill recomendada |
|----------|-------------------|
| Ajustar animação da tag 3D ou simulação NFC | `/emil:animate` |
| Revisar animações existentes (sim-balão, pulse dot, blink) | `/emil:review-animations` |
| Melhorar comportamento em celular (touch, safe area, teclado) | `/emil:mobile-native` |
| Corrigir layout shift em páginas carregando do Supabase | `/emil:fix-layout-shift` |
| Testar dados extremos (nome de 100 caracteres, sem contatos, etc.) | `/emil:break-ui` |
| Escolher biblioteca de toast/modal se precisar adicionar | `/emil:pick-ui-library` |
| Registrar uma correção de design para não repetir | `/emil:learn-taste` |
| Pesquisar como outros apps resolvem um problema de UI | `/emil:ui-research` |
| Não sabe qual skill usar | `/emil:ask-emil` |

## Referência externa
- Site das skills: https://aiforui.dev/skills
- Repositório: https://github.com/emilkowalski/skills
- Newsletter: https://aiforui.dev/newsletter