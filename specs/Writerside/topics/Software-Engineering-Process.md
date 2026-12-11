# Processo de Engenharia de Software

O projeto **Pizzaria Vila Trieste** adota um processo de engenharia de software enxuto, pragmático e orientado à operação real de uma pizzaria de bairro em Jarinu - SP. Em vez de burocracias pesadas ou múltiplos microsserviços difíceis de manter, o processo prioriza simplicidade arquitetural, entregas rápidas em incrementos pequenos e verificação técnica rigorosa antes de cada publicação.

---

## Princípios do Nosso Processo

1. **Arquitetura Unificada e Simples**: frontend, APIs REST e regras de negócio convivem em uma única aplicação full-stack **Next.js 15 (App Router)** com **React 19**, **TypeScript estrito** e **MongoDB 7**. Para um desenvolvedor júnior, isso significa um único repositório para entender, tipagem compartilhada entre cliente e servidor (`src/lib/types.ts`) e zero dor de cabeça sincronizando contratos entre repositórios separados.
2. **Valor Operacional Primeiro**: toda funcionalidade precisa resolver uma dor real da operação noturna da pizzaria — reduzir erros em pedidos meio a meio, eliminar comissões de marketplaces, acelerar o lançamento de pedidos no balcão/telefone e dar visibilidade imediata para o forno (KDS) e para o fechamento de caixa.
3. **Resiliência por Padrão**: a aplicação nunca deve apresentar tela branca para o cliente. A camada de dados (`src/lib/db.ts` e `src/lib/repositories.ts`) faz seed automático no primeiro acesso e possui fallback transparente em memória caso o banco de dados esteja indisponível em ambiente local.
4. **Qualidade Automatizada e Acessibilidade**: nenhum código vai para a branch principal sem passar pela checagem estática do TypeScript (`npm run typecheck`), pelo empacotamento completo de produção (`npm run build`) e pelas diretrizes de acessibilidade **WCAG 2.2 AA** (botões com altura mínima de `44px`, modais nativos `<dialog>` e contraste validado).
5. **Documentação Viva**: as decisões técnicas, histórias de usuário, manual operacional e guias de setup são mantidos junto ao código na pasta `specs/Writerside/`, facilitando o onboarding de qualquer nova pessoa desenvolvedora.

---

## Ciclo de Vida de uma Entrega

```mermaid
flowchart LR
    A["1. Demanda / User Story"] --> B["2. Branch Curta (feat/ ou fix/)"]
    B --> C["3. Implementação Full-Stack Tipada"]
    C --> D["4. Verificação Local (typecheck + build)"]
    D --> E["5. Revisão de PR & Checklist UX/Segurança"]
    E --> F["6. Merge na main & Deploy Container/Standalone"]
```

### Etapas na prática

| Etapa | O que fazemos | Artefatos / Comandos |
|-------|---------------|----------------------|
| **1. Alinhamento** | Lemos a história de usuário e os critérios de aceite documentados em `specs/Writerside/topics/`. | Tópicos `US-001` a `US-020` |
| **2. Isolamento** | Criamos uma branch curta e focada a partir da `main`. | `git checkout -b feat/short-description` |
| **3. Construção** | Implementamos tipos em `src/lib/types.ts`, persistência em `src/lib/repositories.ts`, rota em `src/app/api/` e interface em `src/components/` ou `src/app/`. | Código-fonte em inglês, textos de UI em português |
| **4. Validação** | Executamos checagem de tipos, build de produção e teste funcional mobile/desktop no navegador. | `npm run typecheck && npm run build` |
| **5. Revisão** | Validamos segurança (`x-admin-pin`), ausência de `window.alert()`, acessibilidade por teclado e regras de negócio. | [Diretrizes de Code Review](PR-Code-Review-Guidelines.md) |
| **6. Publicação** | Integramos na `main` com Conventional Commits em inglês e geramos o artefato standalone / imagem Docker `node:24-alpine`. | `docker compose up -d --build` |

---

## Guias de Engenharia desta Seção

Para aprender cada etapa do processo em detalhes, siga os tópicos abaixo na ordem recomendada para novos desenvolvedores:

| Guia | O que você vai aprender |
|------|-------------------------|
| [Configuração do Ambiente Local](Local-Development-Setup.md) | Como subir a aplicação e o MongoDB do zero via Docker Compose (`localhost:3105`) ou Node.js 24 local. |
| [Configuração e Arquitetura da API](Setup-API.md) | Como funcionam os Route Handlers, a conexão MongoDB, o fallback em memória e as variáveis `.env`. |
| [Configuração do Frontend Web](Setup-Web.md) | Como funcionam as páginas App Router, os componentes React 19, o CSS OKLCH com Lei Áurea e as imagens `.webp`. |
| [Visão Geral da Estrutura do Projeto](Project-Structure-Overview.md) | Árvore completa e comentada de cada pasta e arquivo do repositório. |
| [Processo Diário de Desenvolvimento](Development-Process.md) | Passo a passo do dia a dia para pegar uma tarefa, codificar, testar e abrir um Pull Request. |
| [Estratégia de Branches Git](Git-Branching-Strategy.md) | Padrão de branches curtas e mensagens de commit com Conventional Commits em inglês. |
| [Pipeline de CI/CD Explicado](CI-CD-Pipeline-Explained.md) | Como funcionam as etapas de verificação estática, build standalone e imagem Docker multi-stage. |
| [Configuração do Pipeline de CI/CD](CI-CD-Pipeline.md) | Workflow completo de GitHub Actions pronto para uso com Node.js 24. |
| [Guia de Estilo de Código](Code-Style-Guide.md) | Regras de nomenclatura em inglês, textos de UI em português, TypeScript estrito e acessibilidade. |
| [Estratégia de Testes](Testing-Strategy.md) | Como combinamos checagem de tipos, testes unitários de regras puras, testes de API e validação manual. |
| [Como Escrever um Teste Unitário](How-to-Write-a-Unit-Test.md) | Tutorial prático testando o gerador de BR Code Pix (`pix.ts`) e o horário da loja (`store-hours.ts`). |
| [Diretrizes de Revisão de Código (PR)](PR-Code-Review-Guidelines.md) | Checklist objetivo para revisar Pull Requests antes do merge. |
| [Boas Práticas de Logs e Erros](Logging-Best-Practices.md) | Como registrar erros estruturados no servidor sem expor detalhes internos ao cliente. |
| [Verificação de Saúde (Health Probes)](Health-Probes.md) | Como monitorar a saúde do container MongoDB e das rotas HTTP da aplicação. |
| [Acompanhamento Diário (Daily Standups)](Daily-Standups.md) | Modelo enxuto de comunicação diária e assíncrona de progresso e bloqueios. |
