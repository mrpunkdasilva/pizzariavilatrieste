# US-003: Motor de Horário de Funcionamento e Configurações Base

## Metadados

| Campo | Valor |
|-------|-------|
| **ID** | `US-003` |
| **Marco** | [M1 Fundação e Infraestrutura](Milestones.md) |
| **Épico** | [EPIC-01 Fundação Full-Stack & Design System](Epics.md) |
| **Prioridade** | `priority:p1` |
| **Story Points** | `3` |
| **Status** | `Concluído` |
| **Labels** | `type:feat`, `area:api-mongodb`, `area:storefront`, `priority:p1` |
| **Escopo** | Cálculo determinístico de loja aberta/fechada no fuso horário de Jarinu (`America/Sao_Paulo`), componente visual `StoreStatusBadge` e API pública/protegida de configurações `/api/settings`. |

## História de Usuário

**Como** cliente visitando o site da pizzaria em qualquer dia da semana,
**Quero** saber imediatamente se o forno está aberto agora ou exatamente quando a pizzaria abrirá novamente,
**Para que** eu não perca tempo montando um pedido fora do expediente de atendimento.

## Critérios de Aceitação

- [x] A função `getStoreStatus(manualMode, now)` em `src/lib/store-hours.ts` avalia a hora atual sempre no fuso `America/Sao_Paulo` via `Intl.DateTimeFormat`, independentemente do fuso horário do servidor Docker ou navegador do cliente.
- [x] No modo automático (`manualMode === 'auto'`), a pizzaria consta como aberta de **terça a domingo** (`day !== 1`), das **18h30** (`OPEN_MINUTES = 1110`) às **23h30** (`CLOSE_MINUTES = 1410`), e fechada às segundas-feiras (`Fechado hoje · Abre terça às 18h30`).
- [x] A função respeita sobrescritas manuais do lojista: `manualMode === 'open'` força a loja como aberta e `manualMode === 'closed'` força a loja como fechada temporariamente.
- [x] O componente `src/components/StoreStatusBadge.tsx` exibe o indicador luminoso (`.store-dot` com `data-open="true|false"`), suporta os modos `short` (cabeçalho) e `full` (seção hero) e recalcula automaticamente o status a cada 60 segundos (`window.setInterval`).
- [x] O endpoint `GET /api/settings` retorna o documento atual de `StoreSettings`, enquanto `PATCH /api/settings` exige o cabeçalho `x-admin-pin` válido antes de persistir alterações.

## Definição de Pronto (DoD)

- [x] Cobertura de todas as transições de horário (segunda-feira, antes das 18h30, durante expediente das 18h30 às 23h30, após 23h30 de domingo e demais dias).
- [x] Atributo `role="status"` aplicado ao badge para acessibilidade.
- [x] Rota `/api/settings` configurada com `export const dynamic = 'force-dynamic'` para nunca servir cache obsoleto.

## Tarefas Técnicas e Arquivos Relacionados

### Arquivos Implementados

- `web/src/lib/store-hours.ts`: lógica pura de cálculo de expediente em `America/Sao_Paulo`.
- `web/src/components/StoreStatusBadge.tsx`: badge reativo reutilizado no cabeçalho da loja, hero, PDV e painel admin.
- `web/src/app/api/settings/route.ts`: endpoints `GET` e `PATCH` para leitura e atualização das configurações operacionais.

### Exemplo Real do Cálculo por Fuso Horário (`src/lib/store-hours.ts`)

```ts
const OPEN_MINUTES = 18 * 60 + 30;
const CLOSE_MINUTES = 23 * 60 + 30;

const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
```
