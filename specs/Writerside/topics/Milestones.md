# Marcos do Projeto (Milestones)

Os marcos (**Milestones**) dividem a construção da plataforma **Pizzaria Vila Trieste** em quatro entregas incrementais e verificáveis. Cada marco agrupa histórias de usuário que, juntas, desbloqueiam uma capacidade completa de negócio.

Para um desenvolvedor júnior, acompanhar o projeto por marcos ajuda a entender a ordem natural das dependências de software: primeiro preparamos a infraestrutura e o banco de dados, depois construímos o catálogo de produtos, em seguida fechamos o fluxo financeiro e de pedidos do cliente e, por último, entregamos as ferramentas operacionais da cozinha e do caixa.

## Resumo Executivo dos Marcos

| Código | Nome do Marco | Histórias | Story Points | Status | Resultado de Negócio |
|--------|---------------|-----------|--------------|--------|----------------------|
| **M1** | Fundação e Infraestrutura | `US-001` a `US-003` | 13 SP | Concluído | Aplicação Next.js 15 + MongoDB 7 em Docker, Design System OKLCH na Lei Áurea e motor de horário de funcionamento. |
| **M2** | Cardápio e Personalização | `US-004` a `US-006` | 16 SP | Concluído | Vitrine interativa com filtros, modal montador de pizzas Meio a Meio e adição rápida de bebidas com badges. |
| **M3** | Sacola, Pix e Checkout WhatsApp | `US-007` a `US-011` | 24 SP | Concluído | Identificação sem senha, sacola persistente com frete por bairro, QR Code Pix BACEN, criação de pedidos `#VT` e rastreamento ao vivo. |
| **M4** | Painel KDS, PDV Balcão e Gestão | `US-012` a `US-020` | 42 SP | Concluído | Painel protegido por PIN, controle Abrir/Fechar, KDS com alerta sonoro, histórico e detalhes, impressão térmica 80mm, PDV `/admin/balcao`, caixa CSV e CRUD completo. |

---

## M1 — Fundação e Infraestrutura

O primeiro marco estabelece a base arquitetural, visual e operacional sobre a qual todas as telas do cliente e do lojista funcionam.

| ID | História de Usuário | Épico | Pontos | Principais Entregáveis Técnicos |
|----|---------------------|-------|--------|---------------------------------|
| [US-001](US-001-nextjs-mongodb-setup.md) | Configuração Full-Stack Next.js 15, MongoDB 7 e Docker | `EPIC-01` | 5 | `package.json`, `Dockerfile`, `docker-compose.yml`, `src/lib/db.ts`, `src/lib/repositories.ts`, `src/lib/seed-data.ts` |
| [US-002](US-002-design-system-golden-ratio.md) | Design System na Lei Áurea, Paleta OKLCH e Acessibilidade | `EPIC-01` | 5 | `src/app/globals.css`, `src/app/layout.tsx`, `src/components/MenuMedia.tsx` |
| [US-003](US-003-store-hours-and-settings.md) | Motor de Horário de Funcionamento e Configurações Base | `EPIC-01` | 3 | `src/lib/store-hours.ts`, `src/components/StoreStatusBadge.tsx`, `src/app/api/settings/route.ts` |

**Critério de fechamento do M1**: Containers `vilatrieste-mongodb` e `vilatrieste-web-next` subindo com healthcheck verde, seed inicial populado automaticamente e status de funcionamento calculado no fuso `America/Sao_Paulo`.

---

## M2 — Cardápio e Personalização

O segundo marco transforma o catálogo inicial em uma experiência rápida de autoatendimento para escolha de pizzas tradicionais, especiais, doces e bebidas.

| ID | História de Usuário | Épico | Pontos | Principais Entregáveis Técnicos |
|----|---------------------|-------|--------|---------------------------------|
| [US-004](US-004-interactive-menu-catalog.md) | Catálogo Interativo com Filtros, Busca e Ordenação | `EPIC-02` | 5 | `src/app/page.tsx`, `src/components/StorefrontClient.tsx`, `src/app/api/menu/route.ts` |
| [US-005](US-005-pizza-configurator-modal.md) | Modal Montador de Pizzas com Tamanhos, Meio a Meio e Bordas | `EPIC-02` | 8 | `src/components/PizzaConfiguratorModal.tsx`, `src/lib/seed-data.ts` |
| [US-006](US-006-quick-add-and-bag-badges.md) | Adição Rápida de Bebidas e Indicadores na Sacola | `EPIC-02` | 3 | `src/components/StorefrontClient.tsx` |

**Critério de fechamento do M2**: Cliente consegue filtrar sabores disponíveis, montar pizzas inteiras ou Meio a Meio com cálculo exato pelo maior valor e adicionar bebidas em 1 clique com feedback visual imediato nos cards.

---

## M3 — Sacola, Pix e Checkout WhatsApp

