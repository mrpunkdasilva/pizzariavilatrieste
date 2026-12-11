# 4Ps da Engenharia de Software

Este documento aplica o framework clássico dos **4Ps da Engenharia de Software** (Pressman) — **Produto, Processo, Pessoas e Projeto** — à plataforma completa da **Pizzaria Vila Trieste**, localizada no bairro Vila Nova Trieste em Jarinu - SP.

> **Nota para desenvolvedores juniores:** Os 4Ps ajudam a enxergar que um software de sucesso não depende apenas de código. Precisamos saber **o que** estamos construindo (Produto), **como** construímos e testamos (Processo), **quem** opera e usa o sistema (Pessoas) e **como gerenciamos** escopo, prazos, custos e riscos (Projeto).

---

## P1 — Produto (O Que Construímos)

### 1.1 Visão do Produto

> "O morador de Jarinu acessa o cardápio online da Pizzaria Vila Trieste pelo celular, monta sua pizza inteira ou meio a meio com cálculo exato de borda e entrega por bairro, paga via QR Code Pix instantâneo e envia o pedido estruturado para o WhatsApp da loja em menos de 1 minuto — enquanto a cozinha acompanha tudo ao vivo no KDS, sem pagar comissões para aplicativos terceiros."

### 1.2 Objetivos de Negócio

| Código | Objetivo Estratégico | Indicador de Sucesso |
|---|---|---|
| **G1** | Eliminar taxas de comissão (12% a 27%) em pedidos recorrentes do bairro | Volume de pedidos registrados diretamente na plataforma (`/api/orders`) |
| **G2** | Acabar com erros de anotação e gargalos de WhatsApp entre 18h30 e 23h30 | 100% dos pedidos chegando com código `#VT-XXXX`, sabores, borda, troco e endereço validados |
| **G3** | Profissionalizar a operação de cozinha, balcão e caixa | Uso diário do KDS (`/admin`), PDV (`/admin/balcao`), impressão térmica e fechamento CSV |
| **G4** | Garantir autonomia total ao dono da pizzaria | Alteração de preços, itens esgotados, chave Pix, taxas de bairro e abertura/fechamento sem editar código |

### 1.3 Perfis de Usuário

| Persona | Papel no Sistema | Necessidade Principal |
|---|---|---|
| **Cliente Final (Morador de Jarinu)** | Comprador na vitrine (`/`) | Ver cardápio rápido no celular, personalizar pizza meio a meio, pagar no Pix e acompanhar o status |
| **Pizzaiolo / Cozinha** | Operador do KDS (`/admin`) | Visualizar fila clara por etapa (`Novo`, `Em preparo`, `Saiu p/ entrega`), ouvir alerta sonoro e ler observações |
| **Atendente de Balcão e Telefone** | Operador do PDV (`/admin/balcao`) | Lançar pedidos presenciais ou por telefone em poucos cliques e imprimir a comanda térmica de 80mm |
| **Proprietário / Gestor** | Administrador (`/admin`) | Pausar sabores esgotados, reajustar preços/taxas por bairro, abrir/fechar a loja e exportar o caixa em CSV |

### 1.4 Escopo Completo Entregue

1. **Vitrine e Cardápio Online (`/`):** Server Component inicial hidratando `StorefrontClient.tsx`, com status da loja ao vivo, busca, filtros por categoria e disponibilidade, ordenação e login rápido sem senha estilo Anota AI.
2. **Montador de Pizzas (`PizzaConfiguratorModal.tsx`):** Escolha de tamanho (`Broto`, `Média`, `Grande`), opção inteira ou meio a meio (preço pelo maior sabor), bordas recheadas, adicionais extras e observação individual.
3. **Sacola, Pix BR Code e WhatsApp (`CartDrawer.tsx` + `PixQrCard.tsx`):** Cálculo de frete por bairro de Jarinu, criação de pedido persistido com código sequencial (`#VT-1001`), geração de QR Code Pix estático EMVCo com valor exato e disparo para `https://wa.me/`.
4. **Rastreamento Público (`#acompanhar`):** Consulta instantânea de status via `GET /api/orders/track/[code]`.
5. **Painel Administrativo e KDS (`/admin`):** Autenticação via PIN (`x-admin-pin`), quadro KDS em 3 colunas com polling de 15s e aviso sonoro, histórico filtrável, fechamento de caixa com exportação CSV, CRUD completo do cardápio e configurações dinâmicas da loja.
6. **PDV Balcão e Detalhes (`/admin/balcao` e `/admin/pedidos/[id]`):** Tela dedicada para lançamento rápido de pedidos de balcão/telefone e página individual de auditoria e impressão de comanda.

