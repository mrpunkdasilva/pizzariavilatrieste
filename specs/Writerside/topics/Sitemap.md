# Mapa do Site (Sitemap)

Este documento mapeia todas as páginas públicas, telas administrativas e endpoints REST implementados na aplicação **Pizzaria Vila Trieste** (`web/src/app/`). Use este mapa como referência rápida para localizar onde cada funcionalidade vive no código-fonte.

---

## Visão Geral da Navegação e Rotas

```mermaid
flowchart TD
    subgraph Public["Vitrine Pública (Sem PIN)"]
        Home["/ (HomePage & StorefrontClient)"]
        SecMenu["/#cardapio (Catálogo e Filtros)"]
        SecTrack["/#acompanhar (Rastreio por Código)"]
        SecLoc["/#localizacao (Endereço e Horários)"]
        ModalPizza["Modal: PizzaConfiguratorModal"]
        DrawerCart["Drawer: CartDrawer (Checkout Pix + WhatsApp)"]
    end

    subgraph Admin["Área Operacional (Protegida por PIN)"]
        AdminRoot["/admin (KDS, Histórico, Caixa, Cardápio e Configurações)"]
        AdminPdv["/admin/balcao (PDV Balcão e Telefone)"]
        AdminOrder["/admin/pedidos/[id] (Ficha Individual e Comanda)"]
    end

    subgraph Api["Route Handlers REST (/api/*)"]
        ApiMenu["GET, POST /api/menu"]
        ApiMenuId["PATCH, DELETE /api/menu/[id]"]
        ApiOrders["GET, POST /api/orders"]
        ApiOrderId["GET, PATCH /api/orders/[id]"]
        ApiTrack["GET /api/orders/track/[code]"]
        ApiSettings["GET, PATCH /api/settings"]
    end

    Home --> SecMenu
    Home --> SecTrack
    Home --> SecLoc
    SecMenu --> ModalPizza
    ModalPizza --> DrawerCart
    DrawerCart --> ApiOrders
    SecTrack --> ApiTrack
    Home --> ApiMenu
    Home --> ApiSettings

    AdminRoot --> AdminPdv
    AdminRoot --> AdminOrder
    AdminRoot --> ApiOrders
    AdminRoot --> ApiOrderId
    AdminRoot --> ApiMenu
    AdminRoot --> ApiMenuId
    AdminRoot --> ApiSettings
    AdminPdv --> ApiOrders
    AdminOrder --> ApiOrderId
```

---

## 1. Páginas e Seções Públicas

Acessíveis por qualquer cliente sem autenticação administrativa. O perfil básico do cliente (nome, telefone e endereço) é salvo opcionalmente no navegador em `localStorage` (`vilatrieste_customer_v1`) e a sacola em `vilatrieste_cart_v1`.

| Rota / Âncora | Arquivo no Repositório | Descrição Funcional |
|---------------|------------------------|---------------------|
| `/` | `web/src/app/page.tsx` + `web/src/components/StorefrontClient.tsx` | Página principal renderizada no servidor (`force-dynamic`) com dados iniciais do cardápio e configurações da loja, hidratando a experiência interativa do cliente. |
| `/#cardapio` | `web/src/components/StorefrontClient.tsx` | Catálogo interativo com busca textual, abas por categoria (`tradicionais`, `especiais`, `doces`, `bebidas`), ordenação por preço/nome, filtro de disponíveis e adição rápida de bebidas. |
| `/#acompanhar` | `web/src/components/StorefrontClient.tsx` | Consulta ao vivo do andamento do pedido a partir do código público (ex.: `#VT-1001`). |
| `/#localizacao` | `web/src/components/StorefrontClient.tsx` | Informações de endereço em Jarinu (`Av. Atibaia, 3380 - Vila Nova Trieste`), horário de atendimento, bairros atendidos com taxas e link direto para o Google Maps. |
| *(Modal de Pizza)* | `web/src/components/PizzaConfiguratorModal.tsx` | Janela modal de montagem da pizza: escolha de tamanho (`broto`, `media`, `grande`), opção inteira ou meio a meio, borda recheada, adicionais extras e observação por item. |
| *(Drawer da Sacola)* | `web/src/components/CartDrawer.tsx` | Gaveta lateral da sacola com revisão de itens, cálculo de taxa de entrega por bairro, escolha de pagamento (`Pix`, `Cartão na entrega`, `Dinheiro`), geração do QR Code Pix (`PixQrCard`) e disparo do resumo para o WhatsApp. |

---

## 2. Páginas Administrativas e Operacionais

Todas as telas abaixo solicitam o **PIN Administrativo** na interface (armazenado localmente em `vilatrieste_admin_pin`) para consultar pedidos protegidos e enviar alterações às APIs administrativas.

