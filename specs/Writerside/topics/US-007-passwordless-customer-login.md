# US-007: Identificação Rápida do Cliente sem Senha

## Metadados

| Campo | Valor |
|-------|-------|
| **ID** | `US-007` |
| **Marco** | [M3 Sacola, Pix e Checkout WhatsApp](Milestones.md) |
| **Épico** | [EPIC-03 Sacola, Pagamento Pix & Checkout WhatsApp](Epics.md) |
| **Prioridade** | `priority:p2` |
| **Story Points** | `3` |
| **Status** | `Concluído` |
| **Labels** | `type:feat`, `area:storefront`, `priority:p2` |
| **Escopo** | Identificação sem senha inspirada no padrão Anota AI utilizando elemento HTML5 `<dialog>` nativo e persistência local em `vilatrieste_customer_v1`. |

## História de Usuário

**Como** cliente recorrente da Pizzaria Vila Trieste,
**Quero** me identificar apenas com meu número de WhatsApp e nome, sem precisar criar conta com e-mail ou lembrar senha,
**Para que** meus dados e endereço fiquem preenchidos automaticamente nos meus próximos pedidos.

## Critérios de Aceitação

- [x] O cabeçalho de `src/components/StorefrontClient.tsx` exibe o botão `Entrar` (ou o primeiro nome do cliente autenticado, como `João`, acompanhado do ícone `UserCheck`).
- [x] Ao clicar no botão, abre-se um modal HTML5 nativo `<dialog ref={loginDialogRef} className="native-dialog">` via `showModal()`, solicitando apenas **Seu WhatsApp** e **Seu nome**.
- [x] Os dados confirmados são salvos no `localStorage` sob a chave `vilatrieste_customer_v1` (`CUSTOMER_STORAGE_KEY`) usando a interface `CustomerProfile`.
- [x] O componente `src/components/CartDrawer.tsx` recebe `customerProfile` e pré-preenche automaticamente `customerName`, `customerPhone`, `fulfillment`, `neighborhoodId` e `address`.
- [x] Mesmo que o cliente não clique em `Entrar` antes, ao finalizar seu primeiro pedido no `CartDrawer`, o perfil completo (incluindo bairro e endereço digitados) é salvo automaticamente via `onSaveProfile` para as próximas compras.
- [x] O modal de identificação oferece o botão `Sair`, que limpa `vilatrieste_customer_v1` do `localStorage` e restaura o estado anônimo em dispositivos compartilhados.

## Definição de Pronto (DoD)

- [x] Tratamento de exceções `try/catch` em todas as leituras e escritas no `localStorage` (compatível com navegação privada ou bloqueio de storage).
- [x] Uso do elemento nativo `<dialog>` com suporte nativo do navegador para tecla `Escape` e foco modal.

## Tarefas Técnicas e Arquivos Relacionados

### Arquivos Implementados

- `web/src/components/StorefrontClient.tsx`: constante `CUSTOMER_STORAGE_KEY`, função `saveCustomerProfile` e diálogo `<dialog>` de identificação sem senha.
- `web/src/components/CartDrawer.tsx`: interface exportada `CustomerProfile`, hidratação automática dos campos via `useEffect` e atualização do perfil ao concluir um pedido.

### Exemplo Real do Perfil Persistente (`src/components/CartDrawer.tsx`)

```ts
export interface CustomerProfile {
  name: string;
  phone: string;
  fulfillment?: FulfillmentType;
  neighborhoodId?: string;
  address?: string;
}
```