**Contrato real da mensagem gerada para o WhatsApp:**

```text
Olá! Gostaria de fazer o pedido *#VT-1001* na *Pizzaria Vila Trieste*:

• 1x 1/2 Calabresa Artesanal + 1/2 Frango com Catupiry [Grande (8 fatias)] · Borda recheada de Catupiry · Extras: Bacon crocante (Obs: Sem cebola) — R$ 73,90
• 1x Coca-Cola 2L — R$ 14,00

*Cliente:* João Silva
*Modalidade:* Entrega
*Bairro:* Vila Nova Trieste (Taxa R$ 5,00)
*Endereço:* Av. Atibaia, 100 - Casa 2
*Pagamento:* Pix
*Total:* R$ 92,90
```

### 1.5 Arquitetura Técnica Entregue

| Camada | Escolha Implementada | Justificativa Técnica |
|---|---|---|
| **Frontend + Backend** | Next.js 15 App Router + React 19 + TypeScript | Unifica SSR dinâmico (`force-dynamic`) e API REST (`src/app/api/*`) em um único deploy enxuto |
| **Persistência** | MongoDB 7 (`pizzaria_vilatrieste`) + Fallback em Memória | Modelo flexível para itens de pedido com subdocumentos (`extras`, meio a meio) e resiliência local caso o banco esteja offline |
| **Design System** | CSS Custom Properties (`OKLCH` + Lei Áurea `φ = 1.618`) | Carregamento instantâneo, sem runtime CSS-in-JS, contraste validado para WCAG 2.2 AA |
| **Pagamentos** | Gerador EMVCo BR Code (`src/lib/pix.ts`) + `qrcode` | Taxa zero por transação, compatível com qualquer banco brasileiro e normalização automática de chave Pix |
| **Empacotamento** | Docker Multi-Stage (`output: 'standalone'`) + Docker Compose | Imagem final leve em `node:24-alpine` orquestrada junto ao `mongo:7` com `healthcheck` |

---

## P2 — Processo (Como Construímos e Operamos)

### 2.1 Metodologia Iterativa

O desenvolvimento é organizado em 4 marcos incrementais (Milestones `M1` a `M4`), mantendo a branch principal sempre funcional (Trunk-Based Development) e validando cada incremento diretamente em contêiner ou ambiente local.

### 2.2 Fases de Engenharia

| Fase | Atividades Principais | Critério de Pronto (DoD) |
|---|---|---|
| **M1 — Fundação** | Setup Next.js 15, conexão MongoDB com fallback, tokens CSS OKLCH/Lei Áurea e motor de horário de funcionamento | `npm run typecheck` e `docker compose up` operacionais |
| **M2 — Catálogo e Montador** | Vitrine responsiva, filtros, busca, skeleton de mídia e modal configurador Meio a Meio | Cálculo de tamanhos, bordas e extras validado em 360px e desktop |
| **M3 — Checkout, Pix e Tracking** | Sacola lateral, login sem senha, API de criação de pedidos, QR Code Pix EMVCo, integração WhatsApp e busca por código | Pedido salvo no MongoDB, QR Pix válido e link `wa.me` formatado |
| **M4 — KDS, PDV e Gestão** | Painel `/admin` protegido por PIN, quadro KDS com áudio, impressão térmica 80mm, `/admin/balcao`, caixa CSV e CRUD de produtos/bairros | Fluxo completo da cozinha ao fechamento de caixa homologado |

### 2.3 Garantia de Qualidade e Testes

- **Verificação Estática Estrita:** `npm run typecheck` (`tsc --noEmit` com `strict: true`) garante contratos consistentes entre API Routes, repositórios MongoDB e componentes React.
- **Build de Produção:** `npm run build` valida empacotamento standalone do Next.js sem erros de hidratação ou importações inválidas.
- **Validação Funcional e Acessibilidade:** Testes em viewports móveis (`360px`), tablets e monitores largos (`1536px+`), navegação por teclado (`Escape`, foco visível, `<dialog>` nativo) e conformidade com `prefers-reduced-motion`.

