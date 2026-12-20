# Zelo — Regras de Design (DESIGN.md)

Este arquivo registra regras de design e correções de interface para o projeto Zelo. É consumido pela skill `learn-taste` (emilkowalski/skills) para que agentes futuros não repitam erros já corrigidos.

## Princípios gerais
- O Zelo é uma ferramenta de emergência para crianças. A interface deve ser calma, acolhedora e de leitura rápida sob pressão.
- Cores principais: vermelho/acento (`#dc2f3d`) para emergência, verde (`#16a34a`) para seguro/ok, tons quentes de fundo (`#faf7f2`).
- Não usar cores neon ou saturadas em excesso na página de emergência.
- Tipografia: Inter para texto, JetBrains Mono para códigos/URLs.

## Regras de animação
- Enter animations devem usar `ease-out`, nunca `ease-in`.
- Duração padrão de entrada: 260-320ms.
- Exit animations: 160-200ms.
- Não adicionar fade-in em todos os elementos de um grupo ao mesmo tempo — choreografar (o que lidera, o que segue).
- Evitar layout shift: reservar espaço para conteúdo dinâmico (QR Code, avatares, URLs).

## Regras de mobile
- O uso principal será em celular (quem encontra a mochila). Touch targets mínimos de 44px.
- Evitar hover-only interações que não funcionam em touch.
- Safe areas (notch/home indicator) respeitadas em `env(safe-area-inset-*)`.
- Teclado não deve cobrir inputs críticos (usar `position: sticky` com cuidado no save-bar).

## Regras de acessibilidade
- Contraste mínimo WCAG AA em todos os textos.
- `skip-link` visível ao focar.
- ARIA labels em botões de ação (Ligar, WhatsApp, Copiar, QR).
- `prefers-reduced-motion` e `prefers-reduced-transparency` respeitados.

## Regras de emergência (.em-page)
- Botão de ligar sticky visível em mobile (abaixo de 480px).
- Dados críticos (nome, contatos, alergias) acima da dobra.
- Escapar todo conteúdo renderizado do banco (função `esc()` / `escapeHtml()`) para evitar XSS.
- Não exibir endereço, CPF ou número da carteiridade do plano de saúde.

## Correções já aplicadas
- Nenhuma ainda (primeiro registro).

---

*Atualizado automaticamente pela skill `learn-taste` do conjunto emilkowalski/skills.*