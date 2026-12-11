# US-004: Catálogo Interativo com Filtros, Busca e Ordenação

## Metadados

| Campo | Valor |
|-------|-------|
| **ID** | `US-004` |
| **Marco** | [M2 Cardápio e Personalização](Milestones.md) |
| **Épico** | [EPIC-02 Cardápio Interativo & Montador de Pizzas](Epics.md) |
| **Prioridade** | `priority:p1` |
| **Story Points** | `5` |
| **Status** | `Concluído` |
| **Labels** | `type:feat`, `area:storefront`, `area:api-mongodb`, `priority:p1` |
| **Escopo** | Carregamento SSR do cardápio na home, API pública de produtos e barra interativa de filtragem por categoria, disponibilidade, busca textual e ordenação. |

## História de Usuário

**Como** cliente navegando pelo cardápio online da Pizzaria Vila Trieste,
**Quero** filtrar os itens por categoria, ocultar sabores esgotados, pesquisar por ingredientes e ordenar por preço ou ordem alfabética,
**Para que** eu encontre rapidamente o sabor ou bebida ideal para o meu pedido sem rolar uma lista extensa.

## Critérios de Aceitação

- [x] A página inicial `src/app/page.tsx` carrega em paralelo (`Promise.all`) os produtos (`getMenuItems()`) e configurações (`getStoreSettings()`) no servidor com `dynamic = 'force-dynamic'`, entregando HTML já preenchido ao cliente.
- [x] O endpoint `GET /api/menu` retorna a lista atualizada de produtos para sincronização com clientes web e PDV.
- [x] Em `src/components/StorefrontClient.tsx`, o usuário pode alternar entre as abas de categoria `Todos`, `Tradicionais`, `Especiais`, `Doces` e `Bebidas` com estado acessível `aria-pressed`.
- [x] O botão `Apenas disponíveis` oculta instantaneamente qualquer produto com `available === false`.
- [x] O campo de busca (`#menu-search`) filtra em tempo real tanto pelo nome do produto quanto pela descrição/ingredientes (ex.: pesquisar `catupiry` ou `manjericão`).
- [x] O seletor de ordenação (`#menu-sort`) permite ordenar os resultados por `Destaques` (`featured`), `Menor preço` (`price-asc`), `Maior preço` (`price-desc`) e `Ordem alfabética` (`alpha` com `localeCompare('pt-BR')`).
- [x] Itens indisponíveis exibem visual diferenciado (`.is-soldout`), selo `Esgotado hoje` e botão de ação desabilitado (`Indisponível`).

## Definição de Pronto (DoD)

- [x] Região `aria-live="polite"` anuncia para leitores de tela quantos itens foram encontrados após cada filtro ou busca.
- [x] Estado vazio amigável (`Nenhum item encontrado para essa busca. Tente outro sabor.`) quando nenhum produto corresponde aos critérios.
- [x] Formatação monetária padronizada em Real brasileiro via `formatBRL()`.

## Tarefas Técnicas e Arquivos Relacionados

### Arquivos Implementados

- `web/src/app/page.tsx`: Server Component principal da vitrine.
- `web/src/app/api/menu/route.ts`: listagem pública `GET` e criação protegida `POST` de itens do cardápio.
- `web/src/components/StorefrontClient.tsx`: estado `filteredItems` via `useMemo` combinando categoria, disponibilidade, busca e ordenação.

### Exemplo Real da Filtragem e Ordenação (`src/components/StorefrontClient.tsx`)

```ts
const filteredItems = useMemo(() => {
  const q = search.trim().toLowerCase();
  const list = items.filter((item) => {
    const matchesCat = category === 'all' || item.category === category;
    const matchesAvail = !onlyAvailable || item.available;
    const matchesText =
      !q || `${item.name} ${item.description}`.toLowerCase().includes(q);
    return matchesCat && matchesAvail && matchesText;
  });

  if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
  if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
  if (sortBy === 'alpha') {
    return [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }
  return list;
}, [items, category, onlyAvailable, search, sortBy]);
```