O terceiro marco conecta a escolha do cliente ao registro persistente do pedido no banco de dados, pagamento via Pix e envio estruturado para o atendimento no WhatsApp.

| ID | História de Usuário | Épico | Pontos | Principais Entregáveis Técnicos |
|----|---------------------|-------|--------|---------------------------------|
| [US-007](US-007-passwordless-customer-login.md) | Identificação Rápida do Cliente sem Senha | `EPIC-03` | 3 | `src/components/StorefrontClient.tsx`, `src/components/CartDrawer.tsx` |
| [US-008](US-008-persistent-cart-and-delivery-fees.md) | Sacola Persistente, Modalidades e Taxas de Entrega por Bairro | `EPIC-03` | 5 | `src/components/CartDrawer.tsx`, `src/components/StorefrontClient.tsx` |
| [US-009](US-009-brcode-pix-qrcode.md) | Geração de QR Code Pix Estático (BR Code BACEN) e Copia e Cola | `EPIC-03` | 5 | `src/lib/pix.ts`, `src/components/PixQrCard.tsx` |
| [US-010](US-010-whatsapp-checkout-and-order-creation.md) | Registro de Pedido `#VT` e Finalização Estruturada no WhatsApp | `EPIC-03` | 8 | `src/app/api/orders/route.ts`, `src/lib/repositories.ts`, `src/components/CartDrawer.tsx` |
| [US-011](US-011-live-order-tracking.md) | Rastreamento de Pedido ao Vivo pelo Código `#VT` | `EPIC-03` | 3 | `src/app/api/orders/track/[code]/route.ts`, `src/components/StorefrontClient.tsx` |

**Critério de fechamento do M3**: Pedido gravado na coleção `orders` com código sequencial `#VT-1001+`, QR Code Pix validado pelo padrão EMVCo, link `wa.me` gerado com resumo completo e consulta pública funcionando em `/#acompanhar`.

---

## M4 — Painel KDS, PDV Balcão e Gestão

O quarto marco entrega a retaguarda operacional completa da pizzaria para a equipe de cozinha, atendentes de balcão/telefone, entregadores e administração financeira.

| ID | História de Usuário | Épico | Pontos | Principais Entregáveis Técnicos |
|----|---------------------|-------|--------|---------------------------------|
| [US-012](US-012-admin-pin-authentication.md) | Autenticação Administrativa por PIN e Sessão Persistente | `EPIC-04` | 3 | `src/app/admin/page.tsx`, `src/lib/repositories.ts` |
| [US-013](US-013-store-open-close-control.md) | Controle Manual Rápido de Abertura e Fechamento da Loja | `EPIC-04` | 3 | `src/app/admin/page.tsx`, `src/app/api/orders/route.ts`, `src/app/api/settings/route.ts` |
| [US-014](US-014-kds-kitchen-board-and-sound-alert.md) | Quadro KDS da Cozinha em 3 Colunas, KPIs e Alerta Sonoro | `EPIC-04` | 8 | `src/app/admin/page.tsx` |
| [US-015](US-015-order-history-and-details-page.md) | Histórico Filtrável e Página Dedicada de Detalhes do Pedido | `EPIC-04` | 5 | `src/app/admin/page.tsx`, `src/app/admin/pedidos/[id]/page.tsx`, `src/app/api/orders/[id]/route.ts` |
| [US-016](US-016-thermal-receipt-printing.md) | Impressão de Comanda Térmica 80mm para Cozinha e Entrega | `EPIC-04` | 3 | `src/app/admin/page.tsx`, `src/app/admin/balcao/page.tsx`, `src/app/admin/pedidos/[id]/page.tsx` |
| [US-017](US-017-pdv-counter-and-phone-orders.md) | PDV Dedicado para Pedidos de Balcão e Telefone | `EPIC-04` | 8 | `src/app/admin/balcao/page.tsx` |
| [US-018](US-018-cashier-closing-and-csv-export.md) | Fechamento de Caixa, Repasse de Motoboy e Exportação CSV | `EPIC-05` | 5 | `src/app/admin/page.tsx` |
| [US-019](US-019-menu-products-crud.md) | Gestão Completa de Produtos, Preços Rápidos e Disponibilidade | `EPIC-05` | 5 | `src/app/admin/page.tsx`, `src/components/NativeDialog.tsx`, `src/app/api/menu/[id]/route.ts` |
| [US-020](US-020-dynamic-store-and-neighborhood-settings.md) | Configurações Dinâmicas da Loja, Chave Pix e Taxas por Bairro | `EPIC-05` | 2 | `src/app/admin/page.tsx`, `src/app/api/settings/route.ts`, `web/.env.example` |

**Critério de fechamento do M4**: Operação ponta a ponta validada — desde o lançamento de pedidos online ou via `/admin/balcao`, passando pelo preparo no KDS e impressão térmica, até o fechamento diário do caixa e atualização dinâmica do cardápio e taxas de entrega.
