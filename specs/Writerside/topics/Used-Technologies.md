# Tecnologias Utilizadas

Este documento apresenta cada tecnologia, biblioteca e serviço de infraestrutura presentes nos arquivos reais `web/package.json`, `web/Dockerfile` e `web/docker-compose.yml` da **Pizzaria Vila Trieste**, explicando de forma didática para desenvolvedores juniores **para que cada peça serve** e **onde ela é usada no código**.

---

## 1. Visão Resumida das Dependências (`web/package.json`)

### Dependências de Produção (`dependencies`)

| Pacote | Versão Declarada | Papel na Aplicação | Onde Encontrar no Código |
|---|---|---|---|
| `next` | `^15.3.0` | Framework full-stack React (App Router, Server Components, Route Handlers REST e build standalone) | `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/api/*`, `next.config.ts` |
| `react` | `^19.0.0` | Biblioteca principal de construção de componentes declarativos e hooks de estado | `src/components/*`, `src/app/admin/*` |
| `react-dom` | `^19.0.0` | Renderizador do React para o DOM do navegador e SSR no servidor Node.js | Gerenciado internamente pelo Next.js |
| `mongodb` | `^6.15.0` | Driver oficial Node.js para conexão e operações CRUD/atômicas no MongoDB 7 | `src/lib/db.ts`, `src/lib/repositories.ts` |
| `qrcode` | `^1.5.4` | Geração assíncrona da imagem do QR Code (Data URL PNG base64) a partir da string Pix EMVCo | `src/lib/pix.ts`, `src/components/PixQrCard.tsx` |
| `animejs` | `^4.0.0` | Biblioteca leve de animação JavaScript para entrada coreografada (`stagger`) dos elementos do Hero | `src/components/StorefrontClient.tsx` |
| `lucide-react` | `^1.90.0` | Conjunto de ícones vetoriais SVG limpos, acessíveis e com tree-shaking automático | `StorefrontClient.tsx`, `PizzaConfiguratorModal.tsx`, `PixQrCard.tsx`, `admin/*` |

### Dependências de Desenvolvimento (`devDependencies`)

| Pacote | Versão Declarada | Papel no Desenvolvimento |
|---|---|---|
| `typescript` | `^5.8.0` | Compilador e verificador estático de tipos (`npm run typecheck` -> `tsc --noEmit`) |
| `@types/node` | `^22.15.0` | Definições de tipos das APIs nativas do Node.js (`process.env`, `crypto.randomUUID`, etc.) |
| `@types/react` | `^19.0.0` | Definições de tipos do React 19 (JSX, eventos de formulário, refs de `HTMLDialogElement`) |
| `@types/react-dom` | `^19.0.0` | Definições de tipos do React DOM |
| `@types/qrcode` | `^1.5.6` | Definições de tipos para `QRCode.toDataURL` e opções de nível de correção de erro |

---

## 2. Infraestrutura e Contêineres (`docker-compose.yml` e `Dockerfile`)

| Componente | Imagem / Base | Porta Exposta | Função na Arquitetura |
|---|---|---|---|
| **Banco de Dados (`mongodb`)** | `mongo:7` (`vilatrieste-mongodb`) | `127.0.0.1:27022:27017` | Armazena o banco `pizzaria_vilatrieste` com persistência em disco no volume Docker `mongo_data` e verificação de saúde via `mongosh` (`db.adminCommand('ping').ok`) |
| **Aplicação Web (`web-next`)** | `node:24-alpine` (`vilatrieste-web-next`) | `3105:3000` | Executa o servidor standalone do Next.js em modo `production` sob usuário sem privilégios (`nextjs`), aguardando o MongoDB ficar saudável (`service_healthy`) |

---

## 3. Explicação Didática por Camada (Guia para Devs Juniores)

