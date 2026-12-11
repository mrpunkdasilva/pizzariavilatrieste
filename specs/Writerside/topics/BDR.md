# Requisitos de Negócio e Domínio (BDR)

O **Documento de Requisitos de Negócio e Domínio (BDR)** descreve todas as regras comerciais reais que governam o funcionamento da **Pizzaria Vila Trieste**. Se você é um desenvolvedor júnior chegando ao projeto, este é o melhor lugar para entender **como os preços são calculados**, **quando a loja aceita pedidos**, **como o QR Code Pix é montado** e **como uma comanda evolui na cozinha**.

Todas as regras abaixo estão implementadas diretamente em TypeScript nos módulos de `src/lib/` e nos componentes de `src/components/`.

---

## 1. Catálogo e Categorias de Produtos

Os itens do cardápio (`MenuItem` em `src/lib/types.ts`) são divididos em quatro categorias fixas (`MenuCategory`), definidas em `src/lib/seed-data.ts`:

| Identificador (`MenuCategory`) | Rótulo na Interface | Comportamento de Compra |
|---|---|---|
| `tradicionais` | Tradicionais | Abre o montador completo de pizza (`PizzaConfiguratorModal.tsx`) |
| `especiais` | Especiais | Abre o montador completo de pizza (`PizzaConfiguratorModal.tsx`) |
| `doces` | Doces | Abre o montador completo de pizza (`PizzaConfiguratorModal.tsx`) |
| `bebidas` | Bebidas | Adição rápida em 1 clique (`handleQuickAddDrink`), sem escolha de tamanho ou borda |

**Regra de disponibilidade (`available: boolean`):**
- Quando um item está com `available: false` (marcado como esgotado no painel `/admin`), ele continua visível no catálogo com o selo `"Esgotado hoje"` e botão desabilitado (`Indisponível`), salvo quando o cliente ativa o filtro `"Apenas disponíveis"`.
- Pizzas indisponíveis também são automaticamente ocultadas da grade de escolha do **2º sabor** no montador Meio a Meio e do catálogo rápido do PDV (`/admin/balcao`).

---

## 2. Precificação de Pizzas: Tamanhos, Meio a Meio, Bordas e Extras

Todo preço cadastrado em um `MenuItem` representa o **preço base da pizza Grande (8 fatias)**. A lógica de cálculo unitário (`unitPrice`) está implementada em `src/components/PizzaConfiguratorModal.tsx` usando as constantes de `src/lib/seed-data.ts`.

### 2.1 Multiplicadores de Tamanho (`PIZZA_SIZES`)

| ID (`PizzaSizeId`) | Rótulo | Fatias | Multiplicador (`multiplier`) | Exemplo sobre pizza de R$ 50,00 |
|---|---|---:|---:|---:|
| `broto` | Broto | 4 fatias | `0.70` (70%) | R$ 35,00 |
| `media` | Média | 6 fatias | `0.85` (85%) | R$ 42,50 |
| `grande` | Grande | 8 fatias | `1.00` (100%) | R$ 50,00 |

### 2.2 Regra Comercial do Meio a Meio (Maior Valor)

Seguindo a prática tradicional das pizzarias paulistas, quando o cliente escolhe uma pizza **Meio a Meio** (dois sabores na mesma pizza), o preço base considerado antes de aplicar o multiplicador de tamanho é sempre o **maior valor entre os dois sabores** (`Math.max`):

```typescript
const basePizzaPrice =
  isPizza && isHalfHalf && secondPizza
    ? Math.max(item.price, secondPizza.price)
    : item.price;

const sizedPrice = isPizza ? basePizzaPrice * sizeObj.multiplier : item.price;
```

### 2.3 Bordas Recheadas (`CRUST_OPTIONS`) e Adicionais (`EXTRA_OPTIONS`)

Os valores de borda e adicionais extras são **valores fixos somados após o cálculo do tamanho** (não sofrem desconto do multiplicador da Broto ou Média):

| Tipo | ID | Descrição | Valor Adicional |
|---|---|---|---:|
| **Borda** | `tradicional` | Borda tradicional (sem recheio) | R$ 0,00 |
| **Borda** | `catupiry` | Borda recheada de Catupiry | + R$ 10,00 |
| **Borda** | `cheddar` | Borda recheada de Cheddar | + R$ 10,00 |
| **Borda** | `chocolate` | Borda doce de Chocolate | + R$ 12,00 |
| **Extra** | `bacon` | Bacon crocante | + R$ 7,00 |
| **Extra** | `catupiry-extra` | Catupiry extra | + R$ 8,00 |
| **Extra** | `cebola-roxa` | Cebola roxa | + R$ 3,00 |
| **Extra** | `azeitonas` | Azeitonas pretas | + R$ 4,00 |
| **Extra** | `parmesao` | Parmesão ralado | + R$ 6,00 |

