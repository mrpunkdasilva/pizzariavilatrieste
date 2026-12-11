# Configuração e Arquitetura da API

Na **Pizzaria Vila Trieste**, o backend não é um servidor separado: toda a API REST roda integrada ao próprio Next.js 15 por meio de **App Router Route Handlers** em `web/src/app/api/`. Essa decisão elimina problemas de CORS, compartilha as mesmas interfaces TypeScript (`src/lib/types.ts`) com o frontend e simplifica o deploy.

Este guia explica como a camada de API, a conexão com o MongoDB, o fallback em memória e as variáveis de ambiente funcionam por dentro.

---

## 1. Estrutura das Rotas em `web/src/app/api/`

Cada pasta dentro de `web/src/app/api/` que contém um arquivo `route.ts` expõe um endpoint HTTP:

```text
web/src/app/api/
├── menu/
│   ├── route.ts              # GET /api/menu, POST /api/menu
│   └── [id]/
│       └── route.ts          # PATCH /api/menu/:id, DELETE /api/menu/:id
├── orders/
│   ├── route.ts              # GET /api/orders, POST /api/orders
│   ├── [id]/
│   │   └── route.ts          # GET /api/orders/:id, PATCH /api/orders/:id
│   └── track/
│       └── [code]/
│           └── route.ts      # GET /api/orders/track/:code
└── settings/
    └── route.ts              # GET /api/settings, PATCH /api/settings
```

### Convenções importantes do Next.js 15 nos Route Handlers

1. **Dados sempre frescos (`force-dynamic`)**: rotas de leitura dinâmica como `/api/menu`, `/api/orders`, `/api/orders/track/[code]` e `/api/settings` declaram `export const dynamic = 'force-dynamic';` para garantir que o Next.js nunca sirva cache estático desatualizado de pedidos ou preços.
2. **Parâmetros dinâmicos assíncronos**: no Next.js 15, `context.params` é uma `Promise`. Por isso, sempre aguardamos os parâmetros com `await context.params`:

```typescript
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  // ...
}
```

---

## 2. Conexão com o MongoDB (`src/lib/db.ts`)

O arquivo `web/src/lib/db.ts` encapsula o driver oficial `mongodb` usando um **Singleton Global** em `globalThis.__mongoClientPromise`.

Por que isso é importante?

- Durante o desenvolvimento com `npm run dev`, o Next.js recarrega módulos a cada salvamento. Guardar a promessa de conexão em `globalThis` impede que a aplicação abra dezenas de conexões simultâneas com o MongoDB.
- Os timeouts de conexão são curtos (`serverSelectionTimeoutMS: 2500` e `connectTimeoutMS: 2500`). Se `MONGODB_URI` estiver vazia ou o servidor MongoDB cair, `getMongoDb()` limpa a promessa falha e retorna `null` sem travar a requisição HTTP:

```typescript
export async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return null;
  }

  try {
    if (!globalForMongo.__mongoClientPromise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 2500,
        connectTimeoutMS: 2500,
      });
      globalForMongo.__mongoClientPromise = client.connect();
    }

    const client = await globalForMongo.__mongoClientPromise;
    return client.db();
  } catch {
    globalForMongo.__mongoClientPromise = undefined;
    return null;
  }
}
```

---

## 3. Repositórios, Seed Automático e Fallback em Memória (`src/lib/repositories.ts`)

Os Route Handlers nunca escrevem queries do MongoDB diretamente: eles chamam as funções de domínio exportadas por `web/src/lib/repositories.ts`.

### Coleções utilizadas no banco `pizzaria_vilatrieste`

| Coleção | Chave Natural | Comportamento |
|---------|---------------|---------------|
| `store_settings` | `id: "default"` | Guarda um único documento com configurações da loja, chave Pix, modo de abertura e array `neighborhoods`. Faz seed automático na primeira leitura. |
| `menu_items` | `id` (slug, ex.: `pizza-calabresa`) | Guarda os produtos do cardápio. Se `countDocuments() === 0`, insere automaticamente os 12 itens de `INITIAL_MENU_ITEMS` (`src/lib/seed-data.ts`). |
| `orders` | `id` (UUID) e `code` (`#VT-1001`) | Guarda todos os pedidos registrados na loja online e no PDV balcão. |
| `counters` | `_id: "orders"` | Sequenciador atômico (`findOneAndUpdate` com `$inc: { seq: 1 }`) que gera códigos curtos e crescentes iniciando em `#VT-1001`. |

