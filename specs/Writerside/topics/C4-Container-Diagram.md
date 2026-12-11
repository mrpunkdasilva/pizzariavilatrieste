# C4 Nível 2: Diagrama de Contêineres

No Modelo C4, um **Contêiner** não significa necessariamente apenas um contêiner Docker: ele representa qualquer unidade de execução ou armazenamento de dados necessária para o sistema rodar (como a aplicação renderizada no navegador, o processo servidor Node.js e o banco de dados).

Fazendo zoom dentro da caixa do sistema **Pizzaria Vila Trieste**, vemos uma arquitetura enxuta baseada em **Next.js 15 App Router** e **MongoDB 7**, sem filas complexas ou microsserviços desnecessários.

## Diagrama de Contêineres (Nível 2)

```mermaid
flowchart TB
    Cliente["Pessoa: Cliente"]
    Equipe["Pessoa: Atendente / Cozinha / Lojista"]

    subgraph Sistema["Fronteira do Sistema: Pizzaria Vila Trieste"]
        SPA["Conteiner: Aplicacao Client-Side SPA (React 19 no Navegador + localStorage) - Interatividade de cardapio, sacola, QR Code Pix, KDS e PDV"]
        NextServer["Conteiner: Servidor Next.js 15 App Router (Node.js 24 Alpine Standalone :3000 / Host :3105) - SSR da vitrine e Route Handlers REST (/api/*)"]
        MongoDB[("Conteiner: Banco de Dados MongoDB 7 (mongo:7 :27017 / Host 127.0.0.1:27022) - Colecoes menu_items, orders, counters e store_settings")]
    end

    WhatsApp["Sistema Externo: WhatsApp (wa.me)"]
    GoogleMaps["Sistema Externo: Google Maps"]
    AppBanco["Sistema Externo: App Bancario via BR Code Pix"]

    Cliente -->|"Acessa https://... ou http://localhost:3105"| NextServer
    Cliente -->|"Interage com cardapio, modal de pizza e sacola"| SPA
    Equipe -->|"Opera /admin e /admin/balcao"| SPA

    NextServer -->|"Entrega HTML SSR hidratado com catalogo e configuracoes"| SPA
    SPA -->|"Chamadas JSON REST (fetch /api/menu, /api/orders, /api/settings)"| NextServer
    NextServer -->|"Driver oficial mongodb via TCP (mongodb://mongodb:27017/pizzaria_vilatrieste)"| MongoDB

    SPA -->|"Abre resumo formatado do pedido"| WhatsApp
    SPA -->|"Abre endereco para retirada"| GoogleMaps
    SPA -->|"Exibe QR Code Data URL e Copia e Cola para"| AppBanco
```

## Detalhamento dos Contêineres

### 1. Aplicação Client-Side no Navegador (`React 19` + `localStorage`)
- **Tecnologias**: React 19 Client Components (`'use client'`), animações leves com `animejs`, ícones `lucide-react` e geração de imagem QR Code via biblioteca `qrcode`.
- **Estado Local no Navegador**:
  - `vilatrieste_cart_v1`: preserva os itens personalizados na sacola mesmo se o cliente recarregar a página.
  - `vilatrieste_customer_v1`: guarda nome, telefone, bairro e endereço para identificação sem senha.
  - `vilatrieste_admin_pin`: mantém a sessão do operador autenticado nas telas `/admin`, `/admin/balcao` e `/admin/pedidos/[id]`.

### 2. Servidor Web e API (`Next.js 15 App Router` em `Node.js 24`)
- **Tecnologias**: Next.js `15.3.0` compilado em modo `standalone` (`server.js`), executando sobre `node:24-alpine` na porta interna `3000` (exposta como `3105` no host).
- **Dupla função no mesmo processo**:
  1. **Server-Side Rendering (SSR)**: na rota raiz (`src/app/page.tsx`), busca cardápio e configurações direto no servidor antes de enviar a página, garantindo carregamento inicial imediato e bom SEO local.
  2. **API RESTful (`src/app/api/**/route.ts`)**: processa criação e listagem de pedidos, rastreio público por código, gestão do cardápio e configurações operacionais.

### 3. Banco de Dados de Documentos (`MongoDB 7`)
- **Tecnologias**: imagem oficial `mongo:7` acessada pelo pacote `mongodb` (`^6.15.0`), sem camada pesada de ORM.
- **Coleções armazenadas no database `pizzaria_vilatrieste`**:
  - `menu_items`: pizzas tradicionais, especiais, doces e bebidas (`MenuItem`).
  - `orders`: histórico e fila ativa de pedidos com itens aninhados (`OrderRecord`).
  - `counters`: controle atômico de numeração sequencial para gerar códigos `#VT-1001`, `#VT-1002`, etc.
  - `store_settings`: documento único (`id: 'default'`) com dados da pizzaria, chave Pix, modo de abertura e taxas de entrega por bairro de Jarinu.