**Fórmula final do item na sacola:**

```typescript
const extrasTotal = extrasList.reduce((sum, ex) => sum + ex.price, 0);
const unitPrice =
  Math.round((sizedPrice + (isPizza ? crustObj.price + extrasTotal : 0)) * 100) / 100;
const total = Math.round(unitPrice * qty * 100) / 100;
```

### 2.4 Chave de Agrupamento na Sacola (`cartKey`)

Para evitar misturar duas pizzas do mesmo sabor principal que tenham tamanhos, bordas ou observações diferentes, cada item adicionado gera uma `cartKey` determinística:

```typescript
const cartKey = isPizza
  ? `${item.id}|${sizeId}|${secondName ? secondFlavorId : 'full'}|${crustId}|${extrasKey}|${notes.trim()}`
  : `${item.id}|drink`;
```

Se o cliente adicionar exatamente a mesma combinação duas vezes, o sistema apenas incrementa `qty`; se mudar qualquer detalhe (ex.: `"sem cebola"`), cria uma nova linha na comanda.

---

## 3. Modalidades de Atendimento e Taxas de Entrega em Jarinu

O pedido suporta duas modalidades (`FulfillmentType`):
1. **`Retirada no balcão`:** Taxa de entrega sempre igual a **R$ 0,00** (`deliveryFee = 0`), preenchendo automaticamente o endereço físico da loja (`Av. Atibaia, 3380`) e dispensando digitação de endereço pelo cliente.
2. **`Entrega`:** Exige endereço preenchido (`address.trim()`) e aplica a taxa correspondente ao bairro selecionado em Jarinu.

### Tabela Inicial de Bairros (`JARINU_NEIGHBORHOODS`)

Estes valores iniciam no seed (`src/lib/seed-data.ts`) e podem ser livremente editados, removidos ou acrescidos de novos bairros pelo proprietário em `/admin -> Configurações`:

| ID do Bairro | Nome Exibido | Taxa Inicial (`fee`) | Prazo Estimado (`estimate`) |
|---|---|---:|---|
| `vila-nova-trieste` | Vila Nova Trieste | R$ 5,00 | 30 a 40 min |
| `centro-jarinu` | Centro de Jarinu | R$ 8,00 | 35 a 50 min |
| `maracana-campo-largo` | Maracanã / Campo Largo | R$ 10,00 | 40 a 55 min |
| `roseiral-primavera` | Roseiral / Jd. Primavera | R$ 12,00 | 45 a 60 min |
| `outros-jarinu` | Outro bairro em Jarinu | R$ 12,00 | 45 a 60 min |

---

## 4. Controle de Horário de Funcionamento (`src/lib/store-hours.ts`)

A disponibilidade da loja para aceitar pedidos online é governada pela função `getStoreStatus(manualMode, now)` utilizando sempre o fuso horário oficial de Brasília/São Paulo (`America/Sao_Paulo`), independentemente do relógio UTC do servidor Docker.

### Modos de Operação (`StoreManualMode`)

| Modo (`manualMode`) | Regra Aplicada | Uso Prático na Pizzaria |
|---|---|---|
| `auto` (Padrão) | Aberta de **Terça a Domingo** (`day !== 1`), das **18h30** (`1110` min) às **23h30** (`1410` min). Fechada às segundas-feiras (`day === 1`). | Operação normal sem precisar lembrar de abrir/fechar o site todo dia |
| `open` | Força `isOpen: true` imediatamente em qualquer dia ou horário | Feriados na segunda-feira, eventos especiais ou testes operacionais |
| `closed` | Força `isOpen: false` imediatamente em qualquer horário | Falta de energia elétrica, forno em manutenção ou estoque esgotado antes das 23h30 |

**Proteção em duas pontas:** Quando `isOpen` é `false`, a vitrine exibe a faixa com `closedMessage` e desabilita o botão de finalizar sacola, e o endpoint `POST /api/orders` bloqueia requisições diretas retornando **HTTP `409 Conflict`**.

---

## 5. Pagamento Pix BR Code EMVCo (`src/lib/pix.ts`)