### Como funciona o Fallback em Memória

Toda função em `repositories.ts` verifica `const db = await getMongoDb();`. Quando `db` é `null`:

- As leituras e escritas operam sobre estruturas em memória do processo Node (`memorySettings`, `memoryMenu`, `memoryOrders` e `memoryOrderCounter`).
- Isso permite rodar demonstrações locais ou testes rápidos mesmo sem um container MongoDB ativo.
- Assim que o MongoDB está conectado (como no Docker Compose ou produção), todas as operações persistem diretamente nas coleções acima.

---

## 4. Proteção Administrativa (`x-admin-pin`)

Rotas administrativas verificam o cabeçalho HTTP `x-admin-pin` por meio da função `isAdminAuthorized()` em `src/lib/repositories.ts`:

```typescript
export function isAdminAuthorized(pin: string | null): boolean {
  const expected = process.env.ADMIN_PIN || 'vilatrieste2026';
  return Boolean(pin && pin === expected);
}
```

- Se o cabeçalho estiver ausente ou incorreto, o Route Handler interrompe a execução imediatamente e retorna `401 Unauthorized` com `{ "error": "PIN administrativo inválido." }`.
- O endpoint público `GET /api/orders/track/[code]` retorna **apenas dados não sensíveis** (`code`, `status`, `fulfillment`, `neighborhoodName`, `createdAt`, `total` e `itemsCount`), omitindo telefone e endereço completo do cliente para proteger sua privacidade.

---

## 5. Variáveis de Ambiente (`web/.env`)

| Variável | Obrigatória em Produção | Exemplo | Como é utilizada |
|----------|-------------------------|---------|------------------|
| `MONGODB_URI` | Sim | `mongodb://mongodb:27017/pizzaria_vilatrieste` | String de conexão lida em tempo de execução por `src/lib/db.ts`. No host local com Docker, use a porta `27022`. |
| `ADMIN_PIN` | Sim | `troque-por-um-pin-forte` | Segredo validado contra o cabeçalho `x-admin-pin` em todas as rotas administrativas. |
| `SEED_STORE_NAME` | Opcional | `Pizzaria Vila Trieste` | Nome inicial da marca e recebedor Pix no primeiro seed do banco. |
| `SEED_STORE_SHORT_CODE` | Opcional | `VT` | Sigla inicial exibida no selo da marca (até 3 caracteres). |
| `SEED_STORE_CITY` | Opcional | `Jarinu` | Cidade utilizada na vitrine e no campo cidade do payload Pix BR Code. |
| `SEED_STORE_NEIGHBORHOOD` | Opcional | `Vila Nova Trieste` | Bairro sede da pizzaria. |
| `SEED_STORE_ADDRESS` | Opcional | `Av. Atibaia, 3380 - Vila Nova Trieste, Jarinu - SP` | Endereço físico usado para retirada no balcão e link do Google Maps. |
| `SEED_STORE_HOURS` | Opcional | `Terça a Domingo, 18h30 às 23h30` | Texto resumo do horário exibido na loja. |
| `SEED_STORE_PHONE` | Opcional | `(11) 90000-0000` | Telefone formatado para exibição. |
| `SEED_STORE_WHATSAPP` | Opcional | `5511900000000` | Número de destino do link `https://wa.me/` no checkout (apenas dígitos com DDI `55`). |
| `SEED_PIX_KEY` | Opcional | `11900000000` | Chave Pix inicial; deve ser atualizada para uma chave bancária real em `/admin` -> `Configurações`. |

---

## 6. Testando a API pelo Terminal

Com a aplicação rodando (por exemplo, na porta `3105` via Docker Compose), você pode validar os endpoints diretamente com `curl`:

```bash
# Public health & store settings check
curl -s http://localhost:3105/api/settings | head -c 300

# Public menu catalog
curl -s http://localhost:3105/api/menu | head -c 300

# Protected orders list (requires x-admin-pin header)
curl -i http://localhost:3105/api/orders \
  -H "x-admin-pin: vilatrieste2026"

# Update store mode to open for daytime testing
curl -X PATCH http://localhost:3105/api/settings \
  -H "Content-Type: application/json" \
  -H "x-admin-pin: vilatrieste2026" \
  -d '{"manualMode":"open"}'
```
