# Planejamento de Evolução (Roadmap)

Este documento apresenta a linha de evolução da plataforma **Pizzaria Vila Trieste**, separando claramente o que já está concluído e operando na **Fase 1** das expansões planejadas para a **Fase 2**.

Separar a plataforma em duas fases permitiu colocar a pizzaria para vender online rapidamente e sem custos mensais de gateways externos, preservando uma arquitetura limpa para acoplar integrações bancárias e periféricos de hardware conforme o volume de pedidos crescer.

## Visão Macro das Fases

```mermaid
flowchart LR
    M1["M1: Fundação Next.js 15 + MongoDB 7"] --> M2["M2: Cardápio e Montador Meio a Meio"]
    M2 --> M3["M3: Sacola, Pix BR Code e WhatsApp"]
    M3 --> M4["M4: Painel KDS, PDV Balcão e Caixa"]
    M4 --> F2["Fase 2: Pix Dinâmico, ESC/POS, Cupons e Fidelidade"]
```

---

## Fase 1 — Plataforma Operacional Completa (Entregue)

A Fase 1 contempla 100% dos marcos `M1` a `M4` ([US-001](US-001-nextjs-mongodb-setup.md) até [US-020](US-020-dynamic-store-and-neighborhood-settings.md)):

- **Canal Próprio de Vendas Web**: Cardápio responsivo com Design System OKLCH na Lei Áurea, filtros por categoria, busca instantânea, adição rápida de bebidas e montador completo de pizzas (tamanhos, Meio a Meio pelo maior valor, bordas e adicionais).
- **Checkout Direto sem Taxas de Intermediação**: Cálculo automático de entrega por bairro de Jarinu, geração local de QR Code Pix Estático no padrão EMVCo do Banco Central (`CRC16-CCITT`), código sequencial `#VT-1001+` e envio formatado para o WhatsApp da loja.
- **Transparência para o Cliente**: Identificação sem senha estilo Anota AI (`vilatrieste_customer_v1`) e consulta pública ao vivo do status do pedido em `/#acompanhar`.
- **Operação de Cozinha e Balcão**: Painel `/admin` protegido por PIN com controle rápido `Auto | Abrir | Fechar`, quadro KDS em 3 colunas com alerta sonoro, PDV dedicado `/admin/balcao`, impressão de comanda 80mm via navegador, fechamento de caixa com repasse de motoboy, exportação CSV e gestão dinâmica de cardápio e configurações.

---

## Fase 2 — Automação Financeira, Hardware e Retenção (Futura)

Com a operação diária estabilizada na Fase 1, a Fase 2 foca em eliminar conferências manuais de comprovantes Pix, acelerar a impressão física na cozinha e aumentar a recorrência de clientes em Jarinu.

### 1. Pix Dinâmico com Webhook Bancário (`COB` API Pix)

- **Situação atual (Fase 1)**: O QR Code Pix é estático com valor e `txid` preenchidos (`src/lib/pix.ts`), e o atendente confirma o comprovante no WhatsApp ou aplicativo do banco.
- **Evolução na Fase 2**:
  - Integrar com API Pix oficial de instituição de pagamento (PSP / Banco compatível com padrão BACEN `cob`) usando certificado mTLS.
  - Criar endpoint `POST /api/webhooks/pix` para receber confirmação automática de liquidação (`txid`) e mover o pedido automaticamente para confirmado/fila do forno com selo `Pix Pago` no KDS.

### 2. Impressão Térmica Direta ESC/POS via USB ou Rede Local

- **Situação atual (Fase 1)**: A impressão da comanda 80mm gera uma janela HTML monoespaçada e aciona `window.print()`, exigindo confirmação na caixa de diálogo do sistema operacional ou modo `--kiosk-printing` no navegador.
- **Evolução na Fase 2**:
  - Implementar agente local leve ou ponte WebUSB / TCP raw (`porta 9100`) com comandos binários `ESC/POS` (incluindo comando de guilhotina automática e abertura de gaveta).
  - Permitir impressão automática em duas vias distintas: **via da cozinha** (focada em tamanho, sabores, borda e observações, sem preços) e **via do motoboy** (com endereço completo, telefone, total e troco).

### 3. Motor de Cupons de Desconto e Promoções da Semana

- **Objetivo**: Aumentar o volume de pedidos em dias de menor movimento (como terças e quartas-feiras).
- **Entregas previstas**:
  - Coleção `coupons` no MongoDB com suporte a desconto percentual (`10%`), valor fixo (`R$ 10,00`) ou `Frete Grátis` para bairros selecionados.
  - Validação de pedido mínimo, data de expiração e limite de usos no `CartDrawer` e em `POST /api/orders`.

### 4. Programa de Fidelidade Vinculado ao Telefone

- **Objetivo**: Premiar clientes recorrentes aproveitando a identificação sem senha por WhatsApp já existente.
- **Entregas previstas**:
  - Contabilizar pedidos com status `concluido` associados ao `customerPhone` normalizado.
  - Exibir cartão fidelidade digital na loja (ex.: a cada 10 pizzas grandes concluídas, liberar resgate de 1 pizza tradicional ou doce selecionada).
