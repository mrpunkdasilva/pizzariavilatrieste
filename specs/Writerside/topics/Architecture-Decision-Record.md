# Registros de Decisão Arquitetural (ADR)

Um **Architecture Decision Record (ADR)** documenta uma escolha técnica importante feita no projeto, explicando o **contexto** do problema, a **decisão** tomada e as **consequências** (positivas e trade-offs).

Para desenvolvedores juniores, ler os ADRs evita a dúvida comum de *"por que isso foi feito assim e não com outra biblioteca?"*. Abaixo estão os 6 ADRs fundamentais da plataforma **Pizzaria Vila Trieste**.

---

## ADR-001: Arquitetura Full-Stack Unificada em Next.js 15 App Router

- **Status:** Aceito e Implementado
- **Arquivos relacionados:** `web/next.config.ts`, `web/src/app/page.tsx`, `web/src/app/api/*`, `web/Dockerfile`

### Contexto
Uma pizzaria local precisa simultaneamente de:
1. Uma vitrine pública rápida e amigável a mecanismos de busca (SEO local em Jarinu - SP).
2. Uma API backend capaz de persistir pedidos, gerar códigos sequenciais, validar horário de funcionamento e autenticar o painel KDS/PDV.

Manter dois repositórios separados (por exemplo, um frontend SPA separado de uma API Node/NestJS independente) dobraria o consumo de memória RAM na VPS, exigiria configuração de CORS, duplicaria tipos TypeScript e tornaria o deploy mais caro e complexo para um negócio local.

### Decisão
Adotar **Next.js 15 (App Router)** com **React 19** e `output: 'standalone'` como monólito full-stack em um único processo Node.js:
- Páginas públicas (`/`) usam **React Server Components** (`export const dynamic = 'force-dynamic'`) buscando dados diretamente dos repositórios no servidor sem latência HTTP extra.
- Operações de escrita e polling do KDS usam **Route Handlers** nativos em `src/app/api/*` (`menu`, `orders`, `settings`).
- Interfaces de domínio em `src/lib/types.ts` são compartilhadas diretamente entre backend e frontend.

### Consequências
- **Positivas:** Deploy único em um só contêiner (`vilatrieste-web-next`), zero problemas de CORS, menor custo de hospedagem e máxima produtividade para desenvolvedores juniores.
- **Trade-offs:** O servidor Next.js precisa rodar como processo Node contínuo (contêiner Docker ou VPS), não podendo ser hospedado apenas como pasta de arquivos HTML puramente estáticos.

---

## ADR-002: MongoDB 7 com Auto-Seed e Fallback Transparente em Memória

- **Status:** Aceito e Implementado
- **Arquivos relacionados:** `web/src/lib/db.ts`, `web/src/lib/repositories.ts`, `web/src/lib/seed-data.ts`, `web/docker-compose.yml`

### Contexto
Itens de pizzaria possuem estrutura flexível e aninhada: um pedido contém um array de `CartItem`, onde pizzas possuem tamanho, segundo sabor opcional (`secondFlavorId`), borda e array de `ExtraOption`, enquanto bebidas não possuem esses campos. Além disso, durante o desenvolvimento local ou demonstrações rápidas sem Docker, exigir um banco configurado antes do primeiro `npm run dev` cria atrito desnecessário.

### Decisão
1. Utilizar o **MongoDB 7** (`mongo:7`) acessado diretamente pelo driver oficial `mongodb` (sem camada pesada de ORM/ODM), armazenando `menu_items`, `orders`, `counters` e `store_settings`.
2. Configurar timeouts curtos de conexão (`serverSelectionTimeoutMS: 2500`, `connectTimeoutMS: 2500`) em `src/lib/db.ts` com cache da conexão em `globalThis.__mongoClientPromise`.
3. Implementar **Auto-Seed** na primeira leitura: se `menu_items` ou `store_settings` estiverem vazias no MongoDB, o repositório popula automaticamente os 12 produtos iniciais e as configurações da loja.
4. Implementar **Fallback em Memória** em todas as funções de `src/lib/repositories.ts`: se `MONGODB_URI` estiver ausente ou o MongoDB estiver inacessível, o sistema opera normalmente sobre arrays em memória (`memoryMenu`, `memoryOrders`, `memorySettings`).

