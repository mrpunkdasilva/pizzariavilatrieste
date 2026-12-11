# Design System & Especificação Unificada — Pizzaria Vila Trieste

> **Projeto:** `pizzaria-vilatrieste` (`projects/pizzaria-vilatrieste/web`)
> **Bases Metodológicas:**
> - UI/UX & AI Interaction: `skill-ui-ux-design-ai.md` (`ui-ux-ai-design-evaluator`)
> - Acessibilidade: `web-accessibility-agent-skill.md` (WCAG 2.2 Nível AA)
> - Performance: `web-performance-SKILL.md` (Core Web Vitals)
> **Stack:** Astro `7.4.13` (estático, zero-hydration) + CSS Custom Properties (`OKLCH`, `color-mix`, Scroll-Driven Animations, View Transitions API) + Three.js (`three@^0.187.0`) + Anime.js v5 (`animejs@^5.0.1`)
> **Data:** 2026-12-11

---

## 1. Personas, Contexto de Uso e Pilares de UX/UI

### 1.1 Direção Estética e Tom de Voz
* **Conceito:** Trattoria artesanal contemporânea — calor de forno a lenha traduzido por proporções matemáticas da **Lei Áurea (`φ = 1.61803398875`)**, profundidade espacial 3D sutil e interatividade imediata sem atrito.
* **Tom de voz:** Próximo, claro, direto e orientado à ação imediata (ex.: *"Montar meu pedido"*, *"Enviar pedido no WhatsApp"*).
* **Foco de conversão:** Eliminar fricção entre a escolha do sabor no celular e o envio do pedido estruturado para o WhatsApp da pizzaria (`SITE_CONFIG.whatsappDigits`), sem taxas de intermediários.

### 1.2 Mapeamento de Personas e Metas

| Persona | Perfil | Meta Final do Usuário | Tarefa do Sistema | Contexto de Uso |
| :--- | :--- | :--- | :--- | :--- |
| **Morador / Família da Vila Nova Trieste** | Usuário intermediário perpétuo; pede jantar de terça a domingo (`18h30`–`23h30`) | Escolher sabores rápido e pedir sem baixar aplicativo | Filtrar cardápio, calcular total e formatar mensagem pronta para o WhatsApp | Mobile-first (uso com uma mão, conexão 4G/Wi-Fi residencial, ambiente familiar) |
| **Cliente Recorrente de Salão** | Busca ambiente para retirar ou visitar na Av. Atibaia, 3380 | Confirmar horário, endereço e cardápio antes de sair | Exibir horário, endereço clicável (Google Maps) e destaques da casa | Mobile em trânsito ou desktop antes de sair |
| **Atendente / Operação (beneficiário indireto)** | Recebe pedidos no pico noturno | Receber pedido completo sem trocas longas de mensagens | Padronizar itens, quantidades, modalidade, endereço, pagamento e observações | WhatsApp Business no balcão |

### 1.3 Aplicação dos 5 Pilares de UX/UI (`skill-ui-ux-design-ai.md`)

A arquitetura de interface segue integralmente os 5 pilares da skill, mantendo a v1 determinística e preparando a base para futuras extensões assistidas por IA:

1. **Alinhamento de Modelos Mentais (Pilar 1):**
   * Traduz regras operacionais em linguagem do cliente: seletores binários simples (`Entrega` vs. `Retirada`) e formas de pagamento diretas (`Pix`, `Cartão na entrega`, `Dinheiro`).
2. **Gerenciamento Transparente de Latência e Feedback Modeless (Pilar 2):**
   * **< 1 segundo (imediato):** Filtragem por categoria (com `document.startViewTransition()` quando suportado), busca por texto (`#menu-search`) e adição/remoção de itens no carrinho ocorrem localmente em `< 100ms`, sem recarregamento de página.
   * **Feedback não-modal:** O resumo do pedido (`.order-box`) atualiza o total e a lista de itens em tempo real no próprio contexto visual, acompanhado de microinteração tátil (`animejs`), sem modais ou alertas bloqueantes.
   * **Regra dos 3 Limiares (para futuras integrações assíncronas/IA):** `< 1s` micro-feedback visual; `1–10s` skeleton/streaming não-bloqueante; `> 10s` processamento em segundo plano com opção de cancelamento.
3. **Abordagem "Audit, Don't Edit" e Tolerância a Falhas (Pilar 3):**
   * O usuário monta o pedido visualmente e audita o resumo no painel lateral antes de disparar o WhatsApp.
   * **Reversibilidade total:** Botões `-` e `+` (`.qty-btn`) permitem ajustar quantidades ou remover itens instantaneamente sem refazer o pedido do zero.
4. **Redução de Carga Cognitiva e Revelação Progressiva (Pilar 4):**
   * **Sem *Blank Slate*:** O Hero apresenta imediatamente os 3 destaques mais pedidos (*"Mais pedidas da semana"*) sobre atmosfera 3D não-intrusiva, e o catálogo (`#menu-grid`) já inicia populado com todos os 12 itens de `MENU_ITEMS`.
   * **Linguagem Natural Constrangida:** Combina busca livre (`#menu-search`) com filtros por categoria (`.filter-tabs`) e campos estruturados no formulário (`#order-form`).
   * **Chunking:** Cada item ocupa um card padronizado (`.menu-card`) com informações essenciais: tag opcional (`.item-tag`), título (`h3`), preço à direita (`.item-price`), descrição curta (`.item-desc`) e ação única (`.add-btn`).
