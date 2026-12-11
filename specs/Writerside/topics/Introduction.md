# Boas-vindas à Documentação da Pizzaria Vila Trieste

Bem-vindo à documentação oficial da **Pizzaria Vila Trieste**, uma plataforma web full-stack de cardápio digital, autoatendimento com pagamento via Pix, integração direta com WhatsApp e gestão operacional completa para pizzarias artesanais.

Este guia foi escrito de forma direta, prática e didática para que **desenvolvedores juniores**, engenheiros de software e operadores do sistema compreendam rapidamente como a aplicação funciona, como dar manutenção no código e como publicar novas versões com segurança.

## Visão Geral da Solução

A plataforma resolve o gargalo clássico de pizzarias de bairro — atendimento manual congestionado no WhatsApp em horários de pico e altas taxas de comissão cobradas por marketplaces — entregando uma operação digital própria, rápida e sem intermediários:

- **Cardápio Online Interativo (`/`):** Catálogo responsivo com busca instantânea por ingrediente ou nome, filtro por categorias (`tradicionais`, `especiais`, `doces`, `bebidas`), filtro de disponibilidade em tempo real e ordenação por destaques, menor preço, maior preço ou ordem alfabética.
- **Montador de Pizza Meio a Meio (`PizzaConfiguratorModal.tsx`):** Modal largo em duas colunas que permite escolher tamanho (`Broto`, `Média`, `Grande`), combinar até dois sabores com cálculo automático pelo maior valor, selecionar borda recheada, adicionar ingredientes extras e registrar observações por item.
- **QR Code Pix BR Code Estático (`src/lib/pix.ts` e `PixQrCard.tsx`):** Geração local de payload Pix no padrão oficial EMVCo do Banco Central com cálculo de checksum `CRC16-CCITT`, valor exato do pedido, identificador `TXID` vinculado ao código da comanda (ex.: `#VT-1001`) e botão "Pix Copia e Cola" sem depender de gateways pagos.
- **Checkout Estruturado via WhatsApp (`CartDrawer.tsx`):** Sacola lateral persistente com identificação rápida sem senha, cálculo automático de taxa de entrega por bairro de Jarinu - SP, gravação do pedido no banco de dados e abertura automática da mensagem formatada em `https://wa.me/`.
- **Acompanhamento de Pedido ao Vivo (`#acompanhar`):** Consulta pública pelo código do pedido (`#VT-1001`) exibindo em tempo real se a pizza está na fila, no forno ou em rota de entrega.
- **Painel KDS e Gestão (`/admin`):** *Kitchen Display System* em três colunas (`Novos pedidos`, `No forno / Preparo`, `Em rota / Balcão`) com sincronização automática a cada 15 segundos, alerta sonoro via Web Audio API, impressão térmica de comanda (80mm), histórico de pedidos, CRUD completo de produtos e configurações dinâmicas da loja.
- **PDV Balcão e Telefone (`/admin/balcao`):** Frente de caixa ágil para atendentes lançarem pedidos presenciais ou recebidos por ligação telefônica direto na fila da cozinha, com opção de exibir o QR Code Pix na tela e imprimir a comanda imediatamente.
- **Fechamento de Caixa e Exportação CSV (`/admin` -> `Caixa`):** Consolidação financeira dos pedidos válidos separados por meio de pagamento (`Pix`, `Cartão`, `Dinheiro`), total de taxas de entrega, ticket médio e exportação de relatório `.csv` compatível com Excel.

## Público-Alvo desta Documentação

| Perfil | Como aproveitar este guia |
|---|---|
| **Desenvolvedores Juniores** | Entender a arquitetura full-stack em Next.js App Router, regras de negócio, tipagem TypeScript e fluxo de dados com MongoDB |
| **Arquitetos e Tech Leads** | Consultar decisões arquiteturais (ADRs), requisitos não funcionais, modelagem de banco e contratos de API REST |
| **QA e Testadores** | Validar critérios de aceitação, regras de cálculo de preços, acessibilidade WCAG 2.2 AA e cenários de fallback sem banco |
| **Operação e Produto** | Compreender o plano comercial, regras de horário automático da loja, operação do KDS, PDV e fechamento de caixa |

## Estrutura da Documentação (4Ps)

A documentação está organizada seguindo os **4Ps da Engenharia de Software** (Produto, Projeto, Pessoas e Processo):

| Seção | Conteúdo Principal |
|---|---|
| **Produto** | 4Ps, Dossiê de Mercado, Plano de Conversão, Regras de Domócio (BDR), Requisitos (RF/RNF), ADRs, Tecnologias, Design System, Arquitetura da Informação, UML, C4 e API |
| **Projeto** | Escopo do MVP, Milestones, Épicos, Histórias de Usuário (`US-001` a `US-020`), Roadmap, Labels e Iterações |
| **Pessoas** | Manual do Usuário (Cliente, Cozinha e Atendente de Balcão), Solução de Problemas Comuns e Mapa do Site |
| **Processo** | Configuração do Ambiente Local, Docker Compose, Estrutura de Pastas, Git, CI/CD, Guia de Estilo de Código, Testes, Logs e Health Probes |

## Visão Geral da Stack Tecnológica

Toda a aplicação reside no diretório `web/` como um monólito modular moderno em TypeScript:

| Camada | Tecnologia | Papel na Plataforma |
|---|---|---|
| **Framework Full-Stack** | Next.js 15 (`next@^15.3.0`, compatível com linha 15.x/15.5 App Router) | Server Components para SEO e carregamento inicial rápido + Route Handlers (`/api/*`) no mesmo projeto |
| **Interface de Usuário** | React 19 (`react@^19.0.0`) + TypeScript (`typescript@^5.8.0`) | Componentes interativos reativos e tipagem estática ponta a ponta |
| **Banco de Dados** | MongoDB 7 (`mongo:7` + driver oficial `mongodb@^6.15.0`) | Persistência de cardápio, pedidos, contadores atômicos e configurações da loja, com fallback em memória |
| **Estilização e Design System** | CSS Puro (`src/app/globals.css`) com `OKLCH` e Lei Áurea (`φ = 1.618`) | Zero dependência de bibliotecas de UI pesadas, alto desempenho e contraste WCAG 2.2 AA |
| **Animações e Ícones** | Anime.js (`animejs@^4.0.0`) + Lucide React (`lucide-react@^1.90.0`) | Microinterações suaves respeitando `prefers-reduced-motion` e iconografia vetorial limpa |
| **Pagamentos Instantâneos** | `qrcode` (`qrcode@^1.5.4`) + gerador EMVCo próprio (`src/lib/pix.ts`) | Renderização de QR Code Pix estático com valor exato e código Copia e Cola |
| **Infraestrutura e Deploy** | Docker (`node:24-alpine` standalone) + Docker Compose | Empacotamento reprodutível dos contêineres `vilatrieste-mongodb` e `vilatrieste-web-next` |

## Por Onde Começar

Escolha a trilha ideal para a sua tarefa atual:

- **Subir o projeto na sua máquina agora:** Siga o guia [Configuração do Ambiente Local](Local-Development-Setup.md).
- **Entender o que o sistema faz e quais limites técnicos respeitar:** Leia os [Requisitos de Engenharia de Software](Software-Engineering-Requirements.md) e as [Regras de Negócio e Domínio (BDR)](BDR.md).
- **Integrar ou depurar rotas de backend:** Consulte a [Documentação da API](API-Documentation.md).
- **Acompanhar funcionalidades entregues passo a passo:** Navegue pelas [Histórias de Usuário](User-Stories.md).