### Consequências
- **Positivas:** Desenvolvedores juniores podem clonar o projeto e rodar `npm run dev` imediatamente mesmo sem MongoDB instalado; em produção com Docker, documentos JSON são gravados sem impedância objeto-relacional e com numeração atômica (`findOneAndUpdate` + `$inc`).
- **Trade-offs:** Dados gravados durante o modo de fallback em memória são efêmeros e se perdem ao reiniciar o processo Node.js (em produção, o `docker-compose.yml` garante `depends_on: mongodb: condition: service_healthy` e volume `mongo_data`).

---

## ADR-003: Design System em CSS Puro com Espaço OKLCH e Lei Áurea (`φ = 1.618`)

- **Status:** Aceito e Implementado
- **Arquivos relacionados:** `web/src/app/globals.css`, `web/src/components/NativeDialog.tsx`, `web/src/components/MenuMedia.tsx`

### Contexto
Bibliotecas pesadas de componentes e frameworks CSS utilitários ou CSS-in-JS frequentemente inflacionam o bundle ou geram interfaces genéricas. Ao mesmo tempo, o cardápio precisa transmitir identidade artesanal italiana, garantir contraste rigoroso WCAG 2.2 AA e funcionar de telas de `360px` até televisores/monitores KDS de `1536px+`.

### Decisão
Construir um **Design System próprio em CSS puro** centralizado em `src/app/globals.css` baseado em:
- **Lei Áurea (`--phi: 1.618` e `--phi-sqrt: 1.272`)** para escala modular de espaçamentos e proporções de colunas.
- **Paleta perceptual OKLCH** (`@supports (color: oklch(...))`) derivada por rotações do ângulo áureo (`137.508°`: vermelho forno `27°`, verde manjericão/WhatsApp `152°`, dourado massa `82°`) com fallbacks hexadecimais seguros.
- Uso de **HTML semântico nativo**, incluindo o elemento `<dialog>` encapsulado em `NativeDialog.tsx` e `<picture>` com shimmer `.media-skeleton` em `MenuMedia.tsx`.

### Consequências
- **Positivas:** Zero dependências externas de CSS, bundle mínimo, leitura clara de classes semânticas (`.menu-card`, `.kds-board`, `.pdv-layout`) e acessibilidade nativa de foco e tecla `Escape`.
- **Trade-offs:** Novos componentes visuais devem reutilizar ou estender as classes e variáveis CSS de `globals.css` em vez de instalar bibliotecas prontas de terceiros.

---

## ADR-004: Pagamento Pix Estático BR Code EMVCo Gerado Localmente (Sem Gateway)

- **Status:** Aceito e Implementado
- **Arquivos relacionados:** `web/src/lib/pix.ts`, `web/src/components/PixQrCard.tsx`

### Contexto
Integrar um PSP ou gateway de pagamento para Pix dinâmico exige credenciamento de CNPJ via API bancária, gerenciamento de certificados mTLS/webhooks e cobrança de tarifa por transação (tipicamente 0,8% a 1,99%). Para uma pizzaria de bairro cujo atendimento já converge no WhatsApp ou presencialmente no balcão, essa tarifa reduz a margem sem necessidade crítica.

### Decisão
Implementar um gerador próprio do padrão **BR Code estático (EMVCo)** do Banco Central em `src/lib/pix.ts`:
- Normaliza automaticamente chaves de telefone (`+55`), CPF (validando dígitos verificadores), CNPJ, e-mail e EVP.
- Embute o **valor exato do pedido** (campo EMV `54`) e o **código do pedido no `TXID`** (campo EMV `62.05`, ex.: `VT1001`).
- Calcula o checksum obrigatório **`CRC16-CCITT`** (campo `6304`) e renderiza o Data URL da imagem via pacote `qrcode`.

