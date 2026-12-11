# US-002: Design System na Lei Áurea, Paleta OKLCH e Acessibilidade

## Metadados

| Campo | Valor |
|-------|-------|
| **ID** | `US-002` |
| **Marco** | [M1 Fundação e Infraestrutura](Milestones.md) |
| **Épico** | [EPIC-01 Fundação Full-Stack & Design System](Epics.md) |
| **Prioridade** | `priority:p1` |
| **Story Points** | `5` |
| **Status** | `Concluído` |
| **Labels** | `type:feat`, `area:storefront`, `priority:p1` |
| **Escopo** | Tokens CSS baseados na proporção áurea (`1.618`), sistema cromático perceptual OKLCH com fallback hexadecimal, tipografia editorial, skeletons de imagem e acessibilidade WCAG 2.2 AA. |

## História de Usuário

**Como** cliente acessando o cardápio pelo celular ou computador,
**Quero** uma interface rápida, legível, com fotos otimizadas sem saltos de layout e totalmente navegável por toque ou teclado,
**Para que** eu escolha minhas pizzas com conforto visual, alto contraste e carregamento imediato mesmo em redes móveis.

## Critérios de Aceitação

- [x] A folha de estilos `src/app/globals.css` define a escala modular da **Lei Áurea** (`--phi: 1.618`, `--phi-inv: 0.618`, `--phi-sqrt: 1.272`) aplicada aos espaçamentos `--space-xs` (`0.382rem`) até `--space-2xl` (`4.236rem`).
- [x] A paleta artesanal (creme de massa `--bg`, vermelho molho `--accent`, verde manjericão `--herb` e dourado forno `--gold`) possui fallbacks hexadecimais e aprimoramento progressivo via `@supports (color: oklch(0.5 0.1 50))`.
- [x] O layout raiz (`src/app/layout.tsx`) configura `lang="pt-BR"`, carrega as fontes `Fraunces` (títulos) e `Plus Jakarta Sans` (interface), faz `preload` da imagem principal `/images/hero-pizza.webp` com `fetchPriority="high"` e disponibiliza o link de salto `.skip-link` (`Ir para o conteúdo principal`).
- [x] O componente `src/components/MenuMedia.tsx` renderiza a tag semântica `<picture>` com `<source type="image/webp">` e fallback `.jpg`, dimensões explícitas `width` e `height` contra *Cumulative Layout Shift (CLS)* e classe `.media-skeleton` até a conclusão do carregamento.
- [x] A interface atende diretrizes **WCAG 2.2 AA**: contorno de foco visível `:focus-visible` (`3px solid var(--accent)`), classes `.sr-only` para leitores de tela, alvos de toque mínimos adequados e respeito a `prefers-reduced-motion: reduce` nas animações de entrada.

## Definição de Pronto (DoD)

- [x] Contraste verificado entre `--ink` e `--bg`/`--surface`, bem como nos estados de erro e badges.
- [x] Zero dependência de bibliotecas pesadas de UI externa; todo o CSS é nativo, semântico e responsivo.
- [x] Metadados dinâmicos de SEO (`generateMetadata`) lendo `brandName`, `neighborhood` e `city` do banco de dados em `src/app/layout.tsx`.

## Tarefas Técnicas e Arquivos Relacionados

### Arquivos Implementados

- `web/src/app/globals.css`: variáveis CSS da Lei Áurea, tokens OKLCH, estilos de cards, modais, gaveta lateral, skeletons e KDS.
- `web/src/app/layout.tsx`: estrutura HTML global, `generateMetadata()`, `preload` de LCP e `.skip-link`.
- `web/src/components/MenuMedia.tsx`: componente reutilizável de mídia com skeleton e transição suave `.is-loaded`.

### Exemplo Real dos Tokens na Lei Áurea e OKLCH (`src/app/globals.css`)

```css
:root {
  /* Golden Ratio Scale (phi = 1.618) */
  --phi: 1.618;
  --phi-inv: 0.618;
  --phi-sqrt: 1.272;

  /* Spacing Scale (Golden Ratio modular) */
  --space-xs: 0.382rem;
  --space-sm: 0.618rem;
  --space-md: 1rem;
  --space-lg: 1.618rem;
  --space-xl: 2.618rem;
  --space-2xl: 4.236rem;
}

@supports (color: oklch(0.5 0.1 50)) {
  :root {
    --bg: oklch(0.975 0.012 78);
    --surface: oklch(0.995 0.004 78);
    --ink: oklch(0.21 0.014 45);
    --accent: oklch(0.51 0.19 27);
    --herb: oklch(0.5 0.14 152);
    --gold: oklch(0.75 0.14 82);
  }
}
```
