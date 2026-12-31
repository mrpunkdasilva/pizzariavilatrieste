# Graph Report - pizzaria-vilatrieste  (2026-12-31)

## Corpus Check
- 89 files · ~444,182 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 3, .xml 3, .list 2)

## Summary
- 946 nodes · 1355 edges · 52 communities (50 shown, 2 thin omitted)
- Extraction: 92% EXTRACTED · 8% INFERRED · 0% AMBIGUOUS · INFERRED: 110 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `68a13031`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- repositories.ts
- formatBRL
- REST API Standards
- Information Architecture
- Requisitos de Negócio e Domínio (BDR)
- Testing Strategy
- CI/CD Pipeline Explained
- Problemas Comuns e Como Resolvê-los
- package.json
- Software-Engineering-UML-Diagrams.md
- C4 Code Diagram
- 3. Collections
- Logging Best Practices
- Code Style Guide
- Development Process
- PR Code Review Guidelines
- compilerOptions
- Page Wireframes
- P1 — Produto (O Que Construímos)
- Git Branching Strategy
- How to Write a Unit Test
- getMongoDb
- 3. Explicação Didática por Camada (Guia para Devs Juniores)
- Daily Standups
- getStoreSettings
- Plano de Conversão Comercial
- Health Probes
- Configuração e Arquitetura da API
- Pizzaria Vila Trieste — Digital Menu, Ordering & Admin Panel
- Dossiê de Mercado e Lead
- Catálogo Completo (`US-001` a `US-020`)
- menu/route.ts
- Padronização de Labels
- Rito Prático de Cada Iteração
- Fase 2 — Automação Financeira, Hardware e Retenção (Futura)
- US-003: Motor de Horário de Funcionamento e Configurações Base
- US-004: Catálogo Interativo com Filtros, Busca e Ordenação
- US-005: Modal Montador de Pizzas com Tamanhos, Meio a Meio e Bordas
- US-006: Adição Rápida de Bebidas e Indicadores na Sacola
- US-007: Identificação Rápida do Cliente sem Senha
- Épicos do Produto (Epics)
- US-001: Configuração Full-Stack Next.js 15, MongoDB 7 e Docker
- US-002: Design System na Lei Áurea, Paleta OKLCH e Acessibilidade
- CI/CD Pipeline (Web)
- Marcos do Projeto (Milestones)
- Configuração e Arquitetura do Frontend Web
- Mapa do Site (Sitemap)
- Visão Geral da Estrutura do Projeto
- Processo de Engenharia de Software
- [code]/route.ts

