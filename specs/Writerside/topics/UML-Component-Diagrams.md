# Diagramas de Componentes (UML)

O **Diagrama de Componentes** organiza o código-fonte de `web/src` em blocos de responsabilidade bem definidos. Para quem está aprendendo **Next.js 15 App Router**, este diagrama esclarece uma dúvida fundamental: quais módulos rodam no navegador do usuário (*Client Components*), quais rodam exclusivamente no servidor Node.js (*Server Components* e *Route Handlers*) e quais módulos utilitários podem ser compartilhados pelos dois lados.

## Arquitetura de Componentes (`web/src`)

```mermaid
flowchart TD
    subgraph UI_Public["Camada de UI Publica (Client & Server Components)"]
        HomePage["HomePage (src/app/page.tsx - Server Component)"]
        StorefrontClient["StorefrontClient (src/components/StorefrontClient.tsx)"]
        PizzaConfiguratorModal["PizzaConfiguratorModal (src/components/PizzaConfiguratorModal.tsx)"]
        CartDrawer["CartDrawer (src/components/CartDrawer.tsx)"]
        StoreStatusBadge["StoreStatusBadge & MenuMedia"]
    end

    subgraph UI_Admin["Camada de UI Operacional (/admin)"]
        AdminPage["AdminPage (src/app/admin/page.tsx - KDS, Cardapio, Caixa, Config)"]
        BalcaoPdvPage["BalcaoPdvPage (src/app/admin/balcao/page.tsx - PDV Balcao)"]
        OrderDetailsPage["OrderDetailsPage (src/app/admin/pedidos/[id]/page.tsx)"]
    end

    subgraph UI_Shared["Componentes Compartilhados de UI"]
        PixQrCard["PixQrCard (src/components/PixQrCard.tsx)"]
        NativeDialog["NativeDialog (src/components/NativeDialog.tsx)"]
    end

    subgraph API_Routes["Route Handlers REST (src/app/api)"]
        MenuAPI["/api/menu & /api/menu/[id]"]
        OrdersAPI["/api/orders, /api/orders/[id] & /api/orders/track/[code]"]
        SettingsAPI["/api/settings"]
    end

    subgraph Domain_Lib["Camada de Dominio e Persistencia (src/lib)"]
        Repositories["repositories.ts (CRUD, Auth PIN e Fallback em Memoria)"]
        DbClient["db.ts (Singleton MongoClient)"]
        PixLib["pix.ts (BR Code EMVCo + CRC16 + QRCode)"]
        StoreHours["store-hours.ts (Regra America/Sao_Paulo)"]
        SeedData["seed-data.ts & types.ts (Contratos e Catalogo Inicial)"]
    end

    Mongo[("MongoDB 7 (pizzaria_vilatrieste)")]

    HomePage -->|"SSR inicial"| Repositories
    HomePage -->|"Hidrata props"| StorefrontClient

    StorefrontClient --> PizzaConfiguratorModal
    StorefrontClient --> CartDrawer
    StorefrontClient --> StoreStatusBadge
    StorefrontClient -->|"GET /api/orders/track/[code]"| OrdersAPI

    CartDrawer --> PixQrCard
    CartDrawer -->|"POST /api/orders"| OrdersAPI

    AdminPage --> NativeDialog
    AdminPage --> StoreStatusBadge
    AdminPage -->|"HTTP + Header x-admin-pin"| MenuAPI
    AdminPage -->|"HTTP + Header x-admin-pin"| OrdersAPI
    AdminPage -->|"HTTP + Header x-admin-pin"| SettingsAPI

    BalcaoPdvPage --> PizzaConfiguratorModal
    BalcaoPdvPage --> PixQrCard
    BalcaoPdvPage --> NativeDialog
    BalcaoPdvPage -->|"POST / GET"| OrdersAPI

    OrderDetailsPage --> PixQrCard
    OrderDetailsPage -->|"GET / PATCH"| OrdersAPI

    PixQrCard --> PixLib
    StorefrontClient --> StoreHours
    CartDrawer --> StoreHours

    MenuAPI --> Repositories
    OrdersAPI --> Repositories
    OrdersAPI --> StoreHours
    SettingsAPI --> Repositories

    Repositories --> DbClient
    Repositories --> SeedData
    DbClient --> Mongo
```

