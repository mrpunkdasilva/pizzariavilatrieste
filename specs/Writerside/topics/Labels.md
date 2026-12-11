# Padronização de Labels

No repositório GitHub da **Pizzaria Vila Trieste**, utilizamos um conjunto enxuto e padronizado de **labels** para classificar Issues e Pull Requests.

Para desenvolvedores juniores, manter labels bem definidas com prefixos (`type:`, `area:`, `priority:`) evita confusão na triagem de tarefas e permite filtrar rapidamente o quadro do projeto por camada técnica ou urgência operacional.

## Regras Gerais de Uso

1. Toda Issue ou Pull Request deve ter **pelo menos 3 labels**: uma de **tipo** (`type:*`), uma de **área** (`area:*`) e uma de **prioridade** (`priority:*`).
2. Caso uma alteração toque tanto na API quanto na interface (por exemplo, adicionar um novo campo em `StoreSettings`), aplique ambas as labels de área correspondentes (`area:api-mongodb` e `area:admin-kds`).

---

## 1. Labels de Tipo (`type:*`)

Indicam a natureza da mudança realizada no código ou na documentação.

| Label | Cor Hex | Quando Utilizar | Exemplo Prático no Projeto |
|-------|---------|-----------------|----------------------------|
| `type:feat` | `#15803d` | Nova funcionalidade para o cliente final ou para a operação da pizzaria. | Criar o modal montador Meio a Meio (`PizzaConfiguratorModal.tsx`) ou a rota `/admin/balcao`. |
| `type:fix` | `#b91c1c` | Correção de bug visual, cálculo incorreto, erro de validação ou falha de persistência. | Corrigir normalização do `+55` em chaves Pix de celular em `normalizePixKey()`. |
| `type:docs` | `#0369a1` | Criação ou atualização de tópicos no Writerside, `README.md` ou `.env.example`. | Documentar as histórias `US-001` a `US-020` e atualizar diagramas C4/UML. |

---

## 2. Labels de Área (`area:*`)

Identificam qual módulo funcional ou camada da aplicação Next.js 15 é impactada.

| Label | Cor Hex | Escopo de Arquivos | Descrição |
|-------|---------|--------------------|-----------|
| `area:storefront` | `#d97706` | `src/app/page.tsx`, `src/components/StorefrontClient.tsx`, `src/components/PizzaConfiguratorModal.tsx`, `src/components/CartDrawer.tsx`, `src/components/PixQrCard.tsx` | Experiência do cliente final: vitrine, filtros, montador de pizza, sacola, Pix, checkout WhatsApp e rastreamento `#VT`. |
| `area:admin-kds` | `#7c2d12` | `src/app/admin/page.tsx`, `src/app/admin/pedidos/[id]/page.tsx`, `src/components/NativeDialog.tsx` | Retaguarda do lojista: login por PIN, controle Abrir/Fechar, fila KDS da cozinha, alerta sonoro, histórico, caixa CSV, CRUD de produtos e configurações. |
| `area:pdv` | `#4338ca` | `src/app/admin/balcao/page.tsx` | Ponto de Venda dedicado para atendimento rápido de balcão e telefone com impressão de comanda 80mm. |
| `area:api-mongodb` | `#0f766e` | `src/app/api/**`, `src/lib/db.ts`, `src/lib/repositories.ts`, `src/lib/seed-data.ts`, `src/lib/store-hours.ts`, `src/lib/pix.ts`, `Dockerfile`, `docker-compose.yml` | Route Handlers REST do Next.js, coleções do MongoDB 7 (`menu_items`, `orders`, `counters`, `store_settings`), regras puras e infraestrutura Docker. |

---

## 3. Labels de Prioridade (`priority:*`)

Orientam a ordem de execução nas iterações de acordo com o impacto direto nas vendas e na operação noturna da pizzaria.

| Label | Cor Hex | Critério de Priorização | Exemplos |
|-------|---------|-------------------------|----------|
| `priority:p1` | `#dc2626` | **Crítica / Bloqueante para operação**: recursos essenciais para vender, calcular valores corretamente, receber via Pix ou operar a cozinha. | Montador Meio a Meio, geração de pedido `#VT`, QR Code Pix BACEN, bloqueio `HTTP 409` com loja fechada, quadro KDS e PDV Balcão. |
| `priority:p2` | `#ca8a04` | **Importante / Ganho de ergonomia e gestão**: recursos que aceleram o atendimento recorrente e facilitam a administração diária. | Login sem senha do cliente, badge `X na sacola`, rastreamento ao vivo, exportação CSV do caixa e edição dinâmica de textos. |

---

## Convenção de Branches e Commits Associada

Para manter rastreabilidade direta entre labels, branches e commits em inglês, siga o padrão abaixo:

```bash
# Branch naming matching type and User Story ID
git checkout -b feat/us-009-brcode-pix-qrcode
git checkout -b fix/us-013-closed-store-conflict

# Conventional Commits in English
git commit -m "feat(pix): implement BACEN BR Code payload and CRC16-CCITT generator"
git commit -m "feat(pdv): add dedicated two-column counter and phone POS at /admin/balcao"
git commit -m "docs(stories): document US-001 through US-020 implementation details"
```
