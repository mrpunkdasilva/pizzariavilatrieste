# Dossiê de Mercado e Lead

> **Curadoria:** 2026-12-11 · **Analista:** Opala Consultoria
> **Fontes consultadas:** 8 · **Confiança geral:** média (praça e âncora local com alta confiança; identidade comercial definitiva do estabelecimento marcada como `[a confirmar]` antes da publicação com CNPJ real).
> **Diretório de especificações:** `specs/` (`projects/pizzaria-vilatrieste/specs/`).

Este documento reúne o levantamento socioeconômico, concorrencial e operacional do bairro **Vila Nova Trieste** em **Jarinu - SP**, que fundamenta todas as decisões de produto e regras de negócio da plataforma **Pizzaria Vila Trieste**.

---

## 1. Identidade e Cadastro na Praça

> **Nota de desambiguação (`[a confirmar]`):** Não foi encontrado CNPJ ativo com o nome fantasia exato *"Pizzaria Vila Trieste"*. Em **Jarinu - SP**, o bairro **Vila Nova Trieste** (popularmente chamado pelos moradores de **Vila Trieste**) concentra a demanda alvo. O dossiê adota como **candidato principal** para prospecção comercial a **Pizzaria & Choperia Avellare** (âncora tradicional do bairro, sem site próprio e com grande volume de avaliações públicas) e mapeia alternativas locais. Por esse motivo, toda a marca, sigla, endereço, WhatsApp e chave Pix do sistema foram construídos de forma 100% configurável via painel administrativo (`/admin`).

| Item | Dado Levantado | Fonte | Confiança |
|---|---|---|---|
| Slug do projeto | `pizzaria-vilatrieste` | Workspace (`projects/pizzaria-vilatrieste`) | Alta |
| Candidato principal (Razão Social) | Pizzaria & Choperia Avellare Ltda - ME `[a confirmar]` | Serasa Experian / MaisCNPJ | Alta |
| CNPJ (candidato principal) | `27.363.120/0001-00` `[a confirmar]` | Serasa Experian | Alta |
| Situação cadastral | Ativa `[a confirmar]` | Serasa Experian | Alta |
| Alternativa B na praça | San Matteo Pizza Bar / Restaurante e Pizzaria San Matteo `[a confirmar]` | Mylinq / Anota AI | Média |
| Alternativa C na praça | Pizzarela (delivery Vila Nova Trieste) `[a confirmar]` | Anota AI | Média |
| Decisor provável | Sócio-proprietário / gerente local `[a confirmar]` | Padrão de operação familiar local | Baixa |

## 2. Localização e Indicadores de Jarinu - SP

| Indicador | Dado | Fonte | Confiança |
|---|---|---|---|
| Município / UF | Jarinu - SP | IBGE Cidades | Alta |
| Bairro foco | Vila Nova Trieste (conhecido localmente como Vila Trieste) | Mapcarta / Diretórios locais | Alta |
| Endereço de referência | Av. Atibaia, 3110 / 3380, Vila Nova Trieste, Jarinu - SP, CEP `13242-164` `[a confirmar]` | Serasa Experian / Cardapio.menu | Alta |
| Endereço (Alternativa B - San Matteo) | Av. Ticiano, 410, Vila Nova Trieste, Jarinu - SP `[a confirmar]` | Mylinq | Média |
| Horário típico de operação | Terça a domingo, das `18h30` às `23h30` (fechado às segundas-feiras) | Guia Gourmet / Restaurant Guru | Média |
| População (Censo 2022) | 37.535 habitantes (+57,4% em relação ao Censo 2010) | IBGE Censo 2022 | Alta |
| PIB per capita | R$ 94.483,65 (referência 2023) | IBGE | Alta |
| IDHM | 0,733 (Alto) | Atlas PNUD / IBGE | Alta |

**Leitura de mercado:** Jarinu registrou um crescimento demográfico expressivo (+57,4% entre 2010 e 2022) aliado a um PIB per capita elevado para o porte do município. A Vila Nova Trieste atua como um subcentro residencial e comercial próprio, gerando forte demanda recorrente por delivery noturno de terça a domingo.

## 3. Reputação e Presença Digital Atual

| Canal | Situação Observada na Praça | Fonte | Confiança |
|---|---|---|---|
| Site próprio (domínio próprio) | Não possui (`sem-site`) | Busca web / diretórios | Alta |
| Google / Agregadores (Avellare) | Nota média ~4,3 a 4,4 / 5 com milhares de avaliações; elogios constantes à qualidade da pizza e críticas pontuais à espera em dias de pico | Guia Gourmet / Cardapio.menu / Restaurant Guru | Média |
| Instagram (Avellare) | `@pizzaria_avellare` `[a confirmar]` | Restaurant Guru | Média |
| WhatsApp / Telefone (Avellare) | `(11) 4016-4833` / `(11) 99838-2587` | Agetel / Guia Gourmet | Média |
| WhatsApp / Telefone (San Matteo) | `(11) 4016-3230` / `(11) 97122-0374` | Agetel / Mylinq | Média |
| Marketplaces e diretórios | Presença fragmentada em agregadores passivos (Cardapio.menu, Restaurant Guru) ou plataformas terceiras em concorrentes | Busca web | Média |

## 4. Oferta Típica e Modelo de Receita