5. **Interação Híbrida (Pilar 5):**
   * **Split View Persistente:** Na seção `#cardapio`, o catálogo navegável fica à esquerda (`~1.618fr` / `1.45fr`–`1.62fr` em proporção áurea) e o canvas persistente de pedido (`.order-box`, `position: sticky` em desktop `>= 960px`) fica à direita (`1fr` / `0.85fr`–`1fr`), eliminando troca de tela entre escolher e revisar.

---

## 2. Lei Áurea (`φ`) & Fundamentos Visuais (`OKLCH`)

Todos os tokens abaixo fundamentam a implementação em `web/src/styles/global.css` e `web/src/layouts/BaseLayout.astro`.

### 2.1 Proporção Áurea de Distribuição Cromática

A ocupação visual da interface segue a decomposição áurea da unidade (`φ⁻¹ + φ⁻³ + φ⁻⁴ ≈ 100%`):

| Camada Cromática | Proporção Alvo | Tokens Associados | Papel na Interface |
| :--- | :---: | :--- | :--- |
| **Neutros Quentes (Fundo & Superfície)** | **61.8%** (`φ⁻¹`) | `--bg`, `--surface` | Respiro visual, leitura confortável e destaque natural das fotografias das pizzas |
| **Estrutura & Apoio** | **23.6%** (`φ⁻³`) | `--surface-alt`, `--ink`, `--ink-muted`, `--border` | Tipografia, divisores, superfícies secundárias e hierarquia estrutural |
| **Acentos Cromáticos** | **14.6%** (`φ⁻⁴`) | `--accent`, `--herb`, `--gold` (e variantes derivadas) | CTAs de conversão, preços, badges de destaque, status ativo e foco acessível |

### 2.2 Harmonia Cromática em OKLCH via Ângulo Áureo (`137.508°`)

A paleta é construída no espaço perceptual **OKLCH** (luminosidade uniforme `L`, croma `C` e matiz `H`), partindo da cor semente do forno e aplicando rotações derivadas do **Ângulo Áureo (`360° / φ² ≈ 137.508°`)**, com fallbacks hexadecimais explícitos para compatibilidade legada e derivação dinâmica via `color-mix(in oklch, ...)`.

| Token CSS | Valor OKLCH / Derivação | Fallback Hex | Ângulo / Papel Semântico | Contraste Mínimo |
| :--- | :--- | :---: | :--- | :--- |
| `--accent` | `oklch(0.51 0.19 27)` | `#b91c1c` | **Semente (H = 27°)** — Tomate/Forno; `.btn-primary`, preços, eyebrows, `:focus-visible` | `>= 5.8:1` com `#ffffff` (AA) |
| `--accent-dark` | `color-mix(in oklch, var(--accent) 82%, black)` | `#991b1b` | Estado `:hover` de `.btn-primary` | `>= 7.5:1` com `#ffffff` (AAA) |
| `--accent-soft` | `color-mix(in oklch, var(--accent) 10%, var(--surface))` | `#fef2f2` | Fundo de `.item-tag` e alertas de erro | `> 5.4:1` com texto `--accent` |
| `--herb` | `oklch(0.50 0.14 152)` | `#15803d` | **Rotação Áurea (+137.5° ajustada a 152°)** — Verde Manjericão/WhatsApp; `.btn-whatsapp`, `.dot` | `>= 4.8:1` com `#ffffff` (AA) |
| `--herb-dark` | `color-mix(in oklch, var(--herb) 82%, black)` | `#166534` | Estado `:hover` de `.btn-whatsapp` | `>= 6.5:1` com `#ffffff` (AA+) |
| `--herb-soft` | `color-mix(in oklch, var(--herb) 10%, var(--surface))` | `#f0fdf4` | Confirmações positivas e feedback inline | `> 4.6:1` com texto `--herb` |
| `--gold` | `oklch(0.75 0.14 82)` | `#ca8a04` | **Segundo Salto Áureo (H = 82°)** — Dourado Massa/Azeite; acentos decorativos, bordas de destaque, partículas 3D | Elemento gráfico / acento |
| `--gold-soft` | `oklch(0.96 0.04 85)` | `#fefce8` | Fundo suave de selos especiais e brilho de forno | `> 12:1` com texto `--ink` |
| `--bg` | `oklch(0.975 0.012 85)` | `#faf7f2` | Neutro quente principal (creme farinha); `body`, Hero, inputs | Base clara |
| `--surface` | `oklch(1 0 0)` | `#ffffff` | Superfície elevada; `.menu-card`, `.order-box`, `.hero-card`, `footer` | Base branca |
| `--surface-alt` | `oklch(0.945 0.018 83)` | `#f3ede2` | Superfície secundária; `#diferenciais`, `.badge`, `.qty-btn` | Base creme |
| `--ink` | `oklch(0.21 0.008 60)` | `#1c1917` | Texto principal; títulos, corpo, `.tab-btn.is-active` | `> 15:1` sobre `--bg` e `--surface` |
| `--ink-muted` | `oklch(0.44 0.012 65)` | `#57534e` | Texto secundário; subtítulos, descrições, rótulos | `>= 6.5:1` sobre `--bg` e `--surface` (AA) |
| `--border` | `color-mix(in oklch, var(--ink) 12%, var(--bg))` | `#e7e0d3` | Borda estrutural; divisores, cards, inputs e header | Elemento estrutural |

