# 🎨 Agente de Design — Zelo

Este arquivo instrui qualquer agente de IA (ou designer humano) sobre como evoluir a identidade visual e os componentes de UI do projeto Zelo, com foco na **tag NFC 3D** e na **página de emergência**, seguindo padrões **Awwwards / premium**.

---

## 1. Princípios de Design (North Star)

| Princípio | Descrição |
|-----------|-----------|
| **Minimalismo funcional** | Cada elemento deve ter propósito. Sem decoração gratuita. |
| **Elegância silenciosa** | Cores sóbrias, tipografia refinada, animações sutis que não distraem. |
| **Profundidade tátil** | Sombras macias, bordas arredondadas, sensação de objeto físico premium. |
| **Leitura sob pressão** | Na emergência, a informação deve ser escaneada em < 3 segundos. |
| **Mobile-first** | O uso principal é em celular (quem encontra a mochila). |

---

## 2. Paleta de Cores (Premium)

```
--bg: #fafaf9          # fundo quase branco, quente
--ink: #0a0a0a         # texto principal, quase preto
--ink-soft: #4a4a4a    # texto secundário
--muted: #9a9a9a       # texto fraco, legendas
--accent: #000000      # acento principal (preto puro)
--accent-soft: rgba(0,0,0,0.06)
--surface: #ffffff     # superfícies brancas
--border: rgba(0,0,0,0.08)
--shadow: rgba(0,0,0,0.10)
--safe: #0f766e        # verde esmeralda para "seguro"
--alert: #b91c1c       # vermelho para emergência/perdido
```

> Evite cores neon, gradientes arco-íris ou sombras coloridas.

---

## 3. Tipografia

| Uso | Fonte | Peso | Tamanho |
|-----|-------|------|---------|
| Títulos exibição | Inter (ou similar sans-serif) | 300 / 600 | clamp(2rem, 6vw, 4rem) |
| Corpo | Inter | 400 / 500 | 1rem / 1.125rem |
| Mono (códigos, URLs) | JetBrains Mono | 500 / 700 | 0.75rem / 0.875rem |
| Legendas pequenas | Inter | 500 | 0.65rem, letter-spacing 0.15em |

> Use `letter-spacing` negativo (-0.02em a -0.05em) em títulos grandes. Use `letter-spacing` positivo (0.1em a 0.25em) em textos maiúsculos pequenos.

---

## 4. Regras de Animação (Awwwards Style)

| Propriedade | Valor |
|-------------|-------|
| Easing padrão | `cubic-bezier(0.23, 1, 0.32, 1)` |
| Duração enter | 600-800ms |
| Duração hover/ativo | 200-300ms |
| Duração exit | 150-250ms |
| Tilt 3D max | rotateX 12°, rotateY 16° |
| Sombra máxima | blur 40px, spread -20px |

> Nunca use `ease-in` para entrada. Sempre `ease-out` ou cubic-bezier personalizado.

---

## 5. Tag NFC 3D — Diretrizes Específicas

### Estrutura HTML
```
<stage>
  <shadow-chão />          <!-- sombra projetada reativa -->
  <tag-3d>
    <face-esquerda />
    <face-direita />
    <face-topo />
    <face-inferior />
    <face-frente>           <!-- principal, clicável -->
      <ícone-nfc />
      <letra-inicial />
      <legenda />
    </face-frente>
    <anel-prender />
    <clipe />
  </tag-3d>
</stage>
```

### Regras visuais
- **Face frente**: branco puro (#ffffff), borda 1px sutil, border-radius 34-40px, sombra profunda (0 25px 50px).
- **Faces laterais**: cinza muito claro (#eaeaea), mais escuras que a frente para dar profundidade.
- **Topo/Inferior**: cinza médio claro (#f5f5f5), menor que a frente.
- **Ícone NFC**: ponto central + 2-3 anéis concêntricos finos, preto com opacidade variada.
- **Brilho**: linear-gradient diagonal animado, 5s, infinito, opacidade baixa.
- **Interação**: hover inclina a tag (rotateX/rotateY), clique escala levemente (0.96).
- **Sombra no chão**: reativa ao tilt, opacidade e rotação acompanham.

---

## 6. Checklist antes de entregar

- [ ] Contraste WCAG AA mínimo em todos os textos
- [ ] `prefers-reduced-motion` respeitado (animações desligadas)
- [ ] `prefers-reduced-transparency` respeitado
- [ ] Touch targets ≥ 44px em mobile
- [ ] Skip link visível ao focar (teclado)
- [ ] ARIA labels em botões interativos
- [ ] Tag funciona sem JavaScript (estático) e com JS (tilt interativo)
- [ ] Tamanho da tag não excede 340px de largura em desktop
- [ ] Cores funcionam em modo escuro (se aplicável)

---

## 7. Referências visuais (mental)

- Awwwards sites com foco em produto físico digital
- Apple product pages (limpeza, sombras suaves)
- Linear.app (tipografia, espaçamento, micro-interações)
- Stripe (cores sóbrias, bordas arredondadas, precisão)

---

*Atualize este arquivo sempre que uma regra de design for corrigida ou adicionada.*