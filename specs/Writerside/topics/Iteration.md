# Ciclo de Iterações (Iterations)

O desenvolvimento da **Pizzaria Vila Trieste** foi organizado em **iterações curtas (sprints semanais)** orientadas a entregar valor tangível tanto para o **cliente final** quanto para o **operador da pizzaria**.

Em vez de passar semanas construindo apenas telas estáticas sem banco de dados ou apenas APIs sem interface, cada iteração atravessa o sistema de ponta a ponta (*vertical slicing*), alinhada diretamente aos 4 [Marcos do Projeto](Milestones.md).

## Filosofia de Sprints Curtos

Para desenvolvedores juniores, trabalhar em ciclos curtos traz três vantagens práticas imediatas:

1. **Feedback rápido no navegador**: Ao fim de cada ciclo, é possível abrir a loja em `http://localhost:3000` (ou na porta `3105` via Docker) e testar um fluxo real de ponta a ponta.
2. **Pull Requests pequenos e fáceis de revisar**: Cada história (`US-001` a `US-020`) toca um conjunto bem delimitado de arquivos em `src/lib`, `src/app/api` e `src/components`.
3. **Zero código morto**: Todo endpoint criado em `src/app/api/**` já nasce consumido por um componente real da vitrine ou do painel administrativo.

---

## Cronograma das Iterações Executadas

| Iteração | Marco Associado | Histórias Entregues | Capacidade | Valor Entregue ao Final do Ciclo |
|----------|-----------------|---------------------|------------|----------------------------------|
| **Iteração 1** | `M1 Fundação e Infraestrutura` | `US-001`, `US-002`, `US-003` | 13 SP | Ambiente Docker (`MongoDB 7` + `Next.js 15`), tokens visuais OKLCH na Lei Áurea e badge automático de loja aberta/fechada no horário de Jarinu (`18h30` às `23h30`). |
| **Iteração 2** | `M2 Cardápio e Personalização` | `US-004`, `US-005`, `US-006` | 16 SP | Cliente já navega pelo cardápio completo, filtra sabores disponíveis, monta pizzas Meio a Meio pelo maior valor e adiciona refrigerantes em 1 clique. |
| **Iteração 3** | `M3 Sacola, Pix e Checkout WhatsApp` | `US-007`, `US-008`, `US-009`, `US-010`, `US-011` | 24 SP | Fluxo comercial completo: login sem senha, frete automático por bairro, QR Code Pix compatível com apps bancários, gravação do pedido `#VT-1001+`, envio para o WhatsApp e consulta de status ao vivo. |
| **Iteração 4** | `M4 Painel KDS e PDV (Parte 1)` | `US-012`, `US-013`, `US-014`, `US-015`, `US-016` | 22 SP | Operação da cozinha controlada: acesso por PIN, botão rápido `Auto | Abrir | Fechar`, quadro KDS em 3 colunas com aviso sonoro, página de detalhes `/admin/pedidos/[id]` e impressão térmica 80mm. |
| **Iteração 5** | `M4 Balcão, Caixa e Gestão (Parte 2)` | `US-017`, `US-018`, `US-019`, `US-020` | 20 SP | Autonomia operacional total: PDV dedicado `/admin/balcao`, fechamento de caixa por método de pagamento e taxas de motoboy com exportação CSV, CRUD de produtos e edição dinâmica de bairros e chave Pix. |

---

## Rito Prático de Cada Iteração

Cada ciclo segue um fluxo direto em 4 etapas técnicas:

### 1. Seleção e Refinamento (DoR)
- Revisar as histórias da iteração no índice de [User Stories](User-Stories.md) e confirmar as interfaces TypeScript em `src/lib/types.ts`.
- Aplicar as [Labels](Labels.md) correspondentes (`type:*`, `area:*`, `priority:*`).

### 2. Implementação Vertical
- **Dados e Regras Puras**: Implementar ou estender funções em `src/lib/` (`repositories.ts`, `pix.ts`, `store-hours.ts`).
- **Camada de API**: Expor ou atualizar o Route Handler em `src/app/api/**` com validação de payload e verificação `isAdminAuthorized(pin)` quando aplicável.
- **Interface e Acessibilidade**: Construir ou atualizar o componente React garantindo estados de carregamento, mensagens de erro com `role="alert"` e suporte a teclado (`Escape`, `dialog.showModal()`).

### 3. Verificação Técnica Local
Executar a verificação estática e de build de produção antes de integrar na branch principal:

```bash
cd web
npm run typecheck
npm run build
docker compose up -d --build
```

### 4. Revisão Operacional (Demo Real)
Validar a entrega simulando um turno real da pizzaria:
1. Configurar chave Pix e taxas de entrega em `/admin` -> `Configurações`.
2. Fazer um pedido Meio a Meio pela loja `/` com pagamento Pix e conferir o código `#VT` gerado.
3. Lançar um segundo pedido presencial em `/admin/balcao` com pagamento em Dinheiro e troco.
4. Avançar ambos pelas colunas do KDS, imprimir a comanda de 80mm e conferir os somatórios na aba `Caixa & Motoboy`.
