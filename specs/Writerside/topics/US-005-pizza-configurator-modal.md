# US-005: Modal Montador de Pizzas com Tamanhos, Meio a Meio e Bordas

## Metadados

| Campo | Valor |
|-------|-------|
| **ID** | `US-005` |
| **Marco** | [M2 Cardápio e Personalização](Milestones.md) |
| **Épico** | [EPIC-02 Cardápio Interativo & Montador de Pizzas](Epics.md) |
| **Prioridade** | `priority:p1` |
| **Story Points** | `8` |
| **Status** | `Concluído` |
| **Labels** | `type:feat`, `area:storefront`, `area:pdv`, `priority:p1` |
| **Escopo** | Modal largo em 2 colunas CSS Grid com seleção de tamanho (Broto/Média/Grande), pizza Inteira ou Meio a Meio cobrada pelo maior valor, bordas recheadas, adicionais, observação e quantidade. |

## História de Usuário

**Como** cliente montando uma pizza artesanal,
**Quero** escolher o tamanho, combinar dois sabores Meio a Meio, incluir borda recheada, selecionar adicionais extras e anotar observações de preparo vendo o preço final atualizado na hora,
**Para que** minha pizza chegue exatamente do jeito que gosto e sem surpresas no valor cobrado.

## Critérios de Aceitação

- [x] O componente `src/components/PizzaConfiguratorModal.tsx` abre um diálogo acessível (`role="dialog"`, `aria-modal="true"`, fechamento por tecla `Escape` ou clique no backdrop) com layout largo de 2 colunas (`.modal-panel-wide` e `.config-layout-grid`) e ícones semânticos do `lucide-react`.
- [x] **Etapa 1 — Tamanho**: permite escolher entre `Broto` (4 fatias, multiplicador `0.7`), `Média` (6 fatias, multiplicador `0.85`) e `Grande` (8 fatias, multiplicador `1.0`), exibindo o preço proporcional em cada botão.
- [x] **Etapa 2 — Inteira ou Meio a Meio**: ao selecionar `Meio a Meio`, exibe a grade de segundos sabores disponíveis (excluindo o próprio sabor já selecionado e itens esgotados) e calcula o preço base pelo **maior valor entre os dois sabores** (`Math.max(item.price, secondPizza.price)`).
- [x] **Etapa 3 — Borda recheada**: permite escolher entre `Tradicional` (`Grátis`), `Catupiry` (`+ R$ 10,00`), `Cheddar` (`+ R$ 10,00`) e `Chocolate` (`+ R$ 12,00`).
- [x] **Etapa 4 — Adicionais extras**: permite marcar múltiplos adicionais (`Bacon crocante`, `Catupiry extra`, `Cebola roxa`, `Azeitonas pretas`, `Parmesão ralado`), somando cada item ao preço unitário.
- [x] Inclui campo opcional de observação do item (ex.: `sem cebola, massa bem assada`), seletor de quantidade (`-` / `+`) e botão de confirmação `Adicionar ao pedido · R$ XX,XX`.
- [x] O mesmo componente é reutilizado integralmente tanto na loja online (`/`) quanto no PDV Balcão (`/admin/balcao`).

## Definição de Pronto (DoD)

- [x] Geração determinística de `cartKey` (`itemId|sizeId|secondFlavorId|crustId|sortedExtras|notes`) para agrupar itens idênticos e separar personalizações diferentes na sacola.
- [x] Foco automático movido para o botão de fechar ao abrir o modal, garantindo boa experiência com teclado e leitores de tela.
- [x] Arredondamento monetário de centavos protegido com `Math.round(value * 100) / 100`.

## Tarefas Técnicas e Arquivos Relacionados

### Arquivos Implementados

- `web/src/components/PizzaConfiguratorModal.tsx`: interface e regras de cálculo do montador de pizzas.
- `web/src/lib/seed-data.ts`: constantes `PIZZA_SIZES`, `CRUST_OPTIONS` e `EXTRA_OPTIONS`.
- `web/src/app/globals.css`: classes `.modal-panel-wide`, `.config-layout-grid`, `.config-tile` e `.config-flavor-grid`.

### Exemplo Real da Precificação Meio a Meio (`src/components/PizzaConfiguratorModal.tsx`)

```ts
const basePizzaPrice =
  isPizza && isHalfHalf && secondPizza
    ? Math.max(item.price, secondPizza.price)
    : item.price;

const sizedPrice = isPizza ? basePizzaPrice * sizeObj.multiplier : item.price;
const extrasTotal = extrasList.reduce((sum, ex) => sum + ex.price, 0);
const unitPrice =
  Math.round((sizedPrice + (isPizza ? crustObj.price + extrasTotal : 0)) * 100) / 100;
const total = Math.round(unitPrice * qty * 100) / 100;
```
