# Configuração e Arquitetura do Frontend Web

O frontend da **Pizzaria Vila Trieste** foi construído com **Next.js 15 (App Router)**, **React 19** e **CSS moderno nativo** em `web/src/app/globals.css`. Ele atende tanto a vitrine pública voltada para conversão mobile quanto as ferramentas operacionais de alta densidade (KDS da cozinha e PDV de balcão).

Este guia explica como páginas, componentes, estilos, imagens e o build standalone estão organizados para que você possa evoluir a interface com segurança.

---

## 1. Páginas e Renderização (`web/src/app/`)

O App Router combina **Server Components** (para carregamento rápido e SEO na vitrine) e **Client Components** (`'use client'`, para interatividade intensa em tempo real):

| Arquivo | Tipo | Como funciona |
|---------|------|---------------|
| `src/app/layout.tsx` | Server Component | Define `<html lang="pt-BR">`, gera metadados dinâmicos (`generateMetadata`) lendo o nome e bairro da loja via `getStoreSettings()`, carrega as fontes `Fraunces` (títulos serifados) e `Plus Jakarta Sans` (interface), faz `preload` da imagem hero `/images/hero-pizza.webp` para otimizar o LCP e injeta o link de acessibilidade `skip-link`. |
| `src/app/page.tsx` | Server Component | Busca em paralelo `getMenuItems()` e `getStoreSettings()` diretamente no servidor a cada acesso (`dynamic = 'force-dynamic'`) e entrega os dados prontos para o componente `StorefrontClient`. |
| `src/app/admin/page.tsx` | Client Component | Painel operacional unificado do lojista e da cozinha: login por PIN, quadro KDS com polling a cada 15s e alerta sonoro via Web Audio API, histórico com busca, fechamento de caixa com exportação CSV, CRUD de produtos e formulário de configurações/bairros. |
| `src/app/admin/balcao/page.tsx` | Client Component | Tela dedicada de PDV para lançamento rápido de pedidos de balcão e telefone, integrada com impressão térmica e exibição imediata de QR Code Pix. |
| `src/app/admin/pedidos/[id]/page.tsx` | Client Component | Página de detalhes completos de um pedido específico, permitindo troca de status, reimpressão de comanda e consulta do QR Code Pix. |

---

## 2. Componentes Reutilizáveis (`web/src/components/`)

Cada parte interativa complexa foi isolada em um componente focado dentro de `web/src/components/`:

- **`StorefrontClient.tsx`**: gerencia o estado da loja pública (busca, filtros de categoria, ordenação, sacola persistida em `localStorage` sob a chave `vilatrieste_cart_v1`, perfil rápido sem senha em `vilatrieste_customer_v1`, rastreamento de pedido ao vivo e animações de entrada com `animejs` respeitando `prefers-reduced-motion`).
- **`PizzaConfiguratorModal.tsx`**: calculadora visual de pizzas em 4 etapas (tamanho com multiplicador `0.7` / `0.85` / `1.0`, inteira ou meio a meio pelo maior preço, borda recheada e adicionais extras), gerando uma `cartKey` determinística para agrupar itens idênticos na sacola.
- **`CartDrawer.tsx`**: gaveta acessível da sacola e checkout, validando endereço de entrega, enviando `POST /api/orders`, exibindo o código `#VT-xxxx` confirmado, renderizando o QR Code Pix e montando a mensagem formatada para `https://wa.me/`.
- **`PixQrCard.tsx`**: gera no navegador a imagem do QR Code Pix a partir do payload EMVCo BR Code (`src/lib/pix.ts`), oferece cópia do código **Pix Copia e Cola** em um clique e alerta o lojista caso a chave Pix ainda seja o placeholder `11900000000`.
- **`MenuMedia.tsx`**: renderiza fotos de produtos usando a tag `<picture>` com `<source type="image/webp">` e fallback `.jpg`, aplicando efeito shimmer (`.media-skeleton`) até o evento `onLoad` disparar.
- **`NativeDialog.tsx`**: encapsula o elemento HTML nativo `<dialog>` (`showModal()` / `close()`) para confirmações e alertas acessíveis por teclado (`Esc`), eliminando o uso de `window.alert()` ou `window.confirm()`.
- **`StoreStatusBadge.tsx`**: exibe o indicador visual (`Aberto agora` / `Fechado agora`) recalculando o status a cada 60 segundos com base no fuso `America/Sao_Paulo` e no `manualMode` da loja.
- **`ManualOrderModal.tsx`**: modal compacto alternativo para construção e lançamento manual de pedidos internos.

