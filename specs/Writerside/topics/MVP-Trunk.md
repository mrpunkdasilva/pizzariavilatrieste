# Escopo Consolidado (MVP Trunk)

Este documento descreve o escopo funcional completo entregue na linha principal (`main`) da plataforma **Pizzaria Vila Trieste**, desenvolvida para operação real de pedidos online, atendimento de balcão e gestão de cozinha na Vila Nova Trieste, em Jarinu - SP.

Para facilitar o entendimento por desenvolvedores juniores, pense no **MVP Trunk** como o conjunto de funcionalidades que já estão integradas, testadas e prontas para rodar em produção em um único aplicativo full-stack Next.js 15 conectado ao MongoDB 7.

## Visão Geral do Produto Entregue

A plataforma elimina a dependência de marketplaces com altas taxas de comissão ao oferecer um canal próprio de vendas integrado ao WhatsApp da pizzaria, combinado com um painel operacional completo para a cozinha e o caixa.

| Módulo | Rota / Camada | Objetivo Principal |
|--------|---------------|--------------------|
| **Vitrine e Cardápio Online** | `/` (`StorefrontClient`) | Exibir produtos por categoria, busca textual, ordenação, status da loja ao vivo e atalhos de compra. |
| **Montador de Pizzas** | Modal em `/` e `/admin/balcao` (`PizzaConfiguratorModal`) | Permitir escolha de tamanho (`Broto`, `Média`, `Grande`), pizza inteira ou `Meio a Meio` (pelo maior valor), bordas recheadas, adicionais e observações. |
| **Identificação Rápida e Sacola** | `/` (`CartDrawer` + `<dialog>` nativo) | Identificar o cliente sem senha, persistir itens no `localStorage`, calcular frete por bairro de Jarinu e validar troco. |
| **Pagamento Pix BR Code** | `src/lib/pix.ts` + `PixQrCard` | Gerar payload EMVCo compatível com o Banco Central (CRC16-CCITT), imagem QR Code e botão Pix Copia e Cola com valor exato. |
| **Checkout WhatsApp e Código `#VT`** | `POST /api/orders` + `CartDrawer` | Gravar o pedido no MongoDB com numeração sequencial atômica (`#VT-1001`, `#VT-1002`...) e abrir o resumo formatado no `wa.me`. |
| **Rastreamento ao Vivo** | `/#acompanhar` + `GET /api/orders/track/[code]` | Permitir que o cliente consulte em tempo real a etapa do seu pedido usando o código `#VT-...`. |
| **Painel KDS da Cozinha** | `/admin` (aba `Fila da Cozinha`) | Organizar pedidos ativos em 3 colunas (`novo`, `em_preparo`, `saiu_entrega`), exibir 4 KPIs operacionais e tocar alerta sonoro via Web Audio API. |
| **PDV Balcão e Telefone** | `/admin/balcao` | Lançar rapidamente pedidos presenciais ou recebidos por ligação, com catálogo clicável em 2 colunas, QR Code Pix e impressão imediata. |
| **Comanda Térmica 80mm** | `/admin`, `/admin/balcao`, `/admin/pedidos/[id]` | Gerar layout monoespaçado de 300px otimizado para bobina térmica de 80mm para cozinha e motoboy. |
| **Fechamento de Caixa e Gestão** | `/admin` (abas `Caixa`, `Cardápio` e `Configurações`) | Consolidar faturamento por forma de pagamento, repasse de taxas ao motoboy, exportação CSV, CRUD de produtos e edição dinâmica de bairros e dados da loja. |

## Detalhamento das Entregas no Trunk

### 1. Loja Online e Experiência de Compra

- **Renderização Híbrida no Next.js App Router**: A página inicial (`src/app/page.tsx`) carrega os itens do cardápio e as configurações da loja diretamente no servidor (`getMenuItems()` e `getStoreSettings()`) e hidrata o componente interativo `StorefrontClient`.
- **Catálogo Filtrável**: Filtros instantâneos por categoria (`Tradicionais`, `Especiais`, `Doces`, `Bebidas`), botão `Apenas disponíveis`, busca por nome ou ingrediente e ordenação (`Destaques`, `Menor preço`, `Maior preço` e `Ordem alfabética`).
- **Adição Rápida e Badges**: Bebidas são adicionadas com um único clique (`handleQuickAddDrink`), e cada card do cardápio exibe a quantidade atual já presente na sacola (`X na sacola`).

