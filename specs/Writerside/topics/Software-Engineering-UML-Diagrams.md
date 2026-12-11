# Diagramas UML de Engenharia de Software

Esta seção reúne os seis diagramas da Unified Modeling Language (UML) que documentam a arquitetura e o comportamento real do sistema da **Pizzaria Vila Trieste**, construído com **Next.js 15 App Router**, **React 19**, **TypeScript**, **MongoDB 7** e **Docker Compose**.

Para quem está começando na carreira de desenvolvimento, a UML funciona como o mapa da aplicação antes de abrir dezenas de arquivos de código. Em vez de tentar adivinhar como um pedido sai do modal de pizza meio a meio e chega até a tela da cozinha (KDS), cada diagrama mostra o sistema sob um ângulo diferente: quem usa, quais dados existem, como as funções conversam em tempo de execução e onde os contêineres rodam.

## Índice dos Diagramas UML

| Tópico | Tipo de Diagrama | O que você vai aprender | Foco no Código (`web/`) |
|--------|------------------|-------------------------|-------------------------|
| [Diagramas de Caso de Uso](UML-Use-Case-Diagrams.md) | Comportamental (`flowchart LR`) | Quem são os atores reais da pizzaria e quais funcionalidades cada perfil acessa. | Rotas `/`, `/admin`, `/admin/balcao` e `/admin/pedidos/[id]` |
| [Diagramas de Classes](UML-Class-Diagrams.md) | Estrutural (`classDiagram`) | Como as entidades de domínio se relacionam e quais tipos garantem segurança fim a fim. | `src/lib/types.ts` e `src/lib/seed-data.ts` |
| [Diagramas de Sequência](UML-Sequence-Diagrams.md) | Interação (`sequenceDiagram`) | A ordem cronológica das chamadas HTTP, geração de Pix BR Code e consultas ao MongoDB. | `CartDrawer.tsx`, `src/app/api/**/route.ts`, `repositories.ts` |
| [Diagramas de Atividades](UML-Activity-Diagrams.md) | Comportamental (`stateDiagram-v2` / `flowchart TD`) | As transições de status do pedido na cozinha e a regra de negócio de abertura da loja. | `src/lib/store-hours.ts` e `PATCH /api/orders/[id]` |
| [Diagramas de Componentes](UML-Component-Diagrams.md) | Estrutural (`flowchart TD`) | Como os componentes React conversam com os Route Handlers e módulos de domínio. | `src/components/*`, `src/app/*` e `src/lib/*` |
| [Diagramas de Implantação](UML-Deployment-Diagrams.md) | Infraestrutura (`flowchart LR`) | Como a aplicação Next.js standalone e o banco MongoDB 7 executam em contêineres isolados. | `web/Dockerfile` e `web/docker-compose.yml` |

## Visão Geral de Como os Diagramas se Conectam

O fluxo abaixo resume em qual momento do desenvolvimento você deve consultar cada diagrama ao dar manutenção ou criar uma funcionalidade nova no projeto.

```mermaid
flowchart LR
    UC["1. Casos de Uso - O que o usuario precisa fazer"]
    CL["2. Classes - Quais interfaces modelam os dados"]
    CP["3. Componentes - Onde cada responsabilidade mora"]
    SQ["4. Sequencia - Como front, API e banco interagem"]
    AC["5. Atividades - Regras de estado e decisoes"]
    DP["6. Implantacao - Como rodar no Docker Compose"]

    UC --> CL
    CL --> CP
    CP --> SQ
    SQ --> AC
    AC --> DP
```

## Guia Prático de Leitura para Desenvolvedores Júnior

### Diagramas Estruturais (O que existe no código)
- **Classes (`UML-Class-Diagrams.md`)**: embora o projeto use TypeScript funcional e componentes React em vez de programação orientada a objetos clássica, o diagrama de classes representa fielmente as `interfaces` e `type unions` de `src/lib/types.ts`. Sempre que precisar adicionar um campo novo ao pedido ou ao cardápio, comece olhando este diagrama.
- **Componentes (`UML-Component-Diagrams.md`)**: mostra a divisão entre Server Components (`src/app/page.tsx`), Client Components interativos (`StorefrontClient`, `PizzaConfiguratorModal`, `CartDrawer`, `PixQrCard`), Route Handlers REST (`src/app/api/*`) e a camada de persistência (`src/lib/repositories.ts` e `src/lib/db.ts`).
- **Implantação (`UML-Deployment-Diagrams.md`)**: ilustra as portas de rede, variáveis de ambiente e volumes persistentes definidos em `web/docker-compose.yml`, evitando confusão entre portas internas do Docker (`3000`, `27017`) e portas expostas no host (`3105`, `27022`).

### Diagramas Comportamentais (Como o sistema funciona em execução)
- **Casos de Uso (`UML-Use-Case-Diagrams.md`)**: delimita o que é público (cardápio digital, personalização de pizza, checkout com Pix e WhatsApp, rastreamento por código `#VT-1001`) e o que exige autenticação via cabeçalho `x-admin-pin` (painel KDS, PDV de balcão, CRUD de produtos e configurações).
- **Sequência (`UML-Sequence-Diagrams.md`)**: acompanha passo a passo uma requisição desde o clique do usuário no navegador até o `insertOne` ou `findOneAndUpdate` no MongoDB, incluindo o fallback automático em memória quando `MONGODB_URI` não está disponível.
- **Atividades e Estados (`UML-Activity-Diagrams.md`)**: detalha o ciclo de vida operacional do pedido (`novo` até `concluido` ou `cancelado`) e o algoritmo que decide se o forno está aberto considerando o fuso `America/Sao_Paulo` e o modo manual (`auto`, `open`, `closed`).

## Padrões de Documentação Adotados

1. **Fidelidade ao código-fonte**: todos os nomes de propriedades, endpoints, tipos e arquivos correspondem exatamente ao diretório `web/src`.
2. **Mermaid versionado em Markdown**: todos os diagramas são escritos diretamente em blocos `mermaid` dentro dos arquivos `.md`, permitindo revisão em Pull Requests junto com alterações de código.
3. **Sem dependências fantasma**: apenas recursos implementados e verificáveis na aplicação real são modelados.