- **Linhas de produto:** Pizzas artesanais salgadas (tradicionais e especiais), pizzas doces, bordas recheadas, porções/esfihas e refrigerantes 2L / chopp.
- **Canais de venda:** Salão presencial, retirada no balcão e delivery próprio por bairros de Jarinu (`Vila Nova Trieste`, `Centro de Jarinu`, `Maracanã / Campo Largo`, `Roseiral / Jd. Primavera`, entre outros).
- **Meios de pagamento:** Pix, cartão de crédito/débito na maquininha (entrega ou balcão) e dinheiro em espécie com necessidade de controle de troco.

## 5. Mapa de Processos: Dores vs. Solução Entregue

| Processo | Como Funciona Sem Sistema Próprio | Dor Operacional | Como a Plataforma Pizzaria Vila Trieste Resolve |
|---|---|---|---|
| **Aquisição** | Busca no Google leva a diretórios terceiros desatualizados | Perda de clientes e informações erradas de horário/telefone | Vitrine própria em Next.js 15 com SEO local dinâmico (`generateMetadata`) e status ao vivo |
| **Escolha do Cardápio** | Cliente pede foto/PDF do cardápio no WhatsApp | Troca lenta de mensagens após as 18h30 | Catálogo interativo com fotos WebP, busca instantânea e filtro de disponíveis |
| **Montagem do Pedido** | Cliente digita texto livre ("quero meia calabresa meia frango...") | Erros de tamanho, cálculo errado de meio a meio, esquecimento de borda | `PizzaConfiguratorModal` calcula automaticamente tamanho, maior valor no meio a meio, borda e extras |
| **Pagamento Pix** | Atendente digita chave Pix manualmente e confere valor na calculadora | Atraso no fechamento e erros de digitação de centavos | `PixQrCard` gera QR Code EMVCo oficial com valor exato e `TXID` do pedido (`#VT-1001`) |
| **Cozinha e Produção** | Pedidos espalhados em conversas de WhatsApp e papel | Atraso no pico e esquecimento de observações ("sem cebola") | Quadro KDS em `/admin` com alerta sonoro, 3 colunas de preparo, observações destacadas e impressão 80mm |
| **Balcão e Telefone** | Anotação em bloco de papel fora da fila digital | Conflito de prioridade na cozinha e caixa descentralizado | PDV dedicado em `/admin/balcao` que injeta o pedido direto no mesmo KDS e banco MongoDB |
| **Itens Esgotados** | Cliente pede um sabor que acabou e precisa recomeçar a escolha | Frustração e retrabalho no atendimento | Botão de 1 clique em `/admin` para pausar/ativar disponibilidade do item na vitrine |
| **Fechamento de Caixa** | Soma manual de comandas no fim da noite | Perda de tempo e divergência entre Pix, cartão e dinheiro | Aba `Caixa` em `/admin` com totalizadores automáticos por pagamento e exportação CSV |

## 6. Mapeamento da Concorrência Local

| Estabelecimento | Localização | Posicionamento | Ponto Forte | Fragilidade Digital |
|---|---|---|---|---|
| **Pizzaria & Choperia Avellare** | Av. Atibaia, Vila Nova Trieste | Salão tradicional + delivery | Alta reputação (~4,3–4,4) e tradição no bairro | Ausência de domínio e sistema próprio de pedidos online |
| **San Matteo Pizza Bar** | Av. Ticiano, 410, Vila Nova Trieste | Pizzas, esfihas e refeições | Agilidade de entrega local | Presença restrita a agregadores e links genéricos |
| **Pizzarela** | Vila Nova Trieste | Foco em delivery (broto e grande) | Possui fluxo digital terceirizado | Dependência de ferramenta terceira padronizada |
| **São Luiz / Almi Pizzas** | Vila Nova Trieste | Pizzaria e esfiharia residencial | Proximidade com moradores | Baixa diferenciação visual e digital |

## 7. Personas do Negócio

| Persona | Perfil Comportamental | Principal Objetivo | Proposta de Valor Direta |
|---|---|---|---|
| **Família / Morador da Vila Nova Trieste** | Pede jantar de sexta a domingo entre 19h e 22h pelo smartphone | Escolher sabores meio a meio sem baixar aplicativo nem esperar resposta no chat | "Monte sua pizza em 1 minuto, pague no Pix e envie direto para o forno sem taxa de app" |
| **Cliente de Retirada / Salão** | Mora ou passa pela Av. Atibaia voltando do trabalho | Pedir antecipado para retirar quente no balcão sem pagar frete | Modalidade `Retirada no balcão` com frete grátis e acompanhamento de status `#VT-XXXX` |

## 8. Checklist de Confirmação Pré-Implantação Comercial

Antes de apontar o domínio definitivo do cliente em produção, a equipe comercial valida 4 itens que podem ser preenchidos diretamente na aba **Configurações** de `/admin`:

1. **Razão Social e Nome Fantasia oficial** (`brandName` e `shortCode`).
2. **Número de WhatsApp de atendimento** (`phoneDisplay` e `whatsappDigits`).
3. **Chave Pix oficial da conta PJ/PF da pizzaria** (`pixKey` e `pixMerchantName`).
4. **Tabela revisada de preços e taxas de entrega por bairro de Jarinu** (`menu_items` e `neighborhoods`).