### 2. Montador Meio a Meio e Regras de Precificação

- **Cálculo Fiel à Regra de Pizzaria**: No componente `PizzaConfiguratorModal`, quando o cliente ativa a opção `Meio a Meio`, o preço base passa a ser o maior valor entre os dois sabores (`Math.max(item.price, secondPizza.price)`), multiplicado pelo fator do tamanho escolhido (`0.7` para Broto, `0.85` para Média e `1.0` para Grande), somado à borda recheada e aos adicionais extras.
- **Agrupamento Inteligente na Sacola**: Cada combinação gera uma chave determinística `cartKey` contendo sabor, tamanho, segundo sabor, borda, adicionais ordenados e observações, evitando duplicar linhas idênticas na sacola.

### 3. Pix Estático BACEN, Checkout WhatsApp e Rastreamento `#VT`

- **BR Code sem Intermediários**: A biblioteca `src/lib/pix.ts` normaliza chaves Pix (celular com `+55`, CPF validado por dígitos verificadores, CNPJ, e-mail ou chave aleatória UUID), monta os campos EMVCo com valor exato e `txid` do pedido, e calcula o checksum `CRC16-CCITT` (`0x1021`).
- **Numeração Sequencial `#VT`**: Ao confirmar o pedido em `POST /api/orders`, o repositório incrementa atomicamente o documento `_id: 'orders'` na coleção `counters` do MongoDB, gerando códigos legíveis a partir de `#VT-1001`.
- **Acompanhamento Público Seguro**: O endpoint `GET /api/orders/track/[code]` retorna apenas os metadados públicos necessários para o cliente acompanhar o preparo (`code`, `status`, `fulfillment`, `neighborhoodName`, `total` e `itemsCount`), preservando dados sensíveis como endereço completo e telefone.

### 4. Operação Interna: KDS, PDV Balcão, Caixa e Gestão Dinâmica

- **Autenticação Leve por PIN**: Todas as rotas administrativas exigem o cabeçalho HTTP `x-admin-pin`, validado no servidor contra a variável de ambiente `ADMIN_PIN` por meio da função `isAdminAuthorized`.
- **Controle Manual de Funcionamento**: Na barra lateral do `/admin`, o operador alterna entre `Auto`, `Abrir` e `Fechar`. Quando a loja está fechada, a API bloqueia novos pedidos com status `HTTP 409 Conflict`.
- **PDV Dedicado (`/admin/balcao`)**: Interface dividida em catálogo ergonômico à esquerda e comanda ao vivo à direita, permitindo atendimento rápido no balcão ou telefone sem passar pelo fluxo do WhatsApp.
- **Caixa, Motoboy e Configurações**: Totalização automática por Pix, Cartão e Dinheiro, cálculo separado da soma das taxas de entrega para acerto com entregadores, exportação de planilha `.csv` separada por ponto e vírgula e gestão completa de produtos e bairros direto pela interface web.

## Resiliência Técnica e Infraestrutura

- **Persistência com Fallback Automático**: O módulo `src/lib/repositories.ts` utiliza o MongoDB 7 como banco principal (`store_settings`, `menu_items`, `orders`, `counters`) e mantém estruturas em memória com seed automático (`src/lib/seed-data.ts`) caso `MONGODB_URI` não esteja disponível em ambiente local de desenvolvimento.
- **Containerização Pronta para Produção**: O projeto inclui `Dockerfile` multi-stage em `node:24-alpine` com saída `standalone` do Next.js e `docker-compose.yml` orquestrando `vilatrieste-mongodb` (com healthcheck `mongosh`) e `vilatrieste-web-next`.

## Próximos Tópicos Relacionados

- [Marcos do Projeto (Milestones)](Milestones.md)
- [Épicos do Produto (Epics)](Epics.md)
- [Índice de Histórias de Usuário](User-Stories.md)
- [Planejamento de Evolução (Roadmap)](Roadmap.md)