```css
:root {
  --phi: 1.61803398875;
  --sqrt-phi: 1.27201964951;

  /* Fallbacks legados + OKLCH */
  --bg: #faf7f2;
  --bg: oklch(0.975 0.012 85);
  --surface: #ffffff;
  --surface: oklch(1 0 0);
  --surface-alt: #f3ede2;
  --surface-alt: oklch(0.945 0.018 83);
  --ink: #1c1917;
  --ink: oklch(0.21 0.008 60);
  --ink-muted: #57534e;
  --ink-muted: oklch(0.44 0.012 65);

  --accent: #b91c1c;
  --accent: oklch(0.51 0.19 27);
  --accent-dark: color-mix(in oklch, var(--accent) 82%, black);
  --accent-soft: color-mix(in oklch, var(--accent) 10%, var(--surface));

  --herb: #15803d;
  --herb: oklch(0.50 0.14 152);
  --herb-dark: color-mix(in oklch, var(--herb) 82%, black);
  --herb-soft: color-mix(in oklch, var(--herb) 10%, var(--surface));

  --gold: #ca8a04;
  --gold: oklch(0.75 0.14 82);
  --gold-soft: #fefce8;
  --gold-soft: oklch(0.96 0.04 85);

  --border: color-mix(in oklch, var(--ink) 12%, var(--bg));
}
```

> **Regra de erro:** Mensagens de validação inline (ex.: erro de endereço obrigatório) utilizam `--accent` combinado com fundo `--accent-soft` e texto/ícone explícito, nunca dependendo apenas de cor.

### 2.3 Escala Tipográfica e Espaçamento Áureo (`φ` e `√φ`)

Carregada via Google Fonts em `BaseLayout.astro` com `preconnect` para `fonts.googleapis.com` e `fonts.gstatic.com` e parâmetro `display=swap`:

* **Display / Títulos (`h1`–`h4`, `.brand-mark`):** `'Fraunces', Georgia, serif` (pesos `600`, `700`), `line-height: 1.18`.
* **UI / Corpo (`body`):** `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (pesos `400`, `500`, `600`, `700`), `line-height: 1.55` (`≈ φ` em leitura confortável).

A progressão modular utiliza `φ = 1.618` para saltos principais e `√φ = 1.272` para degraus intermediários:

| Token / Elemento | Fórmula / Valor | Equivalente (`rem`) | Uso Principal |
| :--- | :--- | :---: | :--- |
| `--text-xs` | `1rem / √φ` | `~0.786rem` (`0.8rem` mínimo legível) | `.section-eyebrow`, `.item-tag` |
| `--text-sm` | `1rem / 1.08` | `0.92rem` | Descrições curtas, metadados |
| `--text-base` | `1rem` | `1rem` (`16px`) | Corpo, inputs mobile (`>= 16px` evita zoom no iOS) |
| `--text-md` | `1rem * √φ` | `1.272rem` (`~1.3rem`) | `.order-box h3`, `.menu-card h3` (`1.08rem`–`1.272rem`) |
| `--text-lg` | `1rem * φ` | `1.618rem` | Subtítulos de destaque |
| `--text-xl` | `clamp(1.618rem, 3vw, 2.25rem)` | `1.618rem` – `2.25rem` | `.section-title` (`h2`) |
| `--text-2xl` | `clamp(2.058rem, 4.5vw, 3.33rem)` | `2.058rem` (`φ * √φ`) – `3.33rem` (`φ² * √φ`) | `h1` do Hero (`letter-spacing: -0.02em`) |

Escala de espaçamento áureo derivada de `1rem`:

| Token | Expressão | Valor Aproximado | Aplicação |
| :--- | :--- | :---: | :--- |
| `--space-2xs` | `calc(1rem / (var(--phi) * var(--phi)))` | `~0.382rem` | Gaps mínimos entre ícone e texto |
| `--space-xs` | `calc(1rem / var(--phi))` | `~0.618rem` | Padding interno compacto, margem entre título e descrição |
| `--space-sm` | `calc(1rem / var(--sqrt-phi))` | `~0.786rem` | Gap entre chips e itens de formulário |
| `--space-md` | `1rem` | `1rem` (`16px`) | Padding padrão mobile e espaçamento base |
| `--space-lg` | `calc(1rem * var(--sqrt-phi))` | `~1.272rem` | Padding interno de `.menu-card` e `.order-box` |
| `--space-xl` | `calc(1rem * var(--phi))` | `~1.618rem` | Gap entre colunas e blocos internos |
| `--space-2xl` | `calc(1rem * var(--phi) * var(--phi))` | `~2.618rem` | Respiro entre cabeçalho de seção e grade |
| `--space-section` | `clamp(3.33rem, 6vw, 4.236rem)` | `~3.33rem` – `4.236rem` (`φ³`) | Padding vertical de `.section` |

### 2.4 Raios, Sombras, Breakpoints e Sticky Scroll

| Token / Regra | Valor | Aplicação |
| :--- | :--- | :--- |
| `--max-width` | `1120px` | Largura máxima do `.container` (`padding-inline: 1rem` mobile, `1.5rem` `>= 768px`) |
| `--radius` | `14px` | Cards principais (`.menu-card`, `.hero-card`, `.order-box`, `.benefit-card`, `.payment-card`) |
| Raios menores | `999px` (pill), `10px`, `8px` | Botões e badges (`999px`), `.brand-mark` e `#menu-search` (`10px`), inputs (`8px`) |
| `--shadow-sm` | `0 2px 8px color-mix(in oklch, var(--ink) 6%, transparent)` | `.menu-card`, `.payment-card` |
| `--shadow-md` | `0 10px 28px color-mix(in oklch, var(--ink) 9%, transparent)` | `.hero-card`, `.order-box` |
| `scroll-padding-top` | `84px` (`html`) | Compensa o header sticky (`min-height: 68px` + `16px` de respiro) |
| Breakpoints | `768px`, `860px`, `900px`, `960px` | Nav desktop (`768px`), localização (`860px`), hero (`900px`), split view cardápio (`960px`) |

