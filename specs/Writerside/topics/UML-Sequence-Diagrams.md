# Diagramas de Sequência (UML)

Enquanto o diagrama de classes mostra a estrutura estática dos dados, o **Diagrama de Sequência** mostra o sistema em movimento ao longo do tempo. De cima para baixo, você acompanha exatamente quem chama quem, quais payloads trafegam na rede e o que acontece no banco de dados.

Abaixo estão documentados os três fluxos mais importantes da **Pizzaria Vila Trieste**.

---

## 1. Montagem de Pizza Meio a Meio, Checkout, Pix e WhatsApp

Este é o fluxo principal de receita da pizzaria. Observe como o cálculo de preço é validado tanto no cliente (para feedback instantâneo na interface) quanto recalculado no servidor dentro de `POST /api/orders`, e como o QR Code Pix é gerado localmente a partir dos dados confirmados do pedido.

```mermaid
sequenceDiagram
    autonumber
    actor Cliente
    participant Modal as PizzaConfiguratorModal
    participant Drawer as CartDrawer
    participant API as POST /api/orders
    participant Repo as repositories.ts
    participant Hours as store-hours.ts
    participant Mongo as MongoDB 7
    participant Pix as PixQrCard + pix.ts
    participant WA as WhatsApp (wa.me)

    Cliente->>Modal: Seleciona Calabresa + Meio a Meio Marguerita + Borda Catupiry
    Note over Modal: Calcula Math.max(49.9, 51.9) * multiplier + borda + extras
    Modal->>Drawer: onAddToCart(CartItem) e persiste em localStorage
    Cliente->>Drawer: Preenche endereco, escolhe pagamento Pix e clica em Finalizar
    Drawer->>API: POST /api/orders (customerName, fulfillment, neighborhoodId, address, items)
    API->>Repo: getStoreSettings()
    Repo->>Mongo: findOne({ id: "default" }) em store_settings
    Mongo-->>Repo: StoreSettings
    API->>Hours: getStoreStatus(settings.manualMode)
    alt Loja fechada
        Hours-->>API: { isOpen: false }
        API-->>Drawer: HTTP 409 Conflict { error: closedMessage }
    else Loja aberta
        Hours-->>API: { isOpen: true }
        Note over API: Valida items.length > 0, endereco e recalcula subtotal + deliveryFee
        API->>Repo: createOrder(orderInput)
        Repo->>Mongo: findOneAndUpdate({ _id: "orders" }, { $inc: { seq: 1 } }) em counters
        Mongo-->>Repo: seq = 1
        Repo->>Mongo: insertOne(OrderRecord com code "#VT-1001" e status "novo")
        Mongo-->>Repo: Confirmacao de escrita
        Repo-->>API: { order, source: "mongodb" }
        API-->>Drawer: HTTP 201 Created { order }
        Drawer->>Pix: Renderiza PixQrCard(pixKey, merchantName, order.total, order.code)
        Pix->>Pix: normalizePixKey() -> buildPixPayload() -> CRC16 -> generatePixQrDataUrl()
        Pix-->>Cliente: Exibe QR Code Pix e botao Copia e Cola
        Cliente->>Drawer: Clica em Enviar pedido no WhatsApp
        Drawer->>WA: Abre https://wa.me/{whatsappDigits}?text={resumo do pedido #VT-1001}
    end
```

### Pontos de Atenção no Código
- **Prevenção de pedidos fora de horário**: mesmo que o cliente deixe a aba aberta desde a tarde, o endpoint `POST /api/orders` consulta `getStoreStatus(settings.manualMode)` no servidor antes de gravar o pedido, retornando `409 Conflict` se o forno estiver fechado.
- **Código sequencial amigável**: a coleção `counters` usa `$inc: { seq: 1 }` com `upsert: true`, garantindo que dois clientes comprando ao mesmo tempo nunca recebam o mesmo número `#VT-1001`.

---

## 2. Acompanhamento Público de Pedido (`GET /api/orders/track/[code]`)

