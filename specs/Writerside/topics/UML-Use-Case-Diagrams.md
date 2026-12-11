# Diagramas de Caso de Uso (UML)

O diagrama de caso de uso mostra **quem interage com o sistema** (os atores) e **quais objetivos de negócio** cada pessoa consegue realizar na plataforma da **Pizzaria Vila Trieste**.

Para um desenvolvedor júnior, entender os casos de uso evita um erro muito comum: misturar permissões públicas com ações restritas da operação interna. Na Pizzaria Vila Trieste, clientes fazem pedidos sem precisar criar senha, enquanto a equipe interna utiliza um PIN administrativo (`x-admin-pin`) para operar cozinha, balcão e cardápio.

## Atores do Sistema

| Ator | Perfil Operacional | Onde atua no sistema | Autenticação exigida |
|------|--------------------|----------------------|----------------------|
| **Cliente** | Morador de Jarinu - SP que pede pizza pelo celular ou computador para entrega ou retirada. | Vitrine pública (`/`) | Nenhuma (identificação rápida sem senha salva em `localStorage`) |
| **Atendente de Balcão / Telefone** | Operador que recebe clientes presenciais na Av. Atibaia, 3380 ou anota pedidos feitos por ligação/WhatsApp. | PDV Balcão (`/admin/balcao`) e Detalhes (`/admin/pedidos/[id]`) | PIN administrativo (`x-admin-pin`) |
| **Cozinha / Motoboy** | Pizzaiolo que prepara os pedidos na fila do forno e entregador que leva o pedido até o bairro do cliente. | Quadro KDS (`/admin`) e Comanda impressa (`80mm`) | PIN administrativo (`x-admin-pin`) |
| **Administrador / Lojista** | Gestor da pizzaria responsável por preços, disponibilidade do cardápio, chave Pix, bairros atendidos e fechamento de caixa. | Painel Administrativo (`/admin`) | PIN administrativo (`x-admin-pin`) |

## Diagrama Geral de Casos de Uso

Como o Mermaid utiliza fluxogramas direcionados para representar relações entre atores e funcionalidades de forma limpa, o diagrama abaixo organiza os atores à esquerda e agrupa os casos de uso dentro da fronteira do sistema `Pizzaria Vila Trieste`.

```mermaid
flowchart LR
    Cliente["Ator: Cliente"]
    Atendente["Ator: Atendente de Balcao / Telefone"]
    Cozinha["Ator: Cozinha / Motoboy"]
    Admin["Ator: Administrador / Lojista"]

    subgraph Sistema["Sistema Web Pizzaria Vila Trieste (Next.js 15)"]
        subgraph Vitrine["Experiencia Publica (Storefront)"]
            UC01["UC01 - Explorar cardapio, buscar e filtrar categorias"]
            UC02["UC02 - Montar pizza (tamanho, meio a meio, borda e extras)"]
            UC03["UC03 - Identificar-se sem senha e gerenciar sacola"]
            UC04["UC04 - Finalizar pedido (Entrega ou Retirada no balcao)"]
            UC05["UC05 - Pagar com QR Code Pix (BR Code estatico)"]
            UC06["UC06 - Enviar resumo formatado para o WhatsApp da loja"]
            UC07["UC07 - Rastrear status do pedido ao vivo por codigo (#VT-1001)"]
        end

        subgraph Operacao["Operacao Interna (PDV e KDS)"]
            UC08["UC08 - Registrar pedido presencial ou telefonico no PDV"]
            UC09["UC09 - Imprimir comanda termica 80mm"]
            UC10["UC10 - Monitorar fila no KDS com alerta sonoro"]
            UC11["UC11 - Avancar status (novo -> em_preparo -> saiu_entrega -> concluido)"]
        end

        subgraph Gestao["Gestao da Loja"]
            UC12["UC12 - Cadastrar, editar, pausar ou remover itens do cardapio"]
            UC13["UC13 - Controlar modo de abertura (auto, open, closed)"]
            UC14["UC14 - Configurar chave Pix, WhatsApp e taxas por bairro"]
            UC15["UC15 - Auditar historico de vendas e exportar CSV do caixa"]
        end
    end

    Cliente --> UC01
    Cliente --> UC02
    Cliente --> UC03
    Cliente --> UC04
    Cliente --> UC05
    Cliente --> UC06
    Cliente --> UC07

    Atendente --> UC08
    Atendente --> UC09
    Atendente --> UC05
    Atendente --> UC11

    Cozinha --> UC10
    Cozinha --> UC11
    Cozinha --> UC09

    Admin --> UC12
    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC10
```