---

## 3. Motor 3D, Animações e Tecnologias Inovadoras

Toda a camada cinética e espacial foi projetada para elevar a percepção artesanal da marca mantendo **LCP, INP e CLS intactos** e **respeito absoluto a `prefers-reduced-motion: reduce`**.

### 3.1 Three.js (`three`): Cena WebGL 3D Atmosférica no Hero
* **Escopo visual:** Canvas WebGL posicionado como plano de fundo atmosférico no `Hero.astro` (`pointer-events: none; aria-hidden="true"`), renderizando:
  1. **Anel de Forno Procedural:** Geometria toroidal/anelada com emissão quente sutil entre `--accent` (`oklch(0.51 0.19 27)`) e `--gold` (`oklch(0.75 0.14 82)`).
  2. **Partículas de Brasa e Farinha:** Sistema de partículas leves (`Points` / `BufferGeometry`) com flutuação orgânica em baixa densidade (`<= 120` partículas), evocando faíscas de lenha e farinha polvilhada.
* **Estratégia de Carregamento Zero-Impacto (LCP / INP):**
  * O módulo Three.js **nunca** é importado de forma síncrona nem no `<head>`.
  * É carregado via `dynamic import('three')` apenas após o carregamento inicial dentro de `requestIdleCallback` (com fallback `setTimeout(..., 200)` para navegadores sem suporte), garantindo que `h1` e `/images/hero-pizza.webp` pintem primeiro.
  * Pausado automaticamente quando a aba perde visibilidade (`document.hidden`) ou quando o Hero sai do viewport (`IntersectionObserver`).
* **Acessibilidade:** Se `window.matchMedia('(prefers-reduced-motion: reduce)').matches` for `true`, o canvas 3D **não é inicializado** (ou exibe apenas camada CSS estática), evitando qualquer movimento contínuo.

### 3.2 Anime.js v5 (`animejs`): Coreografia e Microinterações Táteis
* **Coreografia de Entrada (`stagger`):** Revelação escalonada dos elementos do Hero e dos cards visíveis do cardápio com atraso baseado em ritmo áureo (ex.: `34ms`–`55ms`, sequência de Fibonacci), animando apenas `opacity` e `transform` (GPU-composited).
* **Microinterações Táteis:**
  * Pulso elástico sutil no botão `.add-btn` ao confirmar *"Adicionado"*.
  * Realce suave na linha do item inserido ou atualizado dentro da `.order-box` e no contador `#cart-total`.
* **Acessibilidade:** Toda chamada ao `animejs` verifica `prefers-reduced-motion: reduce`; quando ativo, aplica estados finais imediatamente (`duration: 0` ou bypass completo).

### 3.3 CSS 3D Perspective & Tilt nos Cards
* **Configuração 3D:** Cards do cardápio (`.menu-card`) e destaque do Hero (`.hero-card`) operam em contexto espacial com `perspective: 1000px` no container e `transform-style: preserve-3d` no elemento, aplicando inclinação sutil (`rotateX` / `rotateY` limitados a `±4deg`) e brilho especular quente reativo ao ponteiro.
* **Isolamento por Capacidade de Ponteiro:** Aplicado exclusivamente sob `@media (hover: hover) and (pointer: fine)` e `@media (prefers-reduced-motion: no-preference)`. Em dispositivos touch (`pointer: coarse`), o efeito permanece desativado para preservar scroll fluido e evitar disparo acidental.

### 3.4 CSS Scroll-Driven Animations & View Transitions API
* **CSS Scroll-Driven Animations (`animation-timeline: view()`):**
  * Seções abaixo da dobra (`#diferenciais`, `#localizacao`) e blocos de benefícios utilizam revelação progressiva nativa via CSS (`animation-timeline: view(); animation-range: entry 0% cover 28%;`) sem listeners de `scroll` em JavaScript.
  * Encapsulado em `@supports (animation-timeline: view())` e `@media (prefers-reduced-motion: no-preference)`.