### Consequências
- **Positivas:** Taxa **R$ 0,00** por venda (100% do valor cai direto na conta da pizzaria), funcionamento offline/instantâneo sem latência de API externa e cliente não corre risco de digitar o valor errado no aplicativo do banco.
- **Trade-offs:** Por ser Pix estático sem webhook bancário, a confirmação de liquidação continua sendo visual (comprovante no WhatsApp ou conferência rápida no app do banco da loja), modelo já natural na rotina da pizzaria.

---

## ADR-005: Identificação Sem Senha para Clientes e Autenticação por PIN para Operação

- **Status:** Aceito e Implementado
- **Arquivos relacionados:** `web/src/components/StorefrontClient.tsx`, `web/src/app/admin/page.tsx`, `web/src/lib/repositories.ts`

### Contexto
1. **Lado do cliente:** Exigir cadastro com e-mail, senha e confirmação de código para pedir uma pizza no celular derruba drasticamente a taxa de conversão.
2. **Lado da operação (cozinha e balcão):** Em uma cozinha movimentada com tablet/computador compartilhado pela equipe do turno, logins individuais complexos atrasam a operação, mas as rotas de pedidos e preços precisam estar protegidas contra acesso público.

### Decisão
- **Para clientes (estilo Anota AI):** Adotar identificação rápida sem senha baseada apenas em `Nome` e `WhatsApp`, armazenada localmente no navegador do próprio cliente (`localStorage` sob `vilatrieste_customer_v1`), sem expor dados de outros clientes no servidor.
- **Para administração, KDS e PDV:** Proteger as APIs sensíveis via cabeçalho HTTP `x-admin-pin` comparado no servidor contra `process.env.ADMIN_PIN` (`isAdminAuthorized`), permitindo persistência opcional no dispositivo da loja (`vilatrieste_admin_pin`).

### Consequências
- **Positivas:** Fricção zero na compra recorrente do cliente e login rápido em 2 segundos no terminal do KDS/PDV da pizzaria.
- **Trade-offs:** Não há trilha de auditoria individualizada por funcionário (todos os operadores do turno utilizam o PIN da loja); em caso de troca de equipe, basta alterar `ADMIN_PIN` no `.env` e reiniciar o contêiner web.

---

## ADR-006: Separação entre `.env` (Infraestrutura e Seed) e `StoreSettings` (Configuração Viva no Banco)

- **Status:** Aceito e Implementado
- **Arquivos relacionados:** `web/.env.example`, `web/src/lib/seed-data.ts`, `web/src/lib/repositories.ts`

### Contexto
Se informações comerciais como chave Pix, número de WhatsApp, mensagem de loja fechada ou taxas de entrega ficassem presas exclusivamente em variáveis de ambiente (`.env`), qualquer mudança operacional exigiria acesso SSH ao servidor e rebuild/restart do contêiner Docker.

### Decisão
Separar rigorosamente as configurações em dois níveis:
1. **Infraestrutura e Segredos (`.env`):** Apenas `MONGODB_URI` e `ADMIN_PIN` são lidos continuamente em tempo de execução. As variáveis `SEED_STORE_*` e `SEED_PIX_KEY` servem exclusivamente como **valores iniciais** no primeiro boot quando o banco está vazio.
2. **Configurações Comerciais Vivas (`store_settings` no MongoDB):** Assim que a coleção `store_settings` é inicializada (`id: 'default'`), o banco torna-se a fonte única da verdade para nome da loja, sigla, endereço, horário, modo manual (`auto`/`open`/`closed`), WhatsApp, chave Pix e lista de bairros/taxas, editáveis a qualquer momento pela interface `/admin -> Configurações`.

### Consequências
- **Positivas:** Autonomia total para o dono da pizzaria operar o negócio pelo navegador, mantendo credenciais técnicas protegidas no servidor.
- **Trade-offs:** Alterar uma variável `SEED_*` no `.env` após o banco já ter sido populado não sobrescreve os dados existentes (comportamento intencional para nunca apagar edições feitas pelo lojista no painel).
