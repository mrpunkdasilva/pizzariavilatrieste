# Requisitos de Engenharia de Software

Este documento especifica formalmente os **Requisitos Funcionais (`RF-001` a `RF-020`)** e os **Requisitos Não Funcionais (`RNF-001` a `RNF-010`)** implementados na plataforma **Pizzaria Vila Trieste**.

> **Dica para desenvolvedores juniores:** Requisitos Funcionais descrevem **comportamentos e funcionalidades** que o usuário executa no sistema. Já os Requisitos Não Funcionais definem **qualidades técnicas obrigatórias** — como velocidade, acessibilidade, segurança, responsividade e tolerância a falhas.

---

## 1. Requisitos Funcionais (`RF-001` a `RF-020`)

### Vitrine Pública e Catálogo (`/`)

| Código | Título | Descrição Técnica e Critério de Aceitação |Módulo Principal |
|---|---|---|---|
| **RF-001** | Exibição Dinâmica do Cardápio e Destaques | Carregar no servidor os itens de `menu_items` e configurações de `store_settings`, exibindo a seção Hero com as 3 primeiras pizzas em destaque e a grade completa do cardápio. | `src/app/page.tsx`, `StorefrontClient.tsx` |
| **RF-002** | Indicador de Loja Aberta ou Fechada ao Vivo | Calcular o status da operação no fuso `America/Sao_Paulo` (terça a domingo, 18h30 às 23h30 no modo `auto`, ou respeitando `open`/`closed`) e exibir selos visuais e banner informativo quando fechada. | `src/lib/store-hours.ts`, `StoreStatusBadge.tsx` |
| **RF-003** | Filtragem, Busca Textual e Ordenação | Permitir filtrar o catálogo por categoria (`Todos`, `Tradicionais`, `Especiais`, `Doces`, `Bebidas`), alternar `"Apenas disponíveis"`, buscar por texto livre em nome/descrição e ordenar por destaques, menor preço, maior preço ou ordem alfabética (`pt-BR`). | `StorefrontClient.tsx` |
| **RF-004** | Montador de Pizza e Meio a Meio | Abrir modal configurador para qualquer pizza disponível permitindo selecionar tamanho (`Broto 0.70`, `Média 0.85`, `Grande 1.00`), modalidade `Inteira` ou `Meio a Meio` (calculada pelo maior valor), borda recheada, múltiplos extras, observação do item e quantidade. | `PizzaConfiguratorModal.tsx` |
| **RF-005** | Adição Rápida de Bebidas e Contadores na Grade | Permitir adicionar itens da categoria `bebidas` com 1 clique direto do card e exibir nos cards do cardápio um selo verde indicando quantas unidades daquele produto já estão na sacola (`"X na sacola"`). | `StorefrontClient.tsx` |
| **RF-006** | Identificação Rápida Sem Senha para Clientes | Oferecer diálogo nativo (`<dialog>`) onde o cliente informa apenas nome e WhatsApp uma vez, persistindo o perfil em `localStorage` (`vilatrieste_customer_v1`) e pré-preenchendo os próximos checkouts. | `StorefrontClient.tsx`, `CartDrawer.tsx` |

### Sacola, Pagamento Pix, WhatsApp e Rastreamento

| Código | Título | Descrição Técnica e Critério de Aceitação | Módulo Principal |
|---|---|---|---|
| **RF-007** | Sacola Persistente e Barra Flutuante Mobile | Manter os itens adicionados sincronizados em `localStorage` (`vilatrieste_cart_v1`), permitindo alterar quantidades (`+` / `-`), remover itens quando `qty === 0` e exibir barra inferior rápida em dispositivos móveis. | `StorefrontClient.tsx`, `CartDrawer.tsx` |
| **RF-008** | Cálculo de Entrega por Bairro ou Retirada | Permitir alternar entre `Entrega` (selecionando bairro de Jarinu com soma automática da respectiva taxa e validação obrigatória de endereço) e `Retirada no balcão` (frete grátis e endereço da loja automático). | `CartDrawer.tsx`, `POST /api/orders` |
| **RF-009** | Seleção de Pagamento e Controle de Troco | Oferecer meios de pagamento `Pix`, `Cartão na entrega` e `Dinheiro`; quando `Dinheiro` for selecionado, exibir campo opcional `"Troco para quanto?"` incluído na comanda e na mensagem WhatsApp. | `CartDrawer.tsx` |
| **RF-010** | Geração de QR Code Pix BR Code EMVCo | Ao confirmar um pedido com pagamento `Pix` (no checkout online, no PDV ou na página de detalhes), gerar localmente o payload EMVCo estático com valor exato, `TXID` do pedido, checksum `CRC16-CCITT`, imagem QR Code e botão `"Copiar Pix Copia e Cola"`. | `src/lib/pix.ts`, `PixQrCard.tsx` |
| **RF-011** | Registro do Pedido e Disparo Estruturado WhatsApp | Persistir o pedido via `POST /api/orders` gerando código sequencial `#VT-XXXX`, limpar a sacola, abrir automaticamente `https://wa.me/` com o resumo formatado e disponibilizar botão de cópia manual caso o navegador bloqueie pop-ups. | `CartDrawer.tsx`, `src/app/api/orders/route.ts` |
| **RF-012** | Acompanhamento Público de Status por Código | Permitir que o cliente digite seu código (com ou sem `#`, ex.: `VT-1001` ou `#VT-1001`) na seção `#acompanhar` e visualize o status atual, modalidade, bairro, quantidade de itens e total via `GET /api/orders/track/[code]`. | `StorefrontClient.tsx`, `track/[code]/route.ts` |