* **View Transitions API (`document.startViewTransition()`):**
  * Ao alternar categorias em `.filter-tabs`, a atualização de visibilidade em `#menu-grid` utiliza `document.startViewTransition(() => applyFilters())` quando disponível, com fallback instantâneo e direto para `applyFilters()` caso a API não seja suportada ou `prefers-reduced-motion: reduce` esteja ativo.

---

## 4. Direção de Arte e Arquitetura de Imagens

### 4.1 Direção Fotográfica
* **Estética:** Iluminação quente natural de forno artesanal, ângulos de 45 graus ou *top-down* sobre superfície de madeira rústica ou pedra clara, evidenciando bordas aeradas, queijo derretido e ingredientes frescos.
* **Proibição de bloat:** Nunca servir PNGs sem compressão em produção; utilizar `<picture>` com formatos modernos (`WebP` -> fallback `.jpg`) mantendo os nomes-base planejados em `/images/`.

### 4.2 Especificação dos Ativos em `/images/`

| Arquivo Planejado (`/images/...`) | Local de Uso | Proporção (`aspect-ratio`) | `width` x `height` Explícitos | Prioridade de Carregamento | Política de `alt` |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `/images/hero-pizza.webp` (fallback `.jpg`) | Hero (`Hero.astro` — candidato principal a LCP) | `4 / 3` | `width="1152" height="864"` | `fetchpriority="high"` + `decoding="async"` (sem `loading="lazy"`) | **Descritivo:** *"Pizza artesanal da Pizzaria Vila Trieste recém-saída do forno com borda dourada e manjericão fresco"* |
| `/images/pizza-calabresa.webp` (fallback `.jpg`) | Card `pizza-calabresa` (`MenuOrderSection.astro`) | `4 / 3` | `width="768" height="576"` | `loading="lazy"` + `decoding="async"` | **Descritivo:** *"Pizza Calabresa Artesanal com rodelas de calabresa, cebola roxa e orégano"* |
| `/images/pizza-frango-catupiry.webp` (fallback `.jpg`) | Card `pizza-frango-catupiry` (`MenuOrderSection.astro`) | `4 / 3` | `width="768" height="576"` | `loading="lazy"` + `decoding="async"` | **Descritivo:** *"Pizza Frango com Catupiry com peito de frango desfiado e cobertura cremosa"* |
| `/images/pizza-especial-trieste.webp` (fallback `.jpg`) | Card `pizza-trieste` (`MenuOrderSection.astro`) | `4 / 3` | `width="768" height="576"` | `loading="lazy"` + `decoding="async"` | **Descritivo:** *"Pizza Especial Vila Trieste com lombo canadense, champignon, Catupiry e bacon crocante"* |

### 4.3 Regras de `alt` e Prevenção de CLS
1. **Imagem informativa / destaque do Hero:** `alt` obrigatório, conciso e contextualizado (sem prefixos redundantes como *"Foto de..."*).
2. **Imagens em cards do cardápio:** Usar `alt` descritivo focado nos ingredientes visuais ou `alt=""` se estritamente ornamental, evitando repetição dupla com o `<h3>`.
3. **Ícones, marcadores visuais e canvas 3D:** `.brand-mark`, `.dot`, SVGs decorativos e `<canvas>` do Three.js sempre com `aria-hidden="true"`.
4. **Reserva de espaço:** Todo `<img>` declara `width`, `height` e CSS `aspect-ratio: 4 / 3; object-fit: cover; width: 100%; height: auto;` para garantir `CLS = 0`.

---

## 5. Padrões de Acessibilidade WCAG 2.2 AA

Baseado integralmente em `web-accessibility-agent-skill.md`.

### 5.1 As 5 Regras do ARIA e HTML Semântico Primeiro
1. **HTML nativo primeiro:** `<header>`, `<nav>`, `<main id="main-content">`, `<footer>`, `<button type="button">`, `<a href>`, `<fieldset>`, `<legend>` e `<label>` antes de recorrer a `role`.
2. **Não alterar semântica nativa:** Nunca aplicar `role="tab"` em headings ou `role="button"` em `<div>`.
3. **Todo controle ARIA interativo deve funcionar via teclado:** `Enter`, `Space`, `Escape` e setas direcionais (se utilizado padrão `tablist`).
4. **Nunca ocultar elementos focáveis:** Jamais usar `aria-hidden="true"` ou `role="presentation"` em botões, links ou inputs.
5. **Nome Acessível alinhado ao rótulo visual:** Todo botão/controle expõe texto ou `aria-label` claro e compatível com controle por voz (ex.: `aria-label="Remover uma unidade de Calabresa Artesanal"`).

### 5.2 Critérios WCAG 2.2 AA e `prefers-reduced-motion: reduce`