## Especificação Detalhada dos Casos de Uso

| Código | Caso de Uso | Ator Principal | Rota / Endpoint Acionado | Regra de Negócio Principal |
|--------|-------------|----------------|--------------------------|----------------------------|
| **UC01** | Explorar cardápio e filtrar produtos | Cliente | `GET /` e `GET /api/menu` | Exibe categorias `tradicionais`, `especiais`, `doces` e `bebidas`, permitindo busca textual, filtro de disponíveis e ordenação por preço ou ordem alfabética. |
| **UC02** | Montar pizza personalizada | Cliente | `PizzaConfiguratorModal.tsx` | Permite escolher tamanho (`broto`, `media`, `grande`), opção Meio a Meio (preço base pelo maior valor entre os dois sabores), borda recheada e adicionais extras. |
| **UC03** | Identificar-se sem senha e manter sacola | Cliente | `localStorage` (`vilatrieste_customer_v1`, `vilatrieste_cart_v1`) | Persiste nome, telefone, endereço e itens da sacola localmente no navegador para recompras rápidas sem atrito de cadastro. |
| **UC04** | Finalizar pedido | Cliente | `POST /api/orders` | Valida se a loja está aberta (`409 Conflict` caso fechada), exige ao menos 1 item e endereço obrigatório quando `fulfillment === 'Entrega'`, gerando código sequencial `#VT-1001`. |
| **UC05** | Pagar via QR Code Pix | Cliente / Atendente | `PixQrCard.tsx` (`src/lib/pix.ts`) | Gera payload EMVCo estático padrão BACEN com valor exato do pedido, chave normalizada, identificador `txid` e soma de verificação CRC16-CCITT. |
| **UC06** | Enviar pedido pelo WhatsApp | Cliente | Link externo `https://wa.me/{whatsappDigits}` | Formata automaticamente todos os itens (incluindo sabores `1/2 + 1/2`, borda, extras, endereço, troco e código `#VT-xxxx`) para envio direto ao atendimento. |
| **UC07** | Rastrear pedido por código | Cliente | `GET /api/orders/track/[code]` | Retorna apenas dados públicos de acompanhamento (`code`, `status`, `fulfillment`, `neighborhoodName`, `createdAt`, `total`, `itemsCount`), protegendo telefone e endereço completo. |
| **UC08** | Lançar pedido no PDV Balcão | Atendente | `/admin/balcao` -> `POST /api/orders` | Interface ágil em duas colunas para lançamento de pedidos presenciais ou por telefone, com padrão inicial `Retirada no balcão`. |
| **UC09** | Imprimir comanda térmica | Atendente / Cozinha | `window.print()` em `/admin`, `/admin/balcao` e `/admin/pedidos/[id]` | Abre layout monoespaçado de `300px` otimizado para bobina térmica `80mm` com sabores, observações, endereço e forma de pagamento. |
| **UC10** | Monitorar fila de preparo no KDS | Cozinha / Admin | `GET /api/orders` | Atualiza periodicamente o quadro da cozinha e dispara sinal sonoro quando entram novos pedidos com status `novo`. |
| **UC11** | Atualizar status operacional do pedido | Cozinha / Atendente | `PATCH /api/orders/[id]` | Transiciona o pedido entre `novo`, `em_preparo`, `saiu_entrega`, `concluido` e `cancelado`, refletindo imediatamente no rastreio do cliente. |
| **UC12** | Gerenciar catálogo de produtos | Administrador | `POST /api/menu`, `PATCH /api/menu/[id]`, `DELETE /api/menu/[id]` | Permite criar novos sabores ou bebidas, alterar preços, trocar fotos da galeria e pausar itens esgotados (`available: false`). |
| **UC13** | Controlar abertura e fechamento do forno | Administrador | `PATCH /api/settings` (`manualMode`) | Alterna entre `auto` (terça a domingo, das 18h30 às 23h30 em `America/Sao_Paulo`), `open` (forçar abertura) e `closed` (fechamento emergencial). |
| **UC14** | Configurar dados da loja e taxas de entrega | Administrador | `GET /api/settings` e `PATCH /api/settings` | Atualiza chave Pix, recebedor, WhatsApp, mensagem de loja fechada e lista de bairros de Jarinu (`neighborhoods`) com taxas e estimativas. |
| **UC15** | Fechar caixa e exportar relatório CSV | Administrador | `/admin` (aba Financeiro/Histórico) | Consolida total faturado, ticket médio e divisão por meio de pagamento, permitindo download de planilha `.csv` para controle contábil. |