### 3.1 Next.js 15 (App Router) + React 19
No modelo tradicional de desenvolvimento web, você costumava criar dois projetos separados: um para a tela (React) e outro para o servidor (Express). No **Next.js 15 App Router**, ambos convivem de forma organizada dentro de `src/app/`:
- Arquivos `page.tsx` sem `'use client'` no topo (como `src/app/page.tsx`) rodam **exclusivamente no servidor**. Eles buscam o cardápio direto no MongoDB e já entregam o HTML pronto para o celular do cliente.
- Componentes com `'use client'` no topo (como `StorefrontClient.tsx` e `CartDrawer.tsx`) cuidam da interatividade no navegador (cliques, filtros, sacola em `localStorage`, modais).
- Arquivos `route.ts` dentro de `src/app/api/` funcionam como endpoints REST (`GET`, `POST`, `PATCH`, `DELETE`) retornando JSON via `NextResponse.json()`.

### 3.2 Driver Nativo `mongodb` vs. Mongoose
Em vez de usar o Mongoose (um ODM que exige criar Schemas duplicados além das interfaces TypeScript), este projeto usa o **driver oficial `mongodb`** com tipos genéricos do próprio TypeScript:

```typescript
const col = db.collection<MenuItem>('menu_items');
const docs = await col.find({}, { projection: { _id: 0 } }).toArray();
```

Isso traz três vantagens diretas:
1. Você mantém os tipos em um único lugar (`src/lib/types.ts`).
2. Menos código boilerplate e menor consumo de memória.
3. Projeção `{ _id: 0 }` evita erros de serialização do `ObjectId` do MongoDB ao passar dados de Server Components para Client Components no Next.js.

### 3.3 `qrcode` e Pagamentos Pix
O pacote `qrcode` não sabe o que é um Pix — ele apenas transforma qualquer texto em uma imagem QR Code. O segredo está na combinação entre `src/lib/pix.ts` (que monta a string oficial `00020126...6304XXXX` seguindo o manual do Banco Central) e `QRCode.toDataURL()`, que converte essa string em uma imagem PNG embutida (`data:image/png;base64,...`) pronta para ser escaneada pela câmera de qualquer aplicativo bancário.

### 3.4 `animejs` (v4) com Acessibilidade
Usamos `animejs` com a função `animate` e `stagger(70)` em `StorefrontClient.tsx` para fazer os textos e o card principal do Hero aparecerem suavemente em cascata quando a página abre. Repare na primeira linha do `useEffect`:

```typescript
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
```

Sempre que adicionar uma nova animação, mantenha essa verificação: ela garante que pessoas sensíveis a movimento na tela não sintam desconforto visual.

### 3.5 `lucide-react` e APIs Nativas do Navegador
Para manter o projeto enxuto e rápido, evitamos instalar pacotes extras quando o próprio navegador moderno já oferece uma API nativa robusta:
- **Modais de confirmação e login rápido:** Usam a tag HTML nativa `<dialog>` (`showModal()` e `close()`), sem bibliotecas pesadas de modal.
- **Alerta sonoro de novo pedido no KDS:** Usa a **Web Audio API** nativa (`window.AudioContext` sintetizando notas de `660Hz` e `880Hz`), sem precisar carregar arquivos `.mp3`.
- **Impressão térmica de comanda 80mm e Exportação CSV:** Usam `window.open()` + `window.print()` e `Blob` (`text/csv;charset=utf-8;`) nativos do navegador.

---

## 4. Scripts NPM Disponíveis em `web/`

| Comando | Ação Executada | Quando Usar |
|---|---|---|
| `npm run dev` | Inicia `next dev` com recarregamento instantâneo (Hot Reload) na porta `3000` | Durante o desenvolvimento diário na sua máquina |
| `npm run typecheck` | Executa `tsc --noEmit` para validar todos os tipos TypeScript sem gerar arquivos | Antes de qualquer commit ou pull request |
| `npm run build` | Compila a aplicação otimizada de produção em `.next/standalone` | Para validar o build final ou dentro do `Dockerfile` |
| `npm run start` | Inicia o servidor de produção padrão do Next.js | Testes locais pós-build fora do Docker |