| Critério WCAG 2.2 | Nível | Requisito no `pizzaria-vilatrieste` | Implementação Obrigatória |
| :--- | :---: | :--- | :--- |
| **2.4.11 Focus Not Obscured (Minimum)** | AA | Nenhum elemento focado pode ficar encoberto pelo `.site-header` (`position: sticky`, `68px`). | `scroll-padding-top: 84px;` em `html` + `:focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }`. |
| **2.5.8 Target Size (Minimum)** | AA | Alvos interativos com mínimo de **24x24 px CSS**, meta recomendada de **44x44 px** em mobile. | `min-height: 44px; min-width: 44px;` em `.btn`, `.tab-btn`, links móveis e `.qty-btn` (ou `36x36px` com `gap >= 8px` em desktop compacto). |
| **3.3.7 Redundant Entry** | A | Evitar redigitação de dados no mesmo fluxo. | Preservar `#customer-address`, `#payment-method` e `#order-notes` durante edições do carrinho; `autocomplete="street-address"`. |
| **2.4.1 Bypass Blocks** | A | Pular header repetitivo ao conteúdo principal. | `.skip-link` apontando para `#main-content`. |
| **2.3.3 Animation from Interactions** | AAA / Boas práticas AA | Garantir ausência de desconforto vestibular por movimento. | `@media (prefers-reduced-motion: reduce)` desativa obrigatoriamente: Three.js no Hero, coreografias do Anime.js, Tilt 3D dos cards, Scroll-Driven Animations (`animation-timeline: view()`) e transições de `startViewTransition()`. |
| **1.4.3 / 1.4.11 Contraste** | AA | Texto normal `>= 4.5:1`, texto grande e indicadores de foco/borda `>= 3:1`. | Paleta OKLCH verificada na Seção 2.2. |

### 5.3 Padrões Obrigatórios nos Componentes Interativos

1. **Filtros de Categoria (`.filter-tabs`):**
   * Botões nativos de alternância com `aria-pressed="true"` / `"false"` dentro de `<div class="filter-tabs" role="group" aria-label="Filtrar por categoria">` (ou `tablist` completo com `ArrowLeft`/`ArrowRight` conforme WAI-ARIA APG).
2. **Rótulos Explícitos (`<label for>`):**
   * Todos os inputs (`#menu-search`, `#customer-address`, `#payment-method`, `#order-notes`) vinculados a `<label for="...">`, nunca dependendo apenas de `placeholder`.
3. **Validação de Endereço (`#customer-address`):**
   * Quando `Entrega` estiver selecionada e o campo estiver vazio ao submeter:
     * Aplicar `aria-invalid="true"` em `#customer-address`.
     * Vincular `#address-error` via `aria-describedby="address-error"`.
     * Mover foco para `#customer-address` e exibir texto claro inline (*"Informe a rua e o número para entrega."*).
     * Limpar `aria-invalid` ao preencher ou alternar para `Retirada`.
4. **Live Regions (`role="status"`):**
   * **Contagem de filtros / busca:** Elemento com `role="status"` e `aria-live="polite"` anunciando alterações (ex.: *"Exibindo 4 itens em Especiais"*).
   * **Feedback de adição ao carrinho:** Live region dedicada (`role="status"`, `.sr-only`) anunciando *"{Nome do item} adicionado ao pedido. Total: R$ XX,XX"* sem roubar o foco.

---

## 6. Orçamentos e Regras de Performance (Core Web Vitals)

Baseado integralmente em `web-performance-SKILL.md`.

### 6.1 Orçamentos Alvo (75º Percentil — Mobile & Desktop)

| Métrica | Meta (Good) | Limite Máximo Aceito | Foco no `pizzaria-vilatrieste` |
| :--- | :---: | :---: | :--- |
| **LCP** (Largest Contentful Paint) | `<= 2.5 s` | `2.5 s` | `h1` do Hero ou `/images/hero-pizza.webp` (nunca bloqueado por Three.js) |
| **INP** (Interaction to Next Paint) | `<= 200 ms` | `200 ms` | Cliques em `.tab-btn`, digitação em `#menu-search`, `.add-btn`, `.qty-btn` |
| **CLS** (Cumulative Layout Shift) | `<= 0.10` | `0.05` (alvo rigoroso) | Imagens com dimensões explícitas, fontes com `swap`, canvas 3D em camada fixa `inset: 0` |
| **TTFB** (Time to First Byte) | `<= 800 ms` | `600 ms` | HTML estático servido via CDN edge com Brotli (`br`) |

### 6.2 Playbooks Aplicados ao Astro + Camada Cinética

1. **Zero Hydration Desnecessária & Lazy Dynamic Import:**
   * O projeto utiliza Astro estático sem frameworks JS de UI (sem React/Vue/Svelte).
   * **Three.js (`three`):** Carregado exclusivamente via `import('three')` dentro de `requestIdleCallback` após a pintura inicial do Hero, com árvore reduzida (importando apenas as classes necessárias, favorecendo tree-shaking do Vite/Rollup).
   * **Anime.js v5 (`animejs`):** Importado de forma enxuta apenas para os trechos interativos/visíveis.
2. **Otimização de LCP (4 Estágios):**
   * **TTFB:** Build estático em CDN com Brotli e zero redirecionamentos encadeados.
   * **Resource Load Delay:** `fetchpriority="high"` (e nunca `loading="lazy"`) em `/images/hero-pizza.webp`; `<link rel="preconnect">` restrito às 2 origens de fontes.
   * **Resource Load Duration:** Imagens dimensionadas (`1152x864` no Hero, `768x576` nos cards) em `WebP` com fallback `.jpg`.
   * **Element Render Delay:** CSS crítico enxuto, `font-display: swap` e zero scripts bloqueantes no `<head>`.
