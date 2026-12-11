# Épicos do Produto (Epics)

Os **Épicos** organizam as funcionalidades da **Pizzaria Vila Trieste** por domínio funcional. Enquanto os [Marcos (Milestones)](Milestones.md) mostram **quando** cada parte foi entregue, os Épicos mostram **qual área do sistema** cada história constrói.

Essa divisão ajuda desenvolvedores juniores a localizar rapidamente onde determinada regra de negócio vive dentro da arquitetura do projeto.

## Visão Geral dos 5 Épicos

| Código | Épico | Marco(s) | Histórias | Story Points | Foco Arquitetural |
|--------|-------|----------|-----------|--------------|-------------------|
| `EPIC-01` | Fundação Full-Stack & Design System | M1 | `US-001` a `US-003` | 13 SP | Infraestrutura Docker, conexão MongoDB, CSS modular na Lei Áurea e regras de horário. |
| `EPIC-02` | Cardápio Interativo & Montador de Pizzas | M2 | `US-004` a `US-006` | 16 SP | Vitrine SSR + Client, filtros, busca, modal Meio a Meio e ergonomia de adição rápida. |
| `EPIC-03` | Sacola, Pagamento Pix & Checkout WhatsApp | M3 | `US-007` a `US-011` | 24 SP | Perfil local sem senha, cálculo de entrega por bairro, BR Code Pix, API de pedidos e tracking. |
| `EPIC-04` | Operação de Cozinha KDS & PDV Balcão | M4 | `US-012` a `US-017` | 30 SP | Segurança por PIN, controle de abertura, fila KDS com áudio, detalhes, impressão 80mm e PDV. |
| `EPIC-05` | Gestão Comercial, Caixa & Configurações | M4 | `US-018` a `US-020` | 12 SP | Fechamento financeiro, repasse de entregadores, exportação CSV, CRUD de cardápio e bairros. |

---

## EPIC-01: Fundação Full-Stack & Design System

**Objetivo**: Garantir uma base sólida, rápida, acessível e fácil de subir em qualquer máquina ou servidor Linux via Docker Compose, com identidade visual própria inspirada em pizzaria artesanal.

- **Componentes-chave**: `web/Dockerfile`, `web/docker-compose.yml`, `src/lib/db.ts`, `src/lib/repositories.ts`, `src/app/globals.css`, `src/lib/store-hours.ts`.
- **Histórias vinculadas**:
  - [US-001: Configuração Full-Stack Next.js 15, MongoDB 7 e Docker](US-001-nextjs-mongodb-setup.md)
  - [US-002: Design System na Lei Áurea, Paleta OKLCH e Acessibilidade](US-002-design-system-golden-ratio.md)
  - [US-003: Motor de Horário de Funcionamento e Configurações Base](US-003-store-hours-and-settings.md)

---

## EPIC-02: Cardápio Interativo & Montador de Pizzas

**Objetivo**: Permitir que o cliente explore o cardápio sem recarregamentos de página e monte pizzas personalizadas com clareza total sobre preços, fatias, sabores Meio a Meio, bordas e adicionais.

- **Componentes-chave**: `src/app/page.tsx`, `src/components/StorefrontClient.tsx`, `src/components/PizzaConfiguratorModal.tsx`, `src/app/api/menu/route.ts`.
- **Histórias vinculadas**:
  - [US-004: Catálogo Interativo com Filtros, Busca e Ordenação](US-004-interactive-menu-catalog.md)
  - [US-005: Modal Montador de Pizzas com Tamanhos, Meio a Meio e Bordas](US-005-pizza-configurator-modal.md)
  - [US-006: Adição Rápida de Bebidas e Indicadores na Sacola](US-006-quick-add-and-bag-badges.md)

---

## EPIC-03: Sacola, Pagamento Pix & Checkout WhatsApp

**Objetivo**: Reduzir o atrito na finalização do pedido (sem exigir cadastro com senha), automatizar o cálculo de entrega para bairros de Jarinu, gerar cobrança Pix padronizada pelo Banco Central e entregar o pedido numerado para a cozinha e para o WhatsApp.

- **Componentes-chave**: `src/components/CartDrawer.tsx`, `src/lib/pix.ts`, `src/components/PixQrCard.tsx`, `src/app/api/orders/route.ts`, `src/app/api/orders/track/[code]/route.ts`.
- **Histórias vinculadas**:
  - [US-007: Identificação Rápida do Cliente sem Senha](US-007-passwordless-customer-login.md)
  - [US-008: Sacola Persistente, Modalidades e Taxas de Entrega por Bairro](US-008-persistent-cart-and-delivery-fees.md)
  - [US-009: Geração de QR Code Pix Estático (BR Code BACEN) e Copia e Cola](US-009-brcode-pix-qrcode.md)
  - [US-010: Registro de Pedido `#VT` e Finalização Estruturada no WhatsApp](US-010-whatsapp-checkout-and-order-creation.md)
  - [US-011: Rastreamento de Pedido ao Vivo pelo Código `#VT`](US-011-live-order-tracking.md)

---

## EPIC-04: Operação de Cozinha KDS & PDV Balcão

**Objetivo**: Centralizar todos os canais de venda da pizzaria (site, balcão presencial e telefone) em uma única fila visual de preparo (KDS — *Kitchen Display System*), com alertas sonoros e impressão de comandas térmicas.

- **Componentes-chave**: `src/app/admin/page.tsx`, `src/app/admin/balcao/page.tsx`, `src/app/admin/pedidos/[id]/page.tsx`, `src/app/api/orders/[id]/route.ts`.
- **Histórias vinculadas**:
  - [US-012: Autenticação Administrativa por PIN e Sessão Persistente](US-012-admin-pin-authentication.md)
  - [US-013: Controle Manual Rápido de Abertura e Fechamento da Loja](US-013-store-open-close-control.md)
  - [US-014: Quadro KDS da Cozinha em 3 Colunas, KPIs e Alerta Sonoro](US-014-kds-kitchen-board-and-sound-alert.md)
  - [US-015: Histórico Filtrável e Página Dedicada de Detalhes do Pedido](US-015-order-history-and-details-page.md)
  - [US-016: Impressão de Comanda Térmica 80mm para Cozinha e Entrega](US-016-thermal-receipt-printing.md)
  - [US-017: PDV Dedicado para Pedidos de Balcão e Telefone](US-017-pdv-counter-and-phone-orders.md)

---

## EPIC-05: Gestão Comercial, Caixa & Configurações

**Objetivo**: Dar autonomia total ao proprietário da pizzaria para fechar o caixa do turno, calcular o repasse de taxas de entrega dos motoboys, atualizar preços ou pausar itens esgotados e ajustar bairros atendidos sem precisar alterar código-fonte.

- **Componentes-chave**: `src/app/admin/page.tsx`, `src/components/NativeDialog.tsx`, `src/app/api/menu/[id]/route.ts`, `src/app/api/settings/route.ts`, `web/.env.example`.
- **Histórias vinculadas**:
  - [US-018: Fechamento de Caixa, Repasse de Motoboy e Exportação CSV](US-018-cashier-closing-and-csv-export.md)
  - [US-019: Gestão Completa de Produtos, Preços Rápidos e Disponibilidade](US-019-menu-products-crud.md)
  - [US-020: Configurações Dinâmicas da Loja, Chave Pix e Taxas por Bairro](US-020-dynamic-store-and-neighborhood-settings.md)