Para garantir **custo zero de transação** e evitar que o cliente erre o valor na hora de transferir, o sistema gera localmente códigos Pix estáticos compatíveis com a especificação **BR Code / EMVCo** do Banco Central do Brasil.

### 5.1 Normalização Inteligente da Chave Pix (`normalizePixKey`)

Lojistas frequentemente cadastram números de telefone ou CPF sem saber a formatação exigida pelo BACEN dentro do payload EMV. A função `normalizePixKey()` corrige automaticamente a entrada:

1. **E-mail** (contém `@`): converte para minúsculas.
2. **Chave Aleatória EVP** (UUID `8-4-4-4-12` hexadecimal): converte para minúsculas.
3. **Formato internacional explícito** (começa com `+`): mantém `+` seguido apenas de dígitos.
4. **14 dígitos numéricos:** reconhece como **CNPJ** (mantém apenas dígitos).
5. **11 dígitos numéricos:**
   - Se não contiver parênteses `(` e passar no cálculo oficial dos dois dígitos verificadores (`isValidCpf`), reconhece como **CPF** (mantém os 11 dígitos puros).
   - Caso contrário, reconhece como **celular brasileiro** e prefixa `+55` (ex.: `11998382587` vira `+5511998382587`).
6. **10 dígitos numéricos:** reconhece como **telefone fixo brasileiro** e prefixa `+55`.

### 5.2 Estrutura de Campos EMVCo e Checksum `CRC16-CCITT`

A função `buildPixPayload()` sanitiza acentos para ASCII maiúsculo (`normalizeAscii`) e monta a árvore TLV (*Tag-Length-Value*):

| ID EMV | Conteúdo | Regra no Código |
|---|---|---|
| `00` | `01` | Payload Format Indicator |
| `26` | Subcampo `00` = `br.gov.bcb.pix` + Subcampo `01` = chave normalizada | Merchant Account Information |
| `52` | `0000` | Merchant Category Code padrão |
| `53` | `986` | Moeda Real Brasileiro (BRL - ISO 4217) |
| `54` | `amount.toFixed(2)` | Valor exato do pedido (subtotal + taxa de entrega) |
| `58` | `BR` | Código do país |
| `59` | Nome do recebedor (máx. `25` caracteres ASCII) | `cleanName` (padrão `PIZZARIA VILA TRIESTE`) |
| `60` | Cidade do recebedor (máx. `15` caracteres ASCII) | `cleanCity` (padrão `JARINU`) |
| `62` | Subcampo `05` = `TXID` alfanumérico (máx. `25` caracteres) | Código do pedido sem símbolos, ex.: `VT1001` |
| `63` | `04` + hash hexadecimal de 4 dígitos | Polinômio `CRC16-CCITT` (`0x1021`, valor inicial `0xFFFF`) |

---

## 6. Numeração Sequencial e Ciclo de Vida do Pedido

### 6.1 Geração do Código `#VT-XXXX`

Cada pedido recebe dois identificadores em `createOrder()` (`src/lib/repositories.ts`):
- `id`: UUID v4 (`crypto.randomUUID()`) usado em rotas administrativas internas (`/admin/pedidos/[id]` e `PATCH /api/orders/[id]`).
- `code`: Código curto amigável para humanos e impressoras térmicas, iniciando em `#VT-1001`, incrementado atomicamente no MongoDB via `findOneAndUpdate({ _id: 'orders' }, { $inc: { seq: 1 } })` somado à base `1000`.

### 6.2 Máquina de Estados do Pedido (`OrderStatus`)

```mermaid
stateDiagram-v2
    [*] --> novo : Cliente finaliza checkout ou Atendente lanca no PDV
    novo --> em_preparo : Cozinha inicia preparo no KDS
    em_preparo --> saiu_entrega : Pizza sai com motoboy ou aguarda retirada no balcao
    saiu_entrega --> concluido : Entrega confirmada / Pedido retirado
    novo --> cancelado : Cancelamento administrativo confirmado
    em_preparo --> cancelado : Cancelamento administrativo confirmado
    saiu_entrega --> cancelado : Cancelamento administrativo confirmado
    concluido --> [*]
    cancelado --> [*]
```

**Impacto financeiro no Fechamento de Caixa:**
- Todos os pedidos com status diferente de `cancelado` entram na soma de receita bruta, ticket médio, taxas de entrega e divisão por meio de pagamento (`Pix`, `Cartão`, `Dinheiro`).
- Pedidos marcados como `cancelado` são contabilizados separadamente no indicador de cancelamentos e **excluídos** do faturamento do turno.