3. **Otimização de INP (3 Fases):**
   * **Busca (`#menu-search`):** Debounce leve (`120ms`–`150ms`) ou atualização em `requestAnimationFrame`.
   * **Sem *Forced Reflows*:** Não intercalar leituras de layout (`offsetHeight`, `getBoundingClientRect`) com escritas no DOM durante `applyFilters()`, `renderCart()` ou cálculo de Tilt 3D (ler geometria apenas no `pointerenter` ou em lote antes de escrever `style.transform`).
   * **Presentation Delay:** `content-visibility: auto; contain-intrinsic-size: auto 500px;` em `#diferenciais`, `#localizacao` e `.site-footer`.
   * **Animações na GPU:** Animar exclusivamente propriedades compostas (`transform`, `opacity`).
4. **Prevenção de CLS (`CLS <= 0.10`):**
   * Todas as imagens com `width`, `height` e `aspect-ratio` explícitos.
   * Canvas Three.js com `position: absolute; inset: 0; pointer-events: none;` dentro de container com altura reservada, garantindo `CLS = 0`.
   * `font-display: swap` para evitar FOIT.

---

## 7. Arquitetura de Componentes, Matriz de Estados e Microcopy

### 7.1 Inventário de Componentes (`web/src/components/`)

| Componente | Padrão UX/UI & Tecnologia | Responsabilidade Principal |
| :--- | :--- | :--- |
| `BaseLayout.astro` | Estrutura semântica & SEO | `<html lang="pt-BR">`, `preconnect` de fontes, JSON-LD `Restaurant`, `.skip-link` |
| `Header.astro` | Navegação persistente | Header sticky (`68px`, `backdrop-filter: blur(10px)`), marca `VT`, links de âncora e CTA WhatsApp |
| `Hero.astro` | Prevenção de *Blank Slate* + Three.js Idle | Proposta de valor, 2 CTAs, 3 métricas, card de destaques com Tilt 3D e canvas WebGL atmosférico |
| `MenuOrderSection.astro` | *Split View* Áureo + View Transitions + Anime.js | Filtros (`.filter-tabs`), busca (`#menu-search`), grade `.menu-grid` com Tilt 3D, `.order-box` e live regions |
| `LocationSection.astro` | *Chunking* + Scroll-Driven Animations | Benefícios (`#diferenciais`), endereço/horário (`#localizacao`) e formas de pagamento |
| `Footer.astro` | Encerramento informativo | Endereço completo, horário resumido e telefone WhatsApp |

### 7.2 Matriz de Estados dos Componentes Interativos

| Componente | Default | Hover / Focus-Visible | Loading / Transition | Success | Error / Fallback | Disabled |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Botão Primário (`.btn-primary`)** | Fundo `--accent`, texto `#ffffff` | Fundo `--accent-dark`; `:focus-visible` `3px solid var(--accent)` | *(Se assíncrono)* `"Processando..."` | Navegação suave para `#cardapio` ou `#localizacao` | Mensagem inline não-modal | `opacity: 0.5; cursor: not-allowed` |
| **Botão WhatsApp (`.btn-whatsapp`)** | Fundo `--herb`, texto `#ffffff` | Fundo `--herb-dark`; `:active` `translateY(1px)` | `"Abrindo WhatsApp..."` | Abre `wa.me` em nova aba (`noopener,noreferrer`) | Fallback exibindo resumo copiável | `#send-whatsapp` desabilitado enquanto `cart.size === 0` |
| **Botão Outline / Adicionar (`.btn-outline`, `.add-btn`)** | Fundo `--surface`, borda `--border` | Borda `--ink`; `:focus-visible` `3px solid var(--accent)` | — | Micro-feedback `"Adicionado"` (`1.2s`) + pulso `animejs` + `role="status"` | — | — |
| **Card de Pizza (`.menu-card`)** | Fundo `--surface`, `--shadow-sm` | Tilt 3D sutil (`±4deg`, apenas `hover: hover` + `no-preference`) | Entrada escalonada `animejs` (`stagger`) | — | Sem Tilt em touch ou `reduced-motion` | — |
| **Filtros (`.tab-btn`)** | Fundo `--surface`, texto `--ink-muted` | `.is-active` / `aria-pressed="true"`: fundo `--ink`, texto `#ffffff` | `document.startViewTransition()` quando suportado | Filtra `.menu-card` em `< 100ms` + `role="status"` | Exibe `#empty-filter` se `visibleCount === 0` | — |
| **Busca (`#menu-search`)** | Placeholder com exemplos | Borda destacada + `:focus-visible` | Debounce leve (`120ms`) | Lista filtrada + contagem em `role="status"` | `#empty-filter` visível com orientação | — |
| **Controles de Quantidade (`.qty-btn`)** | Fundo `--surface-alt`, alvo `>= 24x24px` (meta `44x44px`) | Borda `--ink` + `:focus-visible` | — | Incrementa/decrementa e recalcula `#cart-total` | Remove item quando `qty === 0` | — |
| **Campo Endereço (`#customer-address`)** | Fundo `--bg`, borda `--border` | `:focus-visible` `3px solid var(--accent)` | — | Estado válido (`aria-invalid` ausente) | `aria-invalid="true"`, borda `--accent`, `#address-error` via `aria-describedby` | Oculto (`hidden`) em `Retirada` |