## God Nodes (most connected - your core abstractions)
1. `formatBRL()` - 21 edges
2. `getMongoDb()` - 18 edges
3. `PixQrCard()` - 17 edges
4. `isAdminAuthorized()` - 17 edges
5. `MenuItem` - 16 edges
6. `compilerOptions` - 16 edges
7. `Testing Strategy` - 16 edges
8. `StoreSettings` - 15 edges
9. `StorefrontClient()` - 14 edges
10. `getStoreSettings()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `HTTP Methods` --references--> `DELETE()`  [INFERRED]
  projects/pizzaria-vilatrieste/specs/Writerside/topics/API-Design-Guidelines.md → projects/pizzaria-vilatrieste/web/src/app/api/menu/[id]/route.ts
- `3. Endpoints REST da API` --references--> `DELETE()`  [INFERRED]
  projects/pizzaria-vilatrieste/specs/Writerside/topics/Sitemap.md → projects/pizzaria-vilatrieste/web/src/app/api/menu/[id]/route.ts
- `3.1 Next.js 15 (App Router) + React 19` --references--> `DELETE()`  [INFERRED]
  projects/pizzaria-vilatrieste/specs/Writerside/topics/Used-Technologies.md → projects/pizzaria-vilatrieste/web/src/app/api/menu/[id]/route.ts
- `Arquivos Implementados` --references--> `generateMetadata()`  [INFERRED]
  projects/pizzaria-vilatrieste/specs/Writerside/topics/US-002-design-system-golden-ratio.md → projects/pizzaria-vilatrieste/web/src/app/layout.tsx
- `Arquivos Implementados` --references--> `CustomerProfile`  [INFERRED]
  projects/pizzaria-vilatrieste/specs/Writerside/topics/US-007-passwordless-customer-login.md → projects/pizzaria-vilatrieste/web/src/components/CartDrawer.tsx

## Import Cycles
- None detected.

## Communities (52 total, 2 thin omitted)

### Community 0 - "repositories.ts"
Cohesion: 0.07
Nodes (67): lucide-react, next, react, Contexto, 1. Catálogo e Categorias de Produtos, 3. Banco de Dados de Documentos (`MongoDB 7`), 4.2 Matriz de Riscos e Mitigações, 1. Ciclo de Vida do Pedido (`OrderStatus`) (+59 more)

### Community 1 - "formatBRL"
Cohesion: 0.09
Nodes (44): 5.1 Normalização Inteligente da Chave Pix (`normalizePixKey`), 5.2 Estrutura de Campos EMVCo e Checksum `CRC16-CCITT`, 5. Pagamento Pix BR Code EMVCo (`src/lib/pix.ts`), Mapa de Navegação da Documentação C4, 3. QR Code Pix recusado pelo aplicativo do banco, Causa, Como resolver, Sintoma (+36 more)

### Community 2 - "REST API Standards"
Cohesion: 0.05
Nodes (39): API Checklist, API Design Guidelines, Channel Naming, Client → Server, Connection, Documentation Standards, Error Response Format, Events (+31 more)

### Community 3 - "Information Architecture"
Cohesion: 0.05
Nodes (37): ADR-001: Arquitetura Full-Stack Unificada em Next.js 15 App Router, ADR-002: MongoDB 7 com Auto-Seed e Fallback Transparente em Memória, ADR-003: Design System em CSS Puro com Espaço OKLCH e Lei Áurea (`φ = 1.618`), ADR-004: Pagamento Pix Estático BR Code EMVCo Gerado Localmente (Sem Gateway), ADR-005: Identificação Sem Senha para Clientes e Autenticação por PIN para Operação, ADR-006: Separação entre `.env` (Infraestrutura e Seed) e `StoreSettings` (Configuração Viva no Banco), Consequências, Consequências (+29 more)

### Community 4 - "Requisitos de Negócio e Domínio (BDR)"
Cohesion: 0.05
Nodes (38): 2.1 Multiplicadores de Tamanho (`PIZZA_SIZES`), 2.2 Regra Comercial do Meio a Meio (Maior Valor), 2.3 Bordas Recheadas (`CRUST_OPTIONS`) e Adicionais (`EXTRA_OPTIONS`), 2.4 Chave de Agrupamento na Sacola (`cartKey`), 2. Precificação de Pizzas: Tamanhos, Meio a Meio, Bordas e Extras, 3. Modalidades de Atendimento e Taxas de Entrega em Jarinu, 4. Controle de Horário de Funcionamento (`src/lib/store-hours.ts`), 6.1 Geração do Código `#VT-XXXX` (+30 more)

### Community 5 - "Testing Strategy"
Cohesion: 0.05
Nodes (41): AAA Pattern, Angular Component Testing, Angular Service Testing, Authentication Flow, Code Coverage, Common Mocking Patterns, Component Tests, Configuration (+33 more)

### Community 6 - "CI/CD Pipeline Explained"
Cohesion: 0.05
Nodes (39): API `.gitlab-ci.yml`, API Pipeline, API Repository, Automatic Rollback, CI/CD Pipeline Explained, Deployment Fails, Deployment Strategy, Docs `.gitlab-ci.yml` (+31 more)

### Community 7 - "Problemas Comuns e Como Resolvê-los"
Cohesion: 0.05
Nodes (36): 1. Versão incorreta do Node.js ao rodar localmente, 2. Conflito de portas no Docker Compose (`3105` ou `27022`), 4. Erro `401` (`PIN administrativo inválido.`) no Painel ou na API, 5. Loja fechada retornando `409 Conflict` ao criar pedido, 6. Pedidos e alterações somem ao reiniciar o servidor Next.js, Causa, Causa, Causa (+28 more)

### Community 8 - "package.json"
Cohesion: 0.06
Nodes (32): animejs, mongodb, qrcode, react-dom, @types/node, @types/qrcode, @types/react, @types/react-dom (+24 more)

