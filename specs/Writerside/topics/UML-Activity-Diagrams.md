# Diagramas de Atividades e Estados (UML)

Os diagramas de atividades e de máquina de estados documentam **regras de negócio baseadas em fluxo e decisão**. Na **Pizzaria Vila Trieste**, existem dois fluxos críticos que todo desenvolvedor precisa dominar antes de alterar regras operacionais:

1. O **ciclo de vida do pedido** desde a criação até a entrega ou cancelamento.
2. O **algoritmo de horário de funcionamento** em `src/lib/store-hours.ts`, que combina controle manual do lojista com cálculo automático de fuso horário (`America/Sao_Paulo`).

---

## 1. Ciclo de Vida do Pedido (`OrderStatus`)

Todo pedido nasce no estado `novo` dentro da função `createOrder` (`src/lib/repositories.ts`). A partir daí, a equipe da cozinha ou do balcão atualiza o status via `PATCH /api/orders/[id]`.

```mermaid
stateDiagram-v2
    [*] --> novo : POST /api/orders (Cliente ou PDV Balcao)

    novo --> em_preparo : Cozinha inicia preparo no forno
    novo --> cancelado : Lojista cancela pedido invalido ou duplicado

    em_preparo --> saiu_entrega : Pizza pronta (Entrega com motoboy ou disponivel para retirada)
    em_preparo --> concluido : Retirada imediata concluida no balcao
    em_preparo --> cancelado : Cancelamento excepcional

    saiu_entrega --> concluido : Entregue ao cliente e pagamento conferido
    saiu_entrega --> cancelado : Ocorrencia na entrega

    concluido --> [*]
    cancelado --> [*]
```

### Significado Operacional de Cada Estado

| Valor em `OrderStatus` | Rótulo na UI (`ORDER_STATUS_LABELS`) | Quem aciona | Impacto na Operação |
|------------------------|--------------------------------------|-------------|---------------------|
| `novo` | `Novo` | Sistema ao criar pedido | Aparece na primeira coluna do KDS e aciona o alerta sonoro para chamar atenção da cozinha. |
| `em_preparo` | `Em preparo` | Pizzaiolo / Cozinha | Indica ao cliente no rastreio ao vivo que a massa já está sendo aberta e assada. |
| `saiu_entrega` | `Saiu p/ entrega` | Expedição / Balcão | Sinaliza que o motoboy saiu rumo ao bairro de Jarinu (ou que o pedido aguarda retirada). |
| `concluido` | `Concluído` | Atendente / Lojista | Entra na soma oficial de receita confirmada do relatório financeiro e fechamento de caixa CSV. |
| `cancelado` | `Cancelado` | Administrador / Lojista | Retira o pedido da fila ativa do KDS e exclui seu valor do faturamento líquido do dia. |

---

## 2. Fluxo de Decisão: Loja Aberta ou Fechada (`getStoreStatus`)

Um problema clássico em aplicações Node.js hospedadas em servidores Linux ou contêineres Docker é que o relógio padrão do sistema operacional costuma estar em `UTC`, três horas à frente de Brasília. Se você usar `new Date().getHours()` diretamente, a pizzaria fecharia às 20h30 em vez de 23h30!

Por isso, `src/lib/store-hours.ts` utiliza `Intl.DateTimeFormat` fixado explicitamente em `America/Sao_Paulo` e respeita primeiro o modo manual (`StoreManualMode`) salvo no painel administrativo.

```mermaid
flowchart TD
    Start(["Chamada getStoreStatus(manualMode, now)"]) --> CheckManual{"Qual o valor de manualMode?"}

    CheckManual -->|"open"| ForceOpen["Retorna isOpen: true - Aberto agora (forcado pelo admin)"]
    CheckManual -->|"closed"| ForceClosed["Retorna isOpen: false - Fechado temporariamente"]

    CheckManual -->|"auto"| ConvertTZ["Extrai dia da semana, hora e minuto em America/Sao_Paulo"]
    ConvertTZ --> CalcMin["Calcula currentMinutes = hour * 60 + minute"]
    CalcMin --> CheckMonday{"Dia da semana == Segunda-feira (day === 1)?"}

    CheckMonday -->|"Sim"| ClosedMon["Retorna isOpen: false - Fechado hoje (Abre terca as 18h30)"]
    CheckMonday -->|"Nao (Terca a Domingo)"| CheckWindow{"1110 <= currentMinutes < 1410? (18h30 as 23h30)"}

    CheckWindow -->|"Sim"| AutoOpen["Retorna isOpen: true - Aberto agora (Entrega e balcao ate 23h30)"]
    CheckWindow -->|"Nao"| BeforeOpen{"currentMinutes < 1110? (Antes das 18h30)"}

    BeforeOpen -->|"Sim"| OpensToday["Retorna isOpen: false - Fechado agora (Abre hoje as 18h30)"]
    BeforeOpen -->|"Nao (Apos 23h30)"| CheckSunday{"Dia da semana == Domingo (day === 0)?"}

    CheckSunday -->|"Sim"| OpensTue["Retorna isOpen: false - Fechado agora (Abre terca as 18h30)"]
    CheckSunday -->|"Nao"| OpensTomorrow["Retorna isOpen: false - Fechado agora (Abre amanha as 18h30)"]
```

### Regras Matemáticas do Horário Automático
- **Abertura (`OPEN_MINUTES`)**: `18 * 60 + 30 = 1110` minutos desde a meia-noite (`18:30`).
- **Fechamento (`CLOSE_MINUTES`)**: `23 * 60 + 30 = 1410` minutos desde a meia-noite (`23:30`).
- **Folga semanal**: toda segunda-feira (`day === 1`) o forno permanece fechado para manutenção e descanso da equipe.
- **Onde essa decisão impacta o sistema**:
  1. **Vitrine (`StoreStatusBadge.tsx`)**: exibe selo verde (`Aberto agora`) ou aviso de horário na barra superior.
  2. **Sacola (`CartDrawer.tsx`)**: desabilita o envio caso a loja esteja fechada e exibe `settings.closedMessage`.
  3. **Backend (`POST /api/orders`)**: bloqueia a criação do pedido com status HTTP `409 Conflict`, garantindo consistência mesmo se o relógio local do celular do cliente estiver incorreto.