---

## P3 — Pessoas (Quem Participa)

### 3.1 Papéis e Responsabilidades

| Papel | Responsabilidade no Projeto |
|---|---|
| **Product Owner (Sócio da Pizzaria)** | Definir cardápio oficial, preços, chave Pix recebedora, taxas de entrega por bairro em Jarinu e horário de operação |
| **Engenharia Full-Stack** | Implementar e manter a aplicação Next.js + MongoDB, regras de negócio, Design System, segurança por PIN e infraestrutura Docker |
| **Equipe de Operação (Cozinha e Balcão)** | Utilizar o KDS (`/admin`) e o PDV (`/admin/balcao`) durante o turno noturno (18h30 às 23h30) |

### 3.2 Governança e Autonomia Operacional

Para evitar que a pizzaria dependa de um programador no dia a dia:
- Variáveis técnicas e valores iniciais de seed ficam em `.env` (`MONGODB_URI`, `ADMIN_PIN`, `SEED_*`).
- Dados comerciais vivos (nome da loja, telefone, chave Pix, mensagem de loja fechada, modo manual `Aberto/Fechado/Auto`, preços, disponibilidade de pizzas e taxas por bairro) ficam salvos na coleção `store_settings` e `menu_items` e são editáveis pela própria equipe em `/admin`.

---

## P4 — Projeto (Escopo, Prazo, Custo e Riscos)

### 4.1 Cronograma de Implantação

| Etapa | Marco Entregue |
|---|---|
| **Etapa 1** | Confirmação cadastral do estabelecimento na Vila Nova Trieste, chave Pix, WhatsApp oficial e tabela de preços |
| **Etapa 2** | Implantação dos contêineres `vilatrieste-mongodb` e `vilatrieste-web-next` com seed inicial do cardápio |
| **Etapa 3** | Homologação assistida com atendentes (teste de pedido real no celular, leitura de QR Pix e impressão de comanda 80mm) |
| **Etapa 4** | Virada em produção (Go-Live) com domínio próprio HTTPS e acompanhamento da primeira semana de pico (sexta a domingo) |

### 4.2 Matriz de Riscos e Mitigações

| ID | Risco Identificado | Probabilidade | Impacto | Estratégia de Mitigação Implementada |
|---|---|---|---|---|
| **R1** | Ambiguidade comercial do nome fantasia na praça (Vila Trieste vs. estabelecimentos locais como Avellare) | Média | Alto | Identidade visual parametrizada em `StoreSettings` (`brandName`, `shortCode`, `address`, `whatsappDigits`, `pixKey`), permitindo personalização imediata em `/admin` |
| **R2** | Instabilidade temporária ou queda do serviço MongoDB local/VPS | Baixa | Alto | Repositório (`src/lib/repositories.ts`) com timeout curto (`2500ms`) e fallback automático transparente para memória RAM, impedindo que a vitrine saia do ar |
| **R3** | Chave Pix cadastrada incorretamente pelo lojista (ex.: telefone sem `+55` ou CPF com pontuação) | Alta | Alto | Função `normalizePixKey()` em `src/lib/pix.ts` valida dígitos verificadores de CPF, diferencia celular de 11 dígitos e injeta `+55` automaticamente no padrão BACEN |
| **R4** | Pedidos enviados fora do expediente quando não há ninguém na cozinha | Média | Médio | Trava dupla de horário (`getStoreStatus()` no frontend e validação HTTP `409 Conflict` em `POST /api/orders`), com botão de fechamento manual instantâneo no painel |

### 4.3 Custos Operacionais de Infraestrutura

| Item de Infraestrutura | Custo Estimado | Observação |
|---|---|---|
| **VPS Linux / Cloud Container (2 GB RAM) com Docker** | R$ 35 a R$ 65 / mês | Hospeda `web-next` e `mongodb` com volume persistente `mongo_data` |
| **Domínio `.com.br` (Registro.br)** | ~R$ 40 / ano | Titularidade direta do proprietário da pizzaria |
| **Taxas de Gateway Pix / Comissões de Marketplace** | **R$ 0 / pedido** | Pix estático direto na conta bancária da pizzaria |