### Community 9 - "Software-Engineering-UML-Diagrams.md"
Cohesion: 0.06
Nodes (24): Diagramas Comportamentais (Como o sistema funciona em execução), Diagramas UML de Engenharia de Software, Guia Prático de Leitura para Desenvolvedores Júnior, Padrões de Documentação Adotados, Visão Geral de Como os Diagramas se Conectam, Índice dos Diagramas UML, Arquitetura de Componentes (`web/src`), Diagramas de Componentes (UML) (+16 more)

### Community 10 - "C4 Code Diagram"
Cohesion: 0.07
Nodes (24): AI catalogue and provider, C4 Code Diagram, Domain model (Mongoose schemas), Enumerations, Notes, API components, Backend, C4 Component Diagram (+16 more)

### Community 11 - "3. Collections"
Cohesion: 0.07
Nodes (28): 10. Retention and Lifecycle, 11. Scaling Roadmap, 1. Design Principles, 2. Collection Topology, 3.10 `ai_models` (model catalog, FR-03.1 / FR-03.2), 3.11 `outbox_messages` (reliable event publishing), 3.1 `users`, 3.2 `refresh_tokens` (+20 more)

### Community 12 - "Logging Best Practices"
Cohesion: 0.08
Nodes (26): Backend Logging (Pino), Correlation IDs, DO Log, DON'T Log, Frontend Logging, Generating Correlation IDs, Installation, Key Metrics (+18 more)

### Community 13 - "Code Style Guide"
Cohesion: 0.08
Nodes (24): Angular Standards, Backend (NestJS) Standards, Code Review Checklist, Code Style Guide, Component Structure, Controller Standards, DTO Standards, Error Handling (+16 more)

### Community 14 - "Development Process"
Cohesion: 0.09
Nodes (23): Commit Examples, Commit Message Hook, Communication Channels, Continuous Improvement, Conventional Commits, Definition of Done, Definition of Ready, Development Process (+15 more)

### Community 15 - "PR Code Review Guidelines"
Cohesion: 0.09
Nodes (23): Approval Requirements, Backend, Before Creating a PR, Comment Examples, Common Issues to Watch For, Documentation, Frontend, Functionality (+15 more)

### Community 16 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 17 - "Page Wireframes"
Cohesion: 0.11
Nodes (18): 1. Login Page, 2. Dashboard, 3. Image Upload, 4. Image Processing, 5. Processing Queue, 6. Project Detail, Accessibility Requirements, Color Palette (+10 more)

### Community 18 - "P1 — Produto (O Que Construímos)"
Cohesion: 0.11
Nodes (17): 1.1 Visão do Produto, 1.2 Objetivos de Negócio, 1.3 Perfis de Usuário, 1.4 Escopo Completo Entregue, 1.5 Arquitetura Técnica Entregue, 2.1 Metodologia Iterativa, 2.2 Fases de Engenharia, 2.3 Garantia de Qualidade e Testes (+9 more)

### Community 19 - "Git Branching Strategy"
Cohesion: 0.12
Nodes (17): Branch Naming Convention, Branch Overview, Branch Types, Cleanup, Commit Convention, Commit Types, Completing a Feature, `develop` Branch (+9 more)

### Community 20 - "How to Write a Unit Test"
Cohesion: 0.12
Nodes (16): Common Mocking Patterns, Debugging Failing Tests, Do's, Don'ts, Example: UserController, Example: UserService.findById, How to Write a Unit Test, Mocking External Services (+8 more)

### Community 21 - "getMongoDb"
Cohesion: 0.23
Nodes (14): 2. Route Handlers da API (`src/app/api`), 3. Módulos de Domínio (`src/lib`), Responsabilidade de Cada Camada, DELETE(), PATCH(), GET(), PATCH(), VALID_STATUSES (+6 more)

### Community 22 - "3. Explicação Didática por Camada (Guia para Devs Juniores)"
Cohesion: 0.15
Nodes (12): 1. Visão Resumida das Dependências (`web/package.json`), 2. Infraestrutura e Contêineres (`docker-compose.yml` e `Dockerfile`), 3.1 Next.js 15 (App Router) + React 19, 3.2 Driver Nativo `mongodb` vs. Mongoose, 3.3 `qrcode` e Pagamentos Pix, 3.4 `animejs` (v4) com Acessibilidade, 3.5 `lucide-react` e APIs Nativas do Navegador, 3. Explicação Didática por Camada (Guia para Devs Juniores) (+4 more)

