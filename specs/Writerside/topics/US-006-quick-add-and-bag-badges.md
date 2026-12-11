# US-006: Adição Rápida de Bebidas e Indicadores na Sacola

## Metadados

| Campo | Valor |
|-------|-------|
| **ID** | `US-006` |
| **Marco** | [M2 Cardápio e Personalização](Milestones.md) |
| **Épico** | [EPIC-02 Cardápio Interativo & Montador de Pizzas](Epics.md) |
| **Prioridade** | `priority:p2` |
| **Story Points** | `3` |
| **Status** | `Concluído` |
| **Labels** | `type:feat`, `area:storefront`, `priority:p2` |
| **Escopo** | Botão de adição em 1 clique para bebidas sem abrir modal, badge dinâmico `X na sacola` nos cards do cardápio e barra flutuante inferior no mobile. |

## História de Usuário

**Como** cliente adicionando refrigerantes ou conferindo os sabores já escolhidos no cardápio,
**Quero** adicionar bebidas com um único toque e visualizar direto em cada card quantas unidades daquele produto já estão na minha sacola,
**Para que** eu conclua a montagem do meu pedido com menos cliques e sem duplicar itens por engano.

## Critérios de Aceitação

- [x] Em `src/components/StorefrontClient.tsx`, produtos da categoria `bebidas` exibem o botão `Adicionar rápido` (com ícone `Plus`) em vez de `Montar / Personalizar`, inserindo `1` unidade diretamente na sacola via `handleQuickAddDrink(item)` com `cartKey: "${item.id}|drink"`.
- [x] Um mapa memorizado (`itemQtyInCart`) soma a quantidade total de cada `itemId` presente na sacola (mesmo quando uma pizza foi adicionada em tamanhos ou combinações diferentes) e exibe o selo verde `{qtyInBag} na sacola` no topo do card.
- [x] O botão principal `Sacola (N)` no cabeçalho e o botão `Ver sacola (N)` na seção hero atualizam o contador total de itens instantaneamente.
- [x] Em telas móveis, sempre que `totalCount > 0` e a gaveta da sacola está fechada, a barra inferior fixa `.mobile-cart-bar` mostra o resumo `{totalCount} item(ns) · R$ XX,XX` com o botão direto `Fechar pedido`.
- [x] Cada adição atualiza `cartAnnouncement` em uma região `aria-live="polite"`, informando leitores de tela (`{item.name} adicionado à sacola.`).

## Definição de Pronto (DoD)

- [x] Bebidas indisponíveis (`available === false`) mantêm o botão bloqueado com rótulo `Indisponível`.
- [x] Cliques repetidos em `Adicionar rápido` incrementam a quantidade (`qty`) do item já existente na sacola sem criar linhas duplicadas.

## Tarefas Técnicas e Arquivos Relacionados

### Arquivos Implementados

- `web/src/components/StorefrontClient.tsx`: funções `handleQuickAddDrink`, `handleAddToCart`, cálculo `itemQtyInCart` e componente `.mobile-cart-bar`.
- `web/src/app/globals.css`: estilos responsivos de `.item-tag` e `.mobile-cart-bar`.

### Exemplo Real do Mapa de Quantidades e Adição Rápida (`src/components/StorefrontClient.tsx`)

```ts
const itemQtyInCart = useMemo(() => {
  const counts = new Map<string, number>();
  cart.forEach((entry) => {
    counts.set(entry.itemId, (counts.get(entry.itemId) ?? 0) + entry.qty);
  });
  return counts;
}, [cart]);

const handleQuickAddDrink = (item: MenuItem) => {
  handleAddToCart({
    cartKey: `${item.id}|drink`,
    itemId: item.id,
    name: item.name,
    category: item.category,
    extras: [],
    unitPrice: item.price,
    qty: 1,
  });
};
```
