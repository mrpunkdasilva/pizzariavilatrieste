# Histórias de Usuário (User Stories)

As **Histórias de Usuário** descrevem cada funcionalidade da **Pizzaria Vila Trieste** sob a perspectiva de quem realmente utiliza o sistema: o **cliente faminto**, o **pizzaiolo/operador de cozinha**, o **atendente de balcão** e o **gestor da pizzaria**.

## Padrão Adotado nas Histórias

Todas as 20 histórias seguem a estrutura clássica ágil para manter clareza sobre quem recebe valor e por quê:

```text
Como [papel do usuário],
Quero [ação ou funcionalidade desejada],
Para que [benefício concreto alcançado].
```

### Definição de Preparado — Definition of Ready (DoR)

Antes de iniciar a implementação de qualquer história, garantimos que:

1. O papel do usuário, o objetivo e o valor de negócio estão claramente descritos.
2. Os critérios de aceitação são objetivos e testáveis (sem termos vagos como "deve ser bonito").
3. Os contratos de dados (`src/lib/types.ts`) e rotas de API envolvidas foram identificados.
4. As regras de cálculo (como Meio a Meio pelo maior valor ou taxas por bairro) estão especificadas sem ambiguidade.

### Definição de Pronto — Definition of Done (DoD)

Uma história só é marcada como `Concluído` quando:

1. Todo o código TypeScript compila sem erros (`npm run typecheck` e `npm run build`).
2. A persistência funciona no MongoDB 7 e mantém compatibilidade com o fallback em memória para desenvolvimento rápido.
3. Os componentes seguem o Design System em `src/app/globals.css` e respeitam acessibilidade WCAG 2.2 AA (labels associados, navegação por teclado, `:focus-visible` e atributos ARIA).
4. Todos os critérios de aceitação da história foram verificados no navegador e documentados com referência aos arquivos reais implementados.

---

## Catálogo Completo (`US-001` a `US-020`)

### M1 — Fundação e Infraestrutura

| ID | Título | Épico | Prioridade | Pontos | Status |
|----|--------|-------|------------|--------|--------|
| [US-001](US-001-nextjs-mongodb-setup.md) | Configuração Full-Stack Next.js 15, MongoDB 7 e Docker | `EPIC-01` | `priority:p1` | 5 | Concluído |
| [US-002](US-002-design-system-golden-ratio.md) | Design System na Lei Áurea, Paleta OKLCH e Acessibilidade | `EPIC-01` | `priority:p1` | 5 | Concluído |
| [US-003](US-003-store-hours-and-settings.md) | Motor de Horário de Funcionamento e Configurações Base | `EPIC-01` | `priority:p1` | 3 | Concluído |

### M2 — Cardápio e Personalização

| ID | Título | Épico | Prioridade | Pontos | Status |
|----|--------|-------|------------|--------|--------|
| [US-004](US-004-interactive-menu-catalog.md) | Catálogo Interativo com Filtros, Busca e Ordenação | `EPIC-02` | `priority:p1` | 5 | Concluído |
| [US-005](US-005-pizza-configurator-modal.md) | Modal Montador de Pizzas com Tamanhos, Meio a Meio e Bordas | `EPIC-02` | `priority:p1` | 8 | Concluído |
| [US-006](US-006-quick-add-and-bag-badges.md) | Adição Rápida de Bebidas e Indicadores na Sacola | `EPIC-02` | `priority:p2` | 3 | Concluído |

### M3 — Sacola, Pix e Checkout WhatsApp

| ID | Título | Épico | Prioridade | Pontos | Status |
|----|--------|-------|------------|--------|--------|
| [US-007](US-007-passwordless-customer-login.md) | Identificação Rápida do Cliente sem Senha | `EPIC-03` | `priority:p2` | 3 | Concluído |
| [US-008](US-008-persistent-cart-and-delivery-fees.md) | Sacola Persistente, Modalidades e Taxas de Entrega por Bairro | `EPIC-03` | `priority:p1` | 5 | Concluído |
| [US-009](US-009-brcode-pix-qrcode.md) | Geração de QR Code Pix Estático (BR Code BACEN) e Copia e Cola | `EPIC-03` | `priority:p1` | 5 | Concluído |
| [US-010](US-010-whatsapp-checkout-and-order-creation.md) | Registro de Pedido `#VT` e Finalização Estruturada no WhatsApp | `EPIC-03` | `priority:p1` | 8 | Concluído |
| [US-011](US-011-live-order-tracking.md) | Rastreamento de Pedido ao Vivo pelo Código `#VT` | `EPIC-03` | `priority:p2` | 3 | Concluído |

### M4 — Painel KDS, PDV Balcão e Gestão

| ID | Título | Épico | Prioridade | Pontos | Status |
|----|--------|-------|------------|--------|--------|
| [US-012](US-012-admin-pin-authentication.md) | Autenticação Administrativa por PIN e Sessão Persistente | `EPIC-04` | `priority:p1` | 3 | Concluído |
| [US-013](US-013-store-open-close-control.md) | Controle Manual Rápido de Abertura e Fechamento da Loja | `EPIC-04` | `priority:p1` | 3 | Concluído |
| [US-014](US-014-kds-kitchen-board-and-sound-alert.md) | Quadro KDS da Cozinha em 3 Colunas, KPIs e Alerta Sonoro | `EPIC-04` | `priority:p1` | 8 | Concluído |
| [US-015](US-015-order-history-and-details-page.md) | Histórico Filtrável e Página Dedicada de Detalhes do Pedido | `EPIC-04` | `priority:p2` | 5 | Concluído |
| [US-016](US-016-thermal-receipt-printing.md) | Impressão de Comanda Térmica 80mm para Cozinha e Entrega | `EPIC-04` | `priority:p1` | 3 | Concluído |
| [US-017](US-017-pdv-counter-and-phone-orders.md) | PDV Dedicado para Pedidos de Balcão e Telefone | `EPIC-04` | `priority:p1` | 8 | Concluído |
| [US-018](US-018-cashier-closing-and-csv-export.md) | Fechamento de Caixa, Repasse de Motoboy e Exportação CSV | `EPIC-05` | `priority:p2` | 5 | Concluído |
| [US-019](US-019-menu-products-crud.md) | Gestão Completa de Produtos, Preços Rápidos e Disponibilidade | `EPIC-05` | `priority:p1` | 5 | Concluído |
| [US-020](US-020-dynamic-store-and-neighborhood-settings.md) | Configurações Dinâmicas da Loja, Chave Pix e Taxas por Bairro | `EPIC-05` | `priority:p2` | 2 | Concluído |