### Community 23 - "Daily Standups"
Cohesion: 0.17
Nodes (12): Blocked Tasks Protocol, Daily Standups, Do's, Don'ts, Escalation Path, Meeting Format, Metrics Tracked, Remote Participation Guidelines (+4 more)

### Community 25 - "getStoreSettings"
Cohesion: 0.24
Nodes (9): 1. Páginas e Renderização (`web/src/app/`), Definição de Pronto (DoD), dynamic, GET(), PATCH(), web_src_app_globals, generateMetadata(), getStoreSettings() (+1 more)

### Community 27 - "Plano de Conversão Comercial"
Cohesion: 0.18
Nodes (10): 1. Qualificação do Lead e Veredito, 2. Posicionamento da Oferta e Cálculo de ROI, 3. Script de Abordagem Inicial no WhatsApp (D0), 4. Cadência Comercial Consultiva, 5. Contorno de Objeções Reais, 6. Roteiro de Demonstração ao Vivo (30 Minutos), Faixas de Escopo Comercial, Justificativa Prática de ROI para o Lojista (+2 more)

### Community 28 - "Health Probes"
Cohesion: 0.20
Nodes (10): Container healthcheck (Docker Compose), Endpoints, Health Probes, How each dependency is checked, Kubernetes probes, Measured response time, Related, Response (+2 more)

### Community 29 - "Configuração e Arquitetura da API"
Cohesion: 0.20
Nodes (10): 1. Estrutura das Rotas em `web/src/app/api/`, 2. Conexão com o MongoDB (`src/lib/db.ts`), 3. Repositórios, Seed Automático e Fallback em Memória (`src/lib/repositories.ts`), 4. Proteção Administrativa (`x-admin-pin`), 5. Variáveis de Ambiente (`web/.env`), 6. Testando a API pelo Terminal, Coleções utilizadas no banco `pizzaria_vilatrieste`, Como funciona o Fallback em Memória (+2 more)

### Community 30 - "Pizzaria Vila Trieste — Digital Menu, Ordering & Admin Panel"
Cohesion: 0.22
Nodes (8): Application routes (`web/`), Environment variables, Option 1: Docker Compose (MongoDB + Next.js), Option 2: Local Node.js dev server, Pizzaria Vila Trieste — Digital Menu, Ordering & Admin Panel, Repository structure, Running locally, Scripts (`web/`)

### Community 31 - "Dossiê de Mercado e Lead"
Cohesion: 0.22
Nodes (8): 1. Identidade e Cadastro na Praça, 2. Localização e Indicadores de Jarinu - SP, 3. Reputação e Presença Digital Atual, 4. Oferta Típica e Modelo de Receita, 6. Mapeamento da Concorrência Local, 7. Personas do Negócio, 8. Checklist de Confirmação Pré-Implantação Comercial, Dossiê de Mercado e Lead

### Community 32 - "Catálogo Completo (`US-001` a `US-020`)"
Cohesion: 0.22
Nodes (9): Catálogo Completo (`US-001` a `US-020`), Definição de Preparado — Definition of Ready (DoR), Definição de Pronto — Definition of Done (DoD), Histórias de Usuário (User Stories), M1 — Fundação e Infraestrutura, M2 — Cardápio e Personalização, M3 — Sacola, Pix e Checkout WhatsApp, M4 — Painel KDS, PDV Balcão e Gestão (+1 more)

### Community 33 - "menu/route.ts"
Cohesion: 0.31
Nodes (7): dynamic, GET(), POST(), dynamic, HomePage(), createMenuItem(), getMenuItems()

### Community 34 - "Padronização de Labels"
Cohesion: 0.25
Nodes (6): 1. Labels de Tipo (`type:*`), 2. Labels de Área (`area:*`), 3. Labels de Prioridade (`priority:*`), Convenção de Branches e Commits Associada, Padronização de Labels, Regras Gerais de Uso