### 7.3 Fluxos de Exceção Especificados
1. **Busca ou filtro sem correspondência:** Oculta cards incompatíveis e exibe `#empty-filter` (*"Nenhum item encontrado para essa busca. Tente outro sabor."*).
2. **Pedido vazio:** `#cart-empty` permanece visível e `#send-whatsapp` fica `disabled`.
3. **Entrega selecionada sem endereço:** Impede envio, aplica `aria-invalid="true"`, exibe `#address-error` e move foco para `#customer-address`.
4. **Bloqueio de pop-up ao abrir `wa.me`:** Disponibiliza fallback não-modal com texto formatado e botão *"Copiar resumo do pedido"*.

### 7.4 Guia Oficial de Microcopy

* **Link de Acessibilidade (`.skip-link`):** `Ir para o conteúdo principal`
* **CTA Hero Primário:** `Montar meu pedido`
* **CTA Hero Secundário:** `Falar no WhatsApp`
* **Rótulo de Busca (`.sr-only` / `<label for="menu-search">`):** `Buscar sabor ou bebida`
* **Placeholder de Busca:** `Buscar sabor (ex.: calabresa, catupiry)...`
* **Ação no Card (`.add-btn`):** `+ Adicionar ao pedido`
* **Feedback de Adição:** `Adicionado`
* **Estado Vazio (Busca):** `Nenhum item encontrado para essa busca. Tente outro sabor.`
* **Estado Vazio (Carrinho):** `Nenhum item selecionado ainda.`
* **Rótulo de Endereço:** `Endereço na Vila Nova Trieste / Jarinu`
* **Placeholder de Endereço:** `Rua, número e complemento`
* **Erro de Endereço:** `Informe a rua e o número para entrega.`
* **Placeholder de Observações:** `Ex.: sem cebola, troco para R$ 100`
* **CTA Final do Pedido:** `Enviar pedido no WhatsApp`

---

## 8. Checklist Unificado de Qualidade (UX/UI + WCAG 2.2 AA + Core Web Vitals)

### Lei Áurea & Sistema Visual (`OKLCH`)
- [ ] **Proporção Cromática Áurea:** Distribuição visual respeitando `61.8%` neutros quentes (`--bg`, `--surface`), `23.6%` estrutura (`--surface-alt`, `--ink`, `--border`) e `14.6%` acentos (`--accent`, `--herb`, `--gold`).
- [ ] **Tokens OKLCH + Fallbacks:** `--accent`, `--herb`, `--gold`, `--gold-soft` e neutros definidos em `oklch(...)` com fallback hexadecimal e derivações via `color-mix(in oklch, ...)`.
- [ ] **Escala Modular Áurea:** Tipografia e espaçamentos derivados de `φ = 1.618` e `√φ = 1.272`.

### UX/UI & Interação (`skill-ui-ux-design-ai.md`)
- [ ] **Sem Telas em Branco:** Hero exibe os 3 destaques da semana e `#menu-grid` inicia populado com `MENU_ITEMS`.
- [ ] **Feedback Imediato (< 100ms):** Filtros, busca e atualização do `.order-box` respondem instantaneamente no cliente.
- [ ] **Feedback Não-Modal:** Nenhum diálogo bloqueia o fluxo de escolha; erros e confirmações são exibidos inline.
- [ ] **Audit, Don't Edit:** Cliente revisa quantidades e valores no `.order-box` antes de abrir o WhatsApp.

### Acessibilidade WCAG 2.2 AA (`web-accessibility-agent-skill.md`)
- [ ] **5 Regras do ARIA:** HTML semântico nativo priorizado; nenhum elemento focável ou canvas com foco exposto; canvas 3D com `aria-hidden="true"`.
- [ ] **`prefers-reduced-motion: reduce`:** Desativa obrigatoriamente Three.js, Anime.js, Tilt 3D, Scroll-Driven Animations e View Transitions.
- [ ] **2.4.11 Focus Not Obscured:** `scroll-padding-top: 84px` configurado em `html` para compensar o header sticky.
- [ ] **2.5.8 Target Size (Minimum):** Todos os botões, abas e `.qty-btn` respeitam `>= 24x24px` (meta `44x44px` em alvos táteis móveis).
- [ ] **3.3.7 Redundant Entry:** Estado do formulário preservado e `autocomplete="street-address"` ativo no endereço.
- [ ] **Live Regions & Validação:** `role="status"` para contagem de filtros e adição ao carrinho; `aria-invalid` + `aria-describedby` no erro de endereço.

### Performance Core Web Vitals (`web-performance-SKILL.md`)
- [ ] **LCP `<= 2.5s`:** `/images/hero-pizza.webp` com `fetchpriority="high"` e sem `loading="lazy"`; Three.js carregado apenas via `dynamic import()` dentro de `requestIdleCallback`.
- [ ] **INP `<= 200ms`:** Zero hydration desnecessária no Astro, busca com debounce leve e ausência de *forced reflows* no JS do carrinho ou no Tilt 3D.
- [ ] **CLS `<= 0.10`:** Imagens com `width`, `height` e `aspect-ratio` explícitos; canvas 3D em `position: absolute; inset: 0`; fontes com `font-display: swap`.
- [ ] **Renderização Abaixo da Dobra:** `content-visibility: auto` aplicado em `#diferenciais`, `#localizacao` e `.site-footer`.
