# Diagramas de Classes (UML)

Em projetos modernos com **TypeScript** e **Next.js**, nós não precisamos criar classes cheias de métodos `get` e `set` para modelar o domínio. Em vez disso, centralizamos contratos imutáveis usando `interface` e `type` no arquivo `src/lib/types.ts`.

Ainda assim, o **Diagrama de Classes da UML** continua sendo a melhor ferramenta visual para enxergar a estrutura dessas interfaces, seus tipos de dados e suas cardinalidades (por exemplo: um `OrderRecord` contém vários `CartItem`, e cada `CartItem` pode ter zero ou vários `ExtraOption`).

## Diagrama de Classes do Domínio (`src/lib/types.ts`)

O diagrama abaixo reflete exatamente todas as interfaces e tipos exportados por `web/src/lib/types.ts`.

```mermaid
classDiagram
    class MenuItem {
        <<interface>>
        +string id
        +string name
        +string description
        +number price
        +MenuCategory category
        +string tag
        +boolean available
        +MenuImage image
    }

    class MenuImage {
        <<interface>>
        +string webp
        +string jpg
        +string alt
        +number width
        +number height
    }

    class PizzaSizeOption {
        <<interface>>
        +PizzaSizeId id
        +string label
        +number slices
        +number multiplier
    }

    class CrustOption {
        <<interface>>
        +string id
        +string label
        +number price
    }

    class ExtraOption {
        <<interface>>
        +string id
        +string label
        +number price
    }

    class CartItem {
        <<interface>>
        +string cartKey
        +string itemId
        +string name
        +MenuCategory category
        +PizzaSizeId sizeId
        +string sizeLabel
        +string secondFlavorId
        +string secondFlavorName
        +string crustId
        +string crustLabel
        +ExtraOption[] extras
        +string notes
        +number unitPrice
        +number qty
    }

    class OrderRecord {
        <<interface>>
        +string id
        +string code
        +string createdAt
        +OrderStatus status
        +string customerName
        +string customerPhone
        +FulfillmentType fulfillment
        +string neighborhoodId
        +string neighborhoodName
        +string address
        +string paymentMethod
        +string changeFor
        +string notes
        +CartItem[] items
        +number subtotal
        +number deliveryFee
        +number total
    }

    class StoreSettings {
        <<interface>>
        +string id
        +string brandName
        +string shortCode
        +string city
        +string neighborhood
        +string address
        +string hoursSummary
        +StoreManualMode manualMode
        +string closedMessage
        +string deliveryEstimate
        +string phoneDisplay
        +string whatsappDigits
        +string pixKey
        +string pixMerchantName
        +NeighborhoodFee[] neighborhoods
    }

    class NeighborhoodFee {
        <<interface>>
        +string id
        +string name
        +number fee
        +string estimate
    }

    MenuItem "1" *-- "0..1" MenuImage : possui imagem otimizada
    CartItem "0..*" --> "1" MenuItem : referencia itemId / secondFlavorId
    CartItem "1" --> "0..1" PizzaSizeOption : aplica multiplicador
    CartItem "1" --> "0..1" CrustOption : adiciona borda
    CartItem "1" *-- "0..*" ExtraOption : inclui adicionais
    OrderRecord "1" *-- "1..*" CartItem : fotografia dos itens comprados
    OrderRecord "0..*" --> "1" NeighborhoodFee : calcula deliveryFee
    StoreSettings "1" *-- "1..*" NeighborhoodFee : configura taxas por bairro
```

## Tipos Literais (Union Types)

Em vez de aceitar strings genéricas que poderiam causar erros de digitação, o arquivo `src/lib/types.ts` restringe valores críticos usando *Union Types*:

```typescript
export type MenuCategory = 'tradicionais' | 'especiais' | 'doces' | 'bebidas';

export type PizzaSizeId = 'broto' | 'media' | 'grande';

export type OrderStatus = 'novo' | 'em_preparo' | 'saiu_entrega' | 'concluido' | 'cancelado';

export type FulfillmentType = 'Entrega' | 'Retirada no balcão';

export type StoreManualMode = 'auto' | 'open' | 'closed';
```

## Por que `OrderRecord` embute `CartItem[]` em vez de guardar apenas IDs?

Essa é uma decisão clássica de modelagem em bancos orientados a documentos como o **MongoDB 7** que todo desenvolvedor júnior precisa conhecer:

1. **Imutabilidade histórica do preço**: se o cliente comprou uma *Calabresa Artesanal* hoje por `49.9` e amanhã o lojista reajustar o preço no cardápio para `54.9`, o pedido antigo salvo na coleção `orders` não pode mudar de valor no fechamento de caixa. Por isso, `CartItem` grava uma fotografia completa (`name`, `secondFlavorName`, `sizeLabel`, `crustLabel`, `extras`, `unitPrice` e `qty`) no momento da compra.
2. **Leitura em uma única consulta**: tanto o quadro KDS (`GET /api/orders`) quanto a impressão da comanda térmica têm todos os detalhes da pizza imediatamente no documento do pedido, sem precisar fazer `JOIN` com a coleção `menu_items`.

## Dicionário das Interfaces Principais

### 1. Catálogo e Personalização (`MenuItem`, `MenuImage`, `PizzaSizeOption`, `CrustOption`, `ExtraOption`)
- **`MenuItem`**: documento persistido na coleção `menu_items`. O campo `price` representa sempre o preço base da pizza no tamanho **Grande (8 fatias)** ou o preço unitário da bebida.
- **`MenuImage`**: armazena caminhos estáticos para versão moderna (`webp`) e fallback (`jpg`), além de `alt`, `width` e `height` para evitar *Cumulative Layout Shift* (CLS) na vitrine.
- **`PizzaSizeOption`**: catálogo estático em `src/lib/seed-data.ts` que define fatias e multiplicador de preço (`broto`: 4 fatias / `0.7`, `media`: 6 fatias / `0.85`, `grande`: 8 fatias / `1.0`).
- **`CrustOption` e `ExtraOption`**: opções de borda recheada (Catupiry, Cheddar, Chocolate) e ingredientes extras (Bacon, Catupiry extra, Cebola roxa, Azeitonas, Parmesão) somados ao valor unitário da pizza.

### 2. Sacola e Pedido (`CartItem`, `OrderRecord`)
- **`CartItem.cartKey`**: chave composta determinística (exemplo: `pizza-calabresa|grande|pizza-marguerita|catupiry|bacon|sem cebola`) criada no `PizzaConfiguratorModal`. Se o cliente adicionar duas pizzas com a exata mesma combinação, o sistema incrementa `qty` em vez de duplicar linhas na sacola.
- **`OrderRecord`**: documento gravado na coleção `orders`. Possui `id` interno gerado via `crypto.randomUUID()` e `code` amigável sequencial (`#VT-1001`, `#VT-1002`, ...) gerado atomicamente pela coleção `counters` no MongoDB.

### 3. Configuração Operacional (`StoreSettings`, `NeighborhoodFee`)
- **`StoreSettings`**: documento único (`id: 'default'`) na coleção `store_settings`. Reúne identidade da loja, modo de funcionamento (`manualMode`), dados de contato (`whatsappDigits`, `phoneDisplay`), credenciais de recebimento (`pixKey`, `pixMerchantName`) e a tabela de fretes `neighborhoods`.
- **`NeighborhoodFee`**: associa cada bairro atendido em Jarinu (`vila-nova-trieste`, `centro-jarinu`, `maracana-campo-largo`, `roseiral-primavera`, `outros-jarinu`) ao valor de entrega (`fee`) e prazo estimado (`estimate`).