### Community 35 - "Rito Prático de Cada Iteração"
Cohesion: 0.25
Nodes (8): 1. Seleção e Refinamento (DoR), 2. Implementação Vertical, 3. Verificação Técnica Local, 4. Revisão Operacional (Demo Real), Ciclo de Iterações (Iterations), Cronograma das Iterações Executadas, Filosofia de Sprints Curtos, Rito Prático de Cada Iteração

### Community 36 - "Fase 2 — Automação Financeira, Hardware e Retenção (Futura)"
Cohesion: 0.25
Nodes (8): 1. Pix Dinâmico com Webhook Bancário (`COB` API Pix), 2. Impressão Térmica Direta ESC/POS via USB ou Rede Local, 3. Motor de Cupons de Desconto e Promoções da Semana, 4. Programa de Fidelidade Vinculado ao Telefone, Fase 1 — Plataforma Operacional Completa (Entregue), Fase 2 — Automação Financeira, Hardware e Retenção (Futura), Planejamento de Evolução (Roadmap), Visão Macro das Fases

### Community 37 - "US-003: Motor de Horário de Funcionamento e Configurações Base"
Cohesion: 0.25
Nodes (8): Arquivos Implementados, Critérios de Aceitação, Definição de Pronto (DoD), Exemplo Real do Cálculo por Fuso Horário (`src/lib/store-hours.ts`), História de Usuário, Metadados, Tarefas Técnicas e Arquivos Relacionados, US-003: Motor de Horário de Funcionamento e Configurações Base

### Community 38 - "US-004: Catálogo Interativo com Filtros, Busca e Ordenação"
Cohesion: 0.25
Nodes (8): Arquivos Implementados, Critérios de Aceitação, Definição de Pronto (DoD), Exemplo Real da Filtragem e Ordenação (`src/components/StorefrontClient.tsx`), História de Usuário, Metadados, Tarefas Técnicas e Arquivos Relacionados, US-004: Catálogo Interativo com Filtros, Busca e Ordenação

### Community 39 - "US-005: Modal Montador de Pizzas com Tamanhos, Meio a Meio e Bordas"
Cohesion: 0.25
Nodes (8): Arquivos Implementados, Critérios de Aceitação, Definição de Pronto (DoD), Exemplo Real da Precificação Meio a Meio (`src/components/PizzaConfiguratorModal.tsx`), História de Usuário, Metadados, Tarefas Técnicas e Arquivos Relacionados, US-005: Modal Montador de Pizzas com Tamanhos, Meio a Meio e Bordas

### Community 40 - "US-006: Adição Rápida de Bebidas e Indicadores na Sacola"
Cohesion: 0.25
Nodes (8): Arquivos Implementados, Critérios de Aceitação, Definição de Pronto (DoD), Exemplo Real do Mapa de Quantidades e Adição Rápida (`src/components/StorefrontClient.tsx`), História de Usuário, Metadados, Tarefas Técnicas e Arquivos Relacionados, US-006: Adição Rápida de Bebidas e Indicadores na Sacola

### Community 41 - "US-007: Identificação Rápida do Cliente sem Senha"
Cohesion: 0.25
Nodes (8): Arquivos Implementados, Critérios de Aceitação, Definição de Pronto (DoD), Exemplo Real do Perfil Persistente (`src/components/CartDrawer.tsx`), História de Usuário, Metadados, Tarefas Técnicas e Arquivos Relacionados, US-007: Identificação Rápida do Cliente sem Senha

### Community 42 - "Épicos do Produto (Epics)"
Cohesion: 0.29
Nodes (7): EPIC-01: Fundação Full-Stack & Design System, EPIC-02: Cardápio Interativo & Montador de Pizzas, EPIC-03: Sacola, Pagamento Pix & Checkout WhatsApp, EPIC-04: Operação de Cozinha KDS & PDV Balcão, EPIC-05: Gestão Comercial, Caixa & Configurações, Visão Geral dos 5 Épicos, Épicos do Produto (Epics)

### Community 43 - "US-001: Configuração Full-Stack Next.js 15, MongoDB 7 e Docker"
Cohesion: 0.29
Nodes (7): Arquivos Implementados, Critérios de Aceitação, Exemplo Real da Conexão Resiliente (`src/lib/db.ts`), História de Usuário, Metadados, Tarefas Técnicas e Arquivos Relacionados, US-001: Configuração Full-Stack Next.js 15, MongoDB 7 e Docker

