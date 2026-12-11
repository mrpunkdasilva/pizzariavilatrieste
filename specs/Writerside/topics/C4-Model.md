# Modelo C4 de Arquitetura

O **Modelo C4** (criado por Simon Brown) explica a arquitetura de um software usando a mesma lógica de um aplicativo de mapas com zoom progressivo: primeiro você enxerga o país inteiro, depois a cidade, depois os bairros e, por fim, o interior de uma rua específica.

Para quem está começando como desenvolvedor júnior na **Pizzaria Vila Trieste**, o modelo C4 evita que você se perca em detalhes de código antes de entender o papel geral do sistema. Cada um dos quatro níveis responde a uma pergunta diferente.

## Os 4 Níveis de Zoom na Pizzaria Vila Trieste

```mermaid
flowchart TD
    L1["Nivel 1: Contexto do Sistema - Quem usa a Pizzaria Vila Trieste e com quais servicos externos ela conversa?"]
    L2["Nivel 2: Conteineres - Quais processos executaveis e bancos de dados compoem a solucao?"]
    L3["Nivel 3: Componentes - Como o aplicativo Next.js 15 esta dividido internamente?"]
    L4["Nivel 4: Codigo - Como funcionam por dentro algoritmos criticos como Pix BR Code e Repositorios?"]

    L1 -->|"Zoom no Sistema"| L2
    L2 -->|"Zoom na Aplicacao Next.js 15"| L3
    L3 -->|"Zoom em pix.ts e repositories.ts"| L4
```

## Mapa de Navegação da Documentação C4

| Nível | Tópico | Público-Alvo | O que é detalhado no projeto |
|-------|--------|--------------|------------------------------|
| **Nível 1** | [Diagrama de Contexto do Sistema](C4-System-Context-Diagram.md) | Todos (negócio, produto e engenharia) | Interação do Cliente, Atendente e Lojista com a plataforma e links externos para WhatsApp (`wa.me`), Google Maps e App Bancário via BR Code Pix. |
| **Nível 2** | [Diagrama de Contêineres](C4-Container-Diagram.md) | Desenvolvedores e DevOps | Fronteira entre a SPA React 19 no navegador, o servidor Next.js 15 App Router (SSR + Route Handlers) e o banco MongoDB 7. |
| **Nível 3** | [Diagrama de Componentes](C4-Component-Diagram.md) | Desenvolvedores Frontend e Full-Stack | Organização interna de Route Handlers, Camada de Repositório com fallback em memória, Gerador BR Code Pix, Gerenciador de Horário, Storefront e Painel Admin/KDS/PDV. |
| **Nível 4** | [Diagrama de Código](C4-Code-Diagram.md) | Desenvolvedores dando manutenção no core | Implementação interna das funções de `src/lib/pix.ts` (`normalizePixKey`, `buildPixPayload`, `computeCrc16Ccitt`) e `src/lib/repositories.ts`. |

## Resumo Tecnológico da Arquitetura Implementada

| Camada | Decisão Real no Projeto (`web/`) | Motivo Prático |
|--------|----------------------------------|----------------|
| **Aplicação Web + API** | Monólito full-stack em **Next.js 15.3 App Router** com **React 19** e **TypeScript 5.8** | Compartilha os mesmos tipos de `src/lib/types.ts` entre interface e endpoints REST, eliminando duplicação de contratos e reduzindo custo operacional. |
| **Persistência** | Driver oficial `mongodb` conectado ao **MongoDB 7** + contingência automática em memória | Modela pedidos com itens aninhados naturalmente em documentos JSON e permite rodar o ambiente local mesmo sem banco ativo. |
| **Pagamentos Pix** | Geração local de **BR Code estático EMVCo** (`src/lib/pix.ts` + pacote `qrcode`) | Zero taxa de intermediação para a pizzaria e funcionamento instantâneo sem depender de webhooks externos. |
| **Canal de Mensageria** | Redirecionamento estruturado via deep link oficial `https://wa.me/` | Aproveita o hábito local dos clientes de Jarinu sem exigir custo mensal de API paga do WhatsApp Business. |
| **Infraestrutura** | `docker-compose.yml` com `node:24-alpine` standalone e `mongo:7` | Implantação previsível em um único comando `docker compose up -d --build`. |