### Painel Administrativo, KDS, PDV e Gestão (`/admin`)

| Código | Título | Descrição Técnica e Critério de Aceitação | Módulo Principal |
|---|---|---|---|
| **RF-013** | Autenticação Administrativa por PIN | Proteger todas as rotas administrativas de leitura sensível e escrita (`GET /api/orders`, `GET/PATCH /api/orders/[id]`, `POST/PATCH/DELETE /api/menu*`, `PATCH /api/settings`) exigindo o cabeçalho `x-admin-pin`, com opção de manter sessão no navegador (`vilatrieste_admin_pin`). | `src/lib/repositories.ts`, `src/app/admin/page.tsx` |
| **RF-014** | Controle Manual de Abertura e Fechamento da Loja | Permitir que o operador alterne em 1 clique na barra lateral do painel entre `Automático`, `Abrir loja` (`open`) e `Fechar loja` (`closed`), refletindo imediatamente na vitrine e na API de pedidos. | `src/app/admin/page.tsx`, `PATCH /api/settings` |
| **RF-015** | Quadro KDS em Tempo Real com Alerta Sonoro | Organizar os pedidos ativos em três colunas (`Novos pedidos`, `No forno / Preparo`, `Em rota / Balcão`), atualizar automaticamente a cada 15 segundos e tocar sinal sonoro sintetizado via `AudioContext` sempre que entrar um novo pedido (com botão de mudo). | `src/app/admin/page.tsx` |
| **RF-016** | Histórico, Busca e Página de Detalhes do Pedido | Disponibilizar tabela completa de pedidos com filtro por status e busca textual (código, cliente, bairro, endereço), além de rota dedicada `/admin/pedidos/[id]` para auditoria, troca de status e exibição do QR Code Pix. | `admin/page.tsx`, `admin/pedidos/[id]/page.tsx` |
| **RF-017** | Impressão Térmica de Comanda (80mm) | Gerar janela de impressão limpa em fonte monoespaçada com largura calibrada para bobinas térmicas de 80mm (`300px` úteis) contendo cabeçalho, código `#VT-XXXX`, itens detalhados, observações, totais, pagamento/troco e acionamento automático de `window.print()`. | `admin/page.tsx`, `admin/balcao/page.tsx`, `admin/pedidos/[id]/page.tsx` |
| **RF-018** | PDV Dedicado para Balcão e Telefone | Fornecer em `/admin/balcao` um lançador ergonômico dividido em catálogo rápido à esquerda e comanda viva à direita, reutilizando o montador Meio a Meio, permitindo lançar na cozinha com ou sem impressão imediata e exibir QR Code Pix no balcão. | `src/app/admin/balcao/page.tsx` |
| **RF-019** | Fechamento de Caixa e Exportação CSV | Calcular em tempo real na visão `Caixa` o faturamento válido (excluindo cancelados), ticket médio, total separado por `Pix`, `Cartão` e `Dinheiro`, soma de taxas de entrega para acerto de motoboys e download de arquivo `.csv` separado por `;`. | `src/app/admin/page.tsx` |
| **RF-020** | CRUD de Cardápio e Configurações Dinâmicas | Permitir criar, editar, alterar preço rápido, pausar/ativar disponibilidade e excluir itens do cardápio (com confirmação via `NativeDialog`), além de editar nome da marca, sigla, endereço, horário, WhatsApp, chave Pix e tabela de bairros/taxas de Jarinu. | `src/app/admin/page.tsx`, `/api/menu*`, `/api/settings` |