Após concluir a compra, o cliente pode consultar o andamento digitando `VT-1001` ou `#VT-1001` na vitrine. Repare na camada de privacidade aplicada pelo Route Handler antes de devolver o JSON.

```mermaid
sequenceDiagram
    autonumber
    actor Cliente
    participant UI as StorefrontClient
    participant TrackAPI as GET /api/orders/track/[code]
    participant Repo as repositories.ts
    participant Mongo as MongoDB 7

    Cliente->>UI: Digita "vt-1001" na barra de acompanhamento
    UI->>TrackAPI: GET /api/orders/track/%23VT-1001
    TrackAPI->>Repo: findOrderByCode(code)
    Note over Repo: Normaliza trim().toUpperCase() e garante prefixo "#"
    Repo->>Mongo: findOne({ code: "#VT-1001" }) em orders
    alt Pedido nao existe
        Mongo-->>Repo: null
        Repo-->>TrackAPI: null
        TrackAPI-->>UI: HTTP 404 Not Found { error: "Pedido nao encontrado." }
    else Pedido encontrado
        Mongo-->>Repo: OrderRecord completo
        Repo-->>TrackAPI: OrderRecord
        Note over TrackAPI: Filtra dados sensiveis (remove customerPhone e address)
        TrackAPI-->>UI: HTTP 200 OK { order: { code, status, fulfillment, neighborhoodName, createdAt, total, itemsCount } }
        UI-->>Cliente: Exibe barra de progresso atualizada do pedido
    end
```

### Por que o endpoint não retorna o `OrderRecord` inteiro?
Como o código `#VT-1001` é curto e sequencial, qualquer pessoa poderia testar `#VT-1002` na URL pública. Por segurança e privacidade (LGPD), o arquivo `src/app/api/orders/track/[code]/route.ts` projeta apenas metadados não sensíveis (`status`, bairro, modalidade, valor total e quantidade de itens), omitindo nome do cliente, telefone e endereço residencial.

---

## 3. Atualização de Status Operacional no KDS (`PATCH /api/orders/[id]`)

Na cozinha ou na expedição de motoboys, a equipe avança o cartão do pedido pelo painel `/admin` ou pela tela de detalhes `/admin/pedidos/[id]`.

```mermaid
sequenceDiagram
    autonumber
    actor Cozinha as Cozinha / Lojista
    participant KDS as AdminPage (/admin)
    participant OrderAPI as PATCH /api/orders/[id]
    participant Repo as repositories.ts
    participant Mongo as MongoDB 7

    Cozinha->>KDS: Clica em "Iniciar preparo" no card do pedido #VT-1001
    KDS->>OrderAPI: PATCH /api/orders/{uuid} (Header x-admin-pin, Body { status: "em_preparo" })
    OrderAPI->>Repo: isAdminAuthorized(pin)
    alt PIN invalido ou ausente
        Repo-->>OrderAPI: false
        OrderAPI-->>KDS: HTTP 401 Unauthorized { error: "PIN administrativo invalido." }
    else PIN autorizado
        Repo-->>OrderAPI: true
        Note over OrderAPI: Verifica se body.status pertence a VALID_STATUSES
        alt Status desconhecido
            OrderAPI-->>KDS: HTTP 400 Bad Request { error: "Status de pedido invalido." }
        else Status valido
            OrderAPI->>Repo: updateOrderStatus(id, "em_preparo")
            Repo->>Mongo: findOneAndUpdate({ id }, { $set: { status: "em_preparo" } })
            alt UUID nao encontrado
                Mongo-->>Repo: null
                OrderAPI-->>KDS: HTTP 404 Not Found { error: "Pedido nao encontrado." }
            else Pedido atualizado
                Mongo-->>Repo: OrderRecord atualizado
                Repo-->>OrderAPI: OrderRecord
                OrderAPI-->>KDS: HTTP 200 OK { order }
                KDS-->>Cozinha: Move card para a coluna "Em preparo"
            end
        end
    end
```