### Community 44 - "US-002: Design System na Lei Áurea, Paleta OKLCH e Acessibilidade"
Cohesion: 0.29
Nodes (7): Arquivos Implementados, Critérios de Aceitação, Exemplo Real dos Tokens na Lei Áurea e OKLCH (`src/app/globals.css`), História de Usuário, Metadados, Tarefas Técnicas e Arquivos Relacionados, US-002: Design System na Lei Áurea, Paleta OKLCH e Acessibilidade

### Community 45 - "CI/CD Pipeline (Web)"
Cohesion: 0.33
Nodes (6): Blocking merges (administrator steps), Cache, CI/CD Pipeline (Web), Duration and coverage, Project variables, Stages

### Community 46 - "Marcos do Projeto (Milestones)"
Cohesion: 0.33
Nodes (6): M1 — Fundação e Infraestrutura, M2 — Cardápio e Personalização, M3 — Sacola, Pix e Checkout WhatsApp, M4 — Painel KDS, PDV Balcão e Gestão, Marcos do Projeto (Milestones), Resumo Executivo dos Marcos

### Community 47 - "Configuração e Arquitetura do Frontend Web"
Cohesion: 0.33
Nodes (5): 2. Componentes Reutilizáveis (`web/src/components/`), 3. Sistema de Estilos: OKLCH e Lei Áurea (`globals.css`), 4. Imagens Otimizadas em `web/public/images/`, 5. Build Standalone (`next.config.ts`), Configuração e Arquitetura do Frontend Web

### Community 48 - "Mapa do Site (Sitemap)"
Cohesion: 0.33
Nodes (5): 1. Páginas e Seções Públicas, 2. Páginas Administrativas e Operacionais, 3. Endpoints REST da API, Mapa do Site (Sitemap), Visão Geral da Navegação e Rotas

### Community 49 - "Visão Geral da Estrutura do Projeto"
Cohesion: 0.40
Nodes (4): 1. Árvore Completa do Repositório, 2. Onde Mexer em Cada Tipo de Tarefa?, 3. Atalho de Importação (`@/*`), Visão Geral da Estrutura do Projeto

### Community 50 - "Processo de Engenharia de Software"
Cohesion: 0.40
Nodes (5): Ciclo de Vida de uma Entrega, Etapas na prática, Guias de Engenharia desta Seção, Princípios do Nosso Processo, Processo de Engenharia de Software

### Community 51 - "[code]/route.ts"
Cohesion: 0.67
Nodes (3): dynamic, GET(), findOrderByCode()

## Knowledge Gaps
- **543 isolated node(s):** `nextConfig`, `name`, `version`, `private`, `dev` (+538 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 551 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Configuração e Arquitetura do Frontend Web` connect `Configuração e Arquitetura do Frontend Web` to `getStoreSettings`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **Why does `1. Páginas e Renderização (`web/src/app/`)` connect `getStoreSettings` to `formatBRL`, `Configuração e Arquitetura do Frontend Web`, `menu/route.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Why does `Configuração e Arquitetura da API` connect `Configuração e Arquitetura da API` to `Information Architecture`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `getMongoDb()` (e.g. with `Causa` and `2. Conexão com o MongoDB (`src/lib/db.ts`)`) actually correct?**
  _`getMongoDb()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Are the 6 inferred relationships involving `PixQrCard()` (e.g. with `Sintoma` and `5. Mapa de Processos: Dores vs. Solução Entregue`) actually correct?**
  _`PixQrCard()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **Are the 4 inferred relationships involving `isAdminAuthorized()` (e.g. with `Decisão` and `4. Operação Interna: KDS, PDV Balcão, Caixa e Gestão Dinâmica`) actually correct?**
  _`isAdminAuthorized()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `MenuItem` (e.g. with `1. Catálogo e Categorias de Produtos` and `2. Precificação de Pizzas: Tamanhos, Meio a Meio, Bordas e Extras`) actually correct?**
  _`MenuItem` has 5 INFERRED edges - model-reasoned connections that need verification._