---

## 2. Requisitos Não Funcionais (`RNF-001` a `RNF-010`)

| Código | Categoria | Requisito e Meta Verificável | Como é Garantido no Código |
|---|---|---|---|
| **RNF-001** | **Acessibilidade (WCAG 2.2 AA)** | Conformidade com WCAG 2.2 Nível AA: contraste mínimo `>= 4.5:1` em textos, alvos de toque `>= 44x44px` em controles principais (2.5.8), foco nunca encoberto pelo header sticky via `scroll-padding-top: 84px` (2.4.11), `.skip-link`, `<dialog>` nativo, `aria-live="polite"` e `aria-invalid` + `aria-describedby`. | `src/app/globals.css`, `src/app/layout.tsx`, `NativeDialog.tsx`, `CartDrawer.tsx` |
| **RNF-002** | **Conforto Vestibular (`prefers-reduced-motion`)** | Usuários com preferência de redução de movimento no sistema operacional não devem sofrer animações de entrada, shimmer contínuo ou rolagem animada. | Verificação `window.matchMedia('(prefers-reduced-motion: reduce)')` antes do `animejs` e media query em `globals.css` |
| **RNF-003** | **Core Web Vitals — LCP (`<= 2.5s`)** | Pintura rápida do elemento principal da vitrine em redes móveis 4G. | Renderização inicial via React Server Component (`src/app/page.tsx`) + `<link rel="preload" as="image" href="/images/hero-pizza.webp" fetchPriority="high">` em `layout.tsx` |
| **RNF-004** | **Core Web Vitals — CLS (`<= 0.05`)** | Zero deslocamento inesperado de layout durante o carregamento das fotos das pizzas e fontes web. | Componente `MenuMedia.tsx` com `width`, `height`, `aspect-ratio: 4 / 3` fixo em `.media-skeleton` e Google Fonts com `display=swap` |
| **RNF-005** | **Core Web Vitals — INP (`<= 200ms`)** | Resposta visual imediata em cliques de filtro, busca textual, abertura do montador e alteração de quantidades na sacola. | Filtragem e cálculo de preços executados em memória no cliente (`useMemo`) sem round-trip de rede a cada clique |
| **RNF-006** | **Responsividade Ampla (`360px` a `>1536px`)** | Layouts fluidos sem barra de rolagem horizontal desde smartphones compactos (`360px`, modal em estilo bottom-sheet `< 600px`) até monitores ultrawide de operação KDS/PDV (`1280px` e `1536px+`). | CSS Grid adaptativo (`auto-fill`/`minmax`) e media queries progressivas em `src/app/globals.css` |
| **RNF-007** | **Resiliência e Fallback em Memória** | A aplicação não pode cair nem exibir erro 500 ao cliente caso o MongoDB esteja temporariamente indisponível ou sem `MONGODB_URI` em ambiente de desenvolvimento/demonstração. | `getMongoDb()` com `serverSelectionTimeoutMS: 2500` retornando `null` e fallback transparente para estruturas em memória em `src/lib/repositories.ts` |
| **RNF-008** | **Segurança Administrativa e Segredos** | Rotas mutáveis e dados pessoais de pedidos nunca ficam expostos publicamente; segredos de conexão e PIN mestre nunca são hardcoded para produção. | Validação `isAdminAuthorized(request.headers.get('x-admin-pin'))` no servidor, variáveis isoladas em `.env` e endpoint público `/api/orders/track/[code]` sanitizado (sem expor endereço nem telefone do cliente) |
| **RNF-009** | **Portabilidade e Isolamento em Contêineres** | Build reproduzível e leve pronto para execução em qualquer host Linux com Docker. | Next.js configurado com `output: 'standalone'`, `Dockerfile` multi-stage em `node:24-alpine` rodando com usuário não-root (`nextjs:nodejs`, UID `1001`) e `docker-compose.yml` com `healthcheck` no `mongo:7` |
| **RNF-010** | **Segurança de Tipos Ponta a Ponta** | Zero uso implícito de `any` entre banco de dados, rotas HTTP e interface React. | TypeScript `^5.8.0` em modo `strict: true` compartilhando interfaces únicas definidas em `src/lib/types.ts` |