| Rota | Visão / Aba Interna | Arquivo no Repositório | Perfil Principal | Descrição Funcional |
|------|---------------------|------------------------|------------------|---------------------|
| `/admin` | `Fila da Cozinha` (`kds`) | `web/src/app/admin/page.tsx` | Pizzaiolo / Atendente | Quadro KDS em 3 colunas (`Novos pedidos`, `No forno / Preparo`, `Em rota / Balcão`), polling automático a cada 15s, alerta sonoro Web Audio, impressão térmica e controle rápido `Auto / Abrir / Fechar`. |
| `/admin` | `Todos os Pedidos` (`history`) | `web/src/app/admin/page.tsx` | Atendente / Lojista | Tabela histórica com filtro por status, busca por código/cliente/bairro, troca direta de status, impressão de comanda e exportação em CSV. |
| `/admin` | `Caixa & Motoboy` (`cashier`) | `web/src/app/admin/page.tsx` | Lojista | Fechamento financeiro do turno separando vendas em Pix, Cartão, Dinheiro, repasse de taxas de motoboy, total líquido de produtos e download de relatório CSV. |
| `/admin` | `Cardápio & Produtos` (`menu`) | `web/src/app/admin/page.tsx` | Lojista | CRUD completo de itens do cardápio, edição rápida de preço na linha e botão instantâneo de pausar/reativar produto (`Disponível` / `Esgotado`). |
| `/admin` | `Configurações` (`settings`) | `web/src/app/admin/page.tsx` | Lojista | Edição de modo de abertura, nome/sigla da marca, endereço, horário, aviso de loja fechada, WhatsApp, chave Pix real, nome do recebedor Pix e tabela dinâmica de bairros e taxas de entrega. |
| `/admin/balcao` | Página dedicada | `web/src/app/admin/balcao/page.tsx` | Atendente | Frente de caixa ergonômica (PDV) em duas colunas para atendimento rápido de balcão e telefone, com lançamento direto na cozinha, QR Code Pix na tela e impressão de comanda térmica. |
| `/admin/pedidos/[id]` | Página dinâmica | `web/src/app/admin/pedidos/[id]/page.tsx` | Atendente / Lojista | Visualização detalhada de um pedido pelo UUID interno (`id`), permitindo alterar status, conferir itens/observações, exibir o QR Code Pix do pedido e imprimir a comanda. |

---

## 3. Endpoints REST da API

Todos os endpoints são implementados como **Next.js App Router Route Handlers** dentro de `web/src/app/api/`. As rotas marcadas como protegidas exigem o cabeçalho HTTP `x-admin-pin` correspondente à variável `ADMIN_PIN`.

| Endpoint | Método | Proteção (`x-admin-pin`) | Arquivo Route Handler | Finalidade |
|----------|--------|--------------------------|-----------------------|------------|
| `/api/menu` | `GET` | Pública | `web/src/app/api/menu/route.ts` | Lista todos os produtos do cardápio (realizando seed automático dos 12 itens iniciais caso a coleção `menu_items` esteja vazia). |
| `/api/menu` | `POST` | Obrigatória (`401`) | `web/src/app/api/menu/route.ts` | Cria um novo produto no cardápio validando `name`, `category` e `price > 0`. Retorna `201 Created`. |
| `/api/menu/[id]` | `PATCH` | Obrigatória (`401`) | `web/src/app/api/menu/[id]/route.ts` | Atualiza parcialmente um produto existente (preço, disponibilidade, nome, descrição, categoria, selo ou imagem). |
| `/api/menu/[id]` | `DELETE` | Obrigatória (`401`) | `web/src/app/api/menu/[id]/route.ts` | Remove permanentemente um item do cardápio pelo seu `id`. |
| `/api/orders` | `GET` | Obrigatória (`401`) | `web/src/app/api/orders/route.ts` | Lista até 100 pedidos recentes ordenados por `createdAt` decrescente, aceitando filtro opcional `?status=novo`. |
| `/api/orders` | `POST` | Pública (valida loja aberta) | `web/src/app/api/orders/route.ts` | Registra um novo pedido da loja online ou do PDV, gera código sequencial `#VT-1001`, calcula taxa de entrega/total no servidor e retorna `409` se a loja estiver fechada. |
| `/api/orders/[id]` | `GET` | Obrigatória (`401`) | `web/src/app/api/orders/[id]/route.ts` | Retorna todos os dados de um pedido específico pelo UUID `id` (incluindo telefone e endereço completo do cliente). |
| `/api/orders/[id]` | `PATCH` | Obrigatória (`401`) | `web/src/app/api/orders/[id]/route.ts` | Atualiza o `status` do pedido (`novo`, `em_preparo`, `saiu_entrega`, `concluido`, `cancelado`). |
| `/api/orders/track/[code]` | `GET` | Pública (dados resumidos) | `web/src/app/api/orders/track/[code]/route.ts` | Consulta pública de rastreamento pelo código amigável (`#VT-1001` ou `VT-1001`). Retorna apenas resumo seguro sem expor telefone nem rua do cliente. |
| `/api/settings` | `GET` | Pública | `web/src/app/api/settings/route.ts` | Retorna as configurações operacionais vigentes da loja e a lista de bairros com taxas de entrega. |
| `/api/settings` | `PATCH` | Obrigatória (`401`) | `web/src/app/api/settings/route.ts` | Atualiza configurações operacionais da loja (`manualMode`, `pixKey`, `whatsappDigits`, `neighborhoods`, etc.). |
