# US-001: Configuração Full-Stack Next.js 15, MongoDB 7 e Docker

## Metadados

| Campo | Valor |
|-------|-------|
| **ID** | `US-001` |
| **Marco** | [M1 Fundação e Infraestrutura](Milestones.md) |
| **Épico** | [EPIC-01 Fundação Full-Stack & Design System](Epics.md) |
| **Prioridade** | `priority:p1` |
| **Story Points** | `5` |
| **Status** | `Concluído` |
| **Labels** | `type:feat`, `area:api-mongodb`, `priority:p1` |
| **Escopo** | Setup da aplicação Next.js 15 com React 19, conexão singleton ao MongoDB 7, camada de repositório com seed automático/fallback em memória e containers Docker. |

## História de Usuário

**Como** desenvolvedor responsável pela plataforma da Pizzaria Vila Trieste,
**Quero** uma arquitetura unificada em Next.js 15 conectada ao MongoDB 7 e empacotada com Docker Compose,
**Para que** o cardápio online, as APIs de pedidos e o painel da cozinha rodem de forma confiável em produção e também funcionem instantaneamente em ambiente local, mesmo sem banco externo configurado.

## Critérios de Aceitação

- [x] O projeto `pizzaria-vilatrieste-next` utiliza Next.js `^15.3.0`, React `^19.0.0`, driver oficial `mongodb` `^6.15.0` e TypeScript `^5.8.0` configurados em `web/package.json`.
- [x] A conexão com o banco em `src/lib/db.ts` reutiliza uma única instância global (`globalForMongo.__mongoClientPromise`) com timeouts curtos (`serverSelectionTimeoutMS: 2500` e `connectTimeoutMS: 2500`).
- [x] Quando `MONGODB_URI` não está definida ou o banco está inacessível, `getMongoDb()` captura o erro com segurança e retorna `null`, ativando o fallback transparente em memória em `src/lib/repositories.ts`.
- [x] Na primeira leitura com banco vazio (`count === 0` em `menu_items` ou ausência do documento `id: 'default'` em `store_settings`), o sistema popula automaticamente os dados iniciais definidos em `src/lib/seed-data.ts`.
- [x] O `web/Dockerfile` realiza build multi-stage (`deps`, `builder`, `runner`) em `node:24-alpine`, rodando como usuário não-root `nextjs` (UID `1001`) sobre o artefato `.next/standalone`.
- [x] O `web/docker-compose.yml` sobe os serviços `vilatrieste-mongodb` (`mongo:7` mapeado em `127.0.0.1:27022:27017` com healthcheck via `mongosh`) e `vilatrieste-web-next` (exposto em `3105:3000` aguardando `service_healthy`).

## Definição de Pronto (DoD)

- [x] `npm run typecheck` e `npm run build` executam sem erros no diretório `web/`.
- [x] Modelos de domínio fortemente tipados centralizados em `src/lib/types.ts` (`MenuItem`, `OrderRecord`, `StoreSettings`, `CartItem`, `NeighborhoodFee`).
- [x] Subida validada via `docker compose up -d --build` com persistência em volume nomeado `mongo_data`.

## Tarefas Técnicas e Arquivos Relacionados

### Arquivos Implementados

- `web/package.json`: scripts `dev`, `build`, `start`, `typecheck` e dependências principais (`next`, `react`, `mongodb`, `qrcode`, `lucide-react`, `animejs`).
- `web/Dockerfile`: imagem otimizada de produção em 3 estágios com `node server.js`.
- `web/docker-compose.yml`: orquestração do banco `mongo:7` e do container `web-next`.
- `web/src/lib/types.ts`: contratos TypeScript compartilhados entre frontend e Route Handlers.
- `web/src/lib/db.ts`: singleton resiliente de conexão com o MongoDB.
- `web/src/lib/seed-data.ts`: catálogo inicial de pizzas e bebidas, tamanhos, bordas, adicionais e bairros de Jarinu.
- `web/src/lib/repositories.ts`: operações de leitura e escrita para `store_settings`, `menu_items`, `orders` e `counters`.

### Exemplo Real da Conexão Resiliente (`src/lib/db.ts`)

Para evitar esgotamento de conexões durante o *Hot Reload* do desenvolvimento e impedir travamentos caso o MongoDB não esteja rodando localmente, o cliente é armazenado em `globalThis`:

```ts
import { MongoClient, type Db } from 'mongodb';

const globalForMongo = globalThis as typeof globalThis & {
  __mongoClientPromise?: Promise<MongoClient>;
};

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