---

## 3. Sistema de Estilos: OKLCH e Lei Áurea (`globals.css`)

O projeto não utiliza frameworks CSS pesados; todo o Design System está centralizado em `web/src/app/globals.css` utilizando variáveis CSS nativas:

1. **Escala Modular pela Proporção Áurea (`phi = 1.618`)**:
   - Os espaçamentos seguem a razão áurea (`--space-xs: 0.382rem`, `--space-sm: 0.618rem`, `--space-md: 1rem`, `--space-lg: 1.618rem`, `--space-xl: 2.618rem`, `--space-2xl: 4.236rem`), criando hierarquia visual equilibrada entre títulos, cards e seções.
2. **Paleta de Cores Perceptualmente Uniforme em OKLCH**:
   - Definimos fallbacks Hex clássicos no `:root` e ativamos cores precisas dentro de `@supports (color: oklch(0.5 0.1 50))`: fundo creme artesanal (`--bg`), vermelho forno (`--accent`), verde manjericão/WhatsApp (`--herb`) e dourado massa (`--gold`).
3. **Acessibilidade WCAG 2.2 AA**:
   - Todos os botões (`.btn`) respeitam altura mínima de `44px` (`WCAG 2.5.8 Target Size`).
   - Estados de foco por teclado utilizam `:focus-visible` com contorno nítido de `3px solid var(--accent)`.
   - Classes utilitárias `.sr-only` garantem rótulos claros para leitores de tela em campos de busca e botões de ícone.

---

## 4. Imagens Otimizadas em `web/public/images/`

Todas as fotografias do cardápio e o banner principal residem em `web/public/images/` em pares `.webp` (leve e rápido para redes móveis) e `.jpg` (compatibilidade universal):

- Banner principal: `hero-pizza.webp` / `hero-pizza.jpg` (`1152x864`, pré-carregado com `fetchPriority="high"`).
- Fotos dos produtos (`768x576`, proporção `4:3` fixa para evitar Cumulative Layout Shift - CLS): `pizza-calabresa`, `pizza-mussarela`, `pizza-marguerita`, `pizza-portuguesa`, `pizza-frango-catupiry`, `pizza-quatro-queijos`, `pizza-especial-trieste`, `pizza-pepperoni`, `pizza-chocolate-morango`, `pizza-romeu-julieta`, `bebida-coca-2l` e `bebida-guarana-2l`.

Ao adicionar uma nova foto estática ao projeto, gere sempre o par `.webp` e `.jpg` em proporção `4:3` (`768x576`) e registre-a em `src/lib/seed-data.ts` (e na lista `GALLERY_IMAGES` de `src/app/admin/page.tsx` se desejar disponibilizá-la no seletor visual do painel).

---

## 5. Build Standalone (`next.config.ts`)

O arquivo `web/next.config.ts` configura duas opções essenciais para implantação enxuta:

```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
```

- `output: 'standalone'` instrui o `npm run build` a rastrear apenas os arquivos realmente importados de `node_modules` e gerar um servidor Node autossuficiente em `.next/standalone/server.js`. Isso reduz drasticamente o tamanho da imagem Docker final.
- `images: { unoptimized: true }` trabalha em conjunto com nosso componente `<picture>` (`MenuMedia.tsx`) e arquivos `.webp` já pré-otimizados, dispensando bibliotecas nativas extras de processamento de imagem dentro do container Alpine.

Para validar suas alterações de frontend antes de abrir um Pull Request, execute sempre:

```bash
cd web
npm run typecheck
npm run build
```
