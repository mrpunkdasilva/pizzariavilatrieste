# C4 Nível 1: Diagrama de Contexto do Sistema

O **Nível 1 (Contexto do Sistema)** é a visão de mais alto nível do Modelo C4. Aqui, tratamos toda a plataforma da **Pizzaria Vila Trieste** como uma única caixa central e focamos nas **pessoas** que a utilizam e nos **sistemas externos** com os quais ela troca informações.

Este diagrama é ideal para alinhar regras com o dono da pizzaria ou explicar o produto para um novo desenvolvedor no primeiro dia de trabalho.

## Diagrama de Contexto (Nível 1)

```mermaid
flowchart TB
    subgraph Pessoas["Pessoas (Usuarios do Sistema)"]
        Cliente["Cliente (Morador de Jarinu - SP que pede pizza para entrega ou retirada)"]
        Atendente["Atendente de Balcao / Telefone (Registra pedidos presenciais, imprime comandas e atende clientes)"]
        Lojista["Lojista / Cozinha (Prepara pedidos no KDS, gerencia cardapio, horarios, Pix e fechamento de caixa)"]
    end

    Sistema["Sistema Pizzaria Vila Trieste (Plataforma Web de Cardapio Digital, Checkout Pix/WhatsApp, KDS e PDV Balcao)"]

    subgraph Externos["Sistemas Externos"]
        WhatsApp["WhatsApp (wa.me) - Recebe mensagem formatada do pedido e facilita contato direto com a loja"]
        GoogleMaps["Google Maps - Exibe localizacao fisica da pizzaria na Av. Atibaia, 3380"]
        AppBanco["App Bancario do Cliente (Rede Pix BACEN) - Le o QR Code ou codigo Copia e Cola BR Code estatico"]
    end

    Cliente -->|"Consulta cardapio, monta pizza meio a meio, finaliza pedido e rastreia codigo #VT-xxxx"| Sistema
    Atendente -->|"Lanca pedidos no PDV /admin/balcao e imprime comanda 80mm"| Sistema
    Lojista -->|"Opera fila KDS, edita cardapio, configura loja e exporta caixa em /admin"| Sistema

    Sistema -->|"Redireciona cliente com resumo completo do pedido via URL https://wa.me/"| WhatsApp
    Sistema -->|"Direciona cliente para rota da loja via URL google.com/maps/search"| GoogleMaps
    Sistema -->|"Gera payload BR Code Pix estatico (EMVCo + CRC16) lido pelo"| AppBanco
```

## Pessoas (Atores Humanos)

1. **Cliente**: acessa a vitrine pelo navegador do smartphone ou desktop sem precisar instalar aplicativo nem criar conta com senha. Monta sua pizza artesanal, escolhe entrega por bairro em Jarinu ou retirada no balcão, paga via Pix (ou escolhe cartão/dinheiro na entrega) e acompanha o preparo pelo código `#VT-1001`.
2. **Atendente de Balcão / Telefone**: utiliza a rota dedicada `/admin/balcao` para registrar rapidamente pedidos de clientes no balcão físico ou ao telefone, gerando QR Code Pix na tela e imprimindo a comanda térmica de `80mm`.
3. **Lojista / Cozinha**: acompanha a entrada de pedidos em tempo real no quadro KDS (`/admin`) com aviso sonoro, avança os status de preparo, atualiza preços ou disponibilidade de ingredientes, controla abertura/fechamento do forno e exporta o relatório financeiro em CSV.

## Fronteira com Sistemas Externos

Uma característica arquitetural importante da **Pizzaria Vila Trieste** é o **desacoplamento de APIs terceiras instáveis**. Observe como cada integração externa funciona sem criar ponto único de falha para o backend:

| Sistema Externo | Tipo de Integração | Como funciona tecnicamente | Benefício para a Pizzaria |
|-----------------|--------------------|----------------------------|---------------------------|
| **WhatsApp (`wa.me`)** | Deep link HTTPS acionado no cliente | Após `POST /api/orders` gravar o pedido no MongoDB, o `CartDrawer` monta uma URL `https://wa.me/{whatsappDigits}?text=...` com todos os itens e o código `#VT-1001`. | Mesmo se o cliente fechar o WhatsApp sem enviar a mensagem, o pedido já está salvo e visível no KDS da cozinha. |
| **App Bancário (Pix BR Code)** | Padrão aberto EMVCo do Banco Central | O módulo `src/lib/pix.ts` gera localmente a string *Pix Copia e Cola* e o QR Code com valor exato e `txid` igual ao código do pedido. | Nenhuma chave de API bancária precisa ficar exposta no servidor e o valor cai direto na conta configurada pelo lojista. |
| **Google Maps** | Link externo parametrizado | Definido em `SITE_CONFIG.mapsUrl` apontando para `Av. Atibaia, 3380 - Vila Nova Trieste, Jarinu - SP`. | Facilita a navegação GPS para clientes que optam por `Retirada no balcão`. |