## Responsabilidade de Cada Camada

### 1. Páginas e Componentes de Interface (`src/app` e `src/components`)

| Componente | Arquivo | Papel na Aplicação |
|------------|---------|--------------------|
| `HomePage` | `src/app/page.tsx` | *Server Component* com `dynamic = 'force-dynamic'`. Busca cardápio e configurações direto em `repositories.ts` no servidor para entregar o HTML inicial já preenchido e rápido. |
| `StorefrontClient` | `src/components/StorefrontClient.tsx` | Gerencia busca, filtro por categoria, ordenação, login sem senha do cliente, persistência da sacola em `localStorage` e consulta de rastreio ao vivo. |
| `PizzaConfiguratorModal` | `src/components/PizzaConfiguratorModal.tsx` | Modal acessível para escolha de tamanho (`broto`, `media`, `grande`), combinação Meio a Meio (`1/2 + 1/2`), borda recheada, adicionais e observações. |
| `CartDrawer` | `src/components/CartDrawer.tsx` | Gaveta lateral da sacola. Calcula frete por bairro de Jarinu, valida endereço, envia `POST /api/orders`, exibe `PixQrCard` e monta link `wa.me`. |
| `PixQrCard` | `src/components/PixQrCard.tsx` | Renderiza a imagem Data URL do QR Code Pix e oferece botão de cópia rápida (*Pix Copia e Cola*) tanto para o cliente quanto para o operador do PDV. |
| `NativeDialog` | `src/components/NativeDialog.tsx` | Encapsula o elemento nativo `<dialog>` do HTML5 para alertas e confirmações modais acessíveis por teclado (`Escape`). |
| `AdminPage` | `src/app/admin/page.tsx` | Painel multifuncional protegido por PIN contendo o quadro KDS com alerta sonoro, CRUD completo do cardápio, fechamento de caixa com exportação CSV e configurações da loja. |
| `BalcaoPdvPage` | `src/app/admin/balcao/page.tsx` | Ponto de Venda otimizado para atendentes lançarem pedidos de balcão ou telefone com impressão térmica `80mm` em um clique. |
| `OrderDetailsPage` | `src/app/admin/pedidos/[id]/page.tsx` | Visão dedicada de um pedido específico por UUID, permitindo reimpressão de comanda, geração de segunda via do QR Code Pix e mudança de status. |

### 2. Route Handlers da API (`src/app/api`)
- **`/api/menu` e `/api/menu/[id]`**: expõem leitura pública do catálogo (`GET`) e mutações administrativas (`POST`, `PATCH`, `DELETE`) validadas por `isAdminAuthorized`.
- **`/api/orders`, `/api/orders/[id]` e `/api/orders/track/[code]`**: separam a criação pública de pedidos (`POST`), a operação restrita da cozinha (`GET`, `PATCH`) e o rastreio público higienizado por código (`GET`).
- **`/api/settings`**: disponibiliza configurações públicas da loja (`GET`) e atualização administrativa de horário manual, chave Pix e bairros (`PATCH`).

### 3. Módulos de Domínio (`src/lib`)
- **`repositories.ts`**: única porta de entrada para leitura e escrita de dados. Se `getMongoDb()` retornar `null` (por exemplo, rodando `npm run dev` sem Docker), o módulo opera automaticamente sobre coleções em memória (`memoryMenu`, `memoryOrders`, `memorySettings`) sem quebrar a aplicação.
- **`db.ts`**: mantém uma instância *singleton* de `MongoClient` pendurada em `globalThis.__mongoClientPromise` com timeouts curtos (`2500ms`), evitando esgotamento de conexões durante *Hot Module Replacement* (HMR).
- **`pix.ts`**: módulo puro sem dependência de gateway externo que implementa o padrão EMVCo / BR Code do Banco Central do Brasil.
- **`store-hours.ts`**: função pura `getStoreStatus()` compartilhada entre frontend e backend para garantir que ambos concordem sobre o estado aberto/fechado da loja.
- **`seed-data.ts`**: armazena a configuração inicial de Jarinu (`SITE_CONFIG`), tamanhos, bordas, adicionais, bairros e os itens iniciais do cardápio artesanal.
