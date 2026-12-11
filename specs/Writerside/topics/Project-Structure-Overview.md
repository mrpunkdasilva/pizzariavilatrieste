# Visão Geral da Estrutura do Projeto

Este documento apresenta a árvore real de diretórios e arquivos do repositório **Pizzaria Vila Trieste**, explicando o papel exato de cada arquivo para que qualquer desenvolvedor júnior localize rapidamente onde implementar uma mudança ou corrigir um bug.

---

## 1. Árvore Completa do Repositório

```text
pizzaria-vilatrieste/
├── .gitignore                                       # Ignora node_modules, .next, .env e artefatos locais
├── specs/                                           # Documentação de produto, arquitetura e engenharia
│   ├── payload-crm.json                             # Dados estruturados de referência comercial do cliente
│   └── Writerside/                                  # Instância JetBrains Writerside (portal de documentação)
│       ├── writerside.cfg                           # Configuração raiz da instância Writerside
│       ├── vt.tree                                  # Árvore de navegação dos tópicos (4Ps)
│       ├── v.list                                   # Variáveis globais da documentação (product)
│       ├── c.list                                   # Categorias da documentação
│       ├── redirection-rules.xml                    # Regras de redirecionamento de páginas
│       ├── cfg/                                     # Perfis de build HTML e PDF (buildprofiles.xml, pdf.xml)
│       ├── images/                                  # Ícones e recursos gráficos da documentação
│       └── topics/                                  # Todos os artigos Markdown (.md) da documentação
└── web/                                             # Aplicação Full-Stack Next.js 15 + React 19 + MongoDB
    ├── .dockerignore                                # Exclui node_modules e .next do contexto de build Docker
    ├── .env.example                                 # Modelo seguro das variáveis MONGODB_URI, ADMIN_PIN e SEED_*
    ├── Dockerfile                                   # Build Docker multi-stage em node:24-alpine (deps, builder, runner)
    ├── docker-compose.yml                           # Orquestração local: MongoDB 7 (27022) + Web Next (3105)
    ├── next.config.ts                               # Configuração Next.js (output standalone)
    ├── package.json                                 # Scripts npm e dependências (next, react, mongodb, qrcode, animejs)
    ├── package-lock.json                            # Lockfile determinístico de versões npm
    ├── tsconfig.json                                # TypeScript estrito (strict: true, alias @/* -> ./src/*)
    ├── public/
    │   └── images/                                  # Fotografias otimizadas (.webp + fallback .jpg) do cardápio e hero
    └── src/
        ├── app/
        │   ├── globals.css                          # Design System completo (OKLCH, escala Lei Áurea, responsividade)
        │   ├── layout.tsx                           # Layout raiz HTML pt-BR, Google Fonts, preload hero e metadados
        │   ├── page.tsx                             # Vitrine pública SSR (Server Component)
        │   ├── admin/
        │   │   ├── page.tsx                         # Painel unificado: KDS, Histórico, Caixa, Cardápio e Configurações
        │   │   ├── balcao/
        │   │   │   └── page.tsx                     # Frente de caixa rápida (PDV) para balcão e telefone
        │   │   └── pedidos/
        │   │       └── [id]/
        │   │           └── page.tsx                 # Ficha individual de pedido e impressão de comanda
        │   └── api/
        │       ├── menu/
        │       │   ├── route.ts                     # GET (listar cardápio) e POST (criar produto)
        │       │   └── [id]/
        │       │       └── route.ts                 # PATCH (editar produto/preço/status) e DELETE (remover produto)
        │       ├── orders/
        │       │   ├── route.ts                     # GET (listar pedidos no painel) e POST (criar novo pedido)
        │       │   ├── [id]/
        │       │   │   └── route.ts                 # GET (detalhes do pedido) e PATCH (atualizar status)
        │       │   └── track/
        │       │       └── [code]/
        │       │           └── route.ts             # GET público de rastreamento pelo código #VT-1001
        │       └── settings/
        │           └── route.ts                     # GET (ler configurações) e PATCH (salvar configurações/bairros)
        ├── components/
        │   ├── CartDrawer.tsx                       # Gaveta de sacola, checkout, cálculo de frete e link WhatsApp
        │   ├── ManualOrderModal.tsx                 # Modal auxiliar para montagem manual de pedidos internos
        │   ├── MenuMedia.tsx                        # Imagem responsiva <picture> (.webp + .jpg) com skeleton shimmer
        │   ├── NativeDialog.tsx                     # Modal acessível baseado em <dialog> nativo (alerta/confirmação)
        │   ├── PixQrCard.tsx                        # Cartão de pagamento Pix com QR Code e botão Copia e Cola
        │   ├── PizzaConfiguratorModal.tsx           # Configurador de pizza (tamanho, meio a meio, borda e extras)
        │   ├── StorefrontClient.tsx                 # Interface interativa da loja pública, filtros e rastreio
        │   └── StoreStatusBadge.tsx                 # Selo ao vivo de loja aberta/fechada (atualiza a cada 60s)
        └── lib/
            ├── db.ts                                # Cliente Singleton MongoDB com timeout rápido de 2.5s
            ├── pix.ts                               # Normalizador de chave Pix, gerador BR Code EMVCo + CRC16 e QR Code
            ├── repositories.ts                      # Camada de persistência MongoDB + auto-seed + fallback em memória
            ├── seed-data.ts                         # Dados iniciais da loja, tamanhos, bordas, bairros, cardápio e formatBRL
            ├── store-hours.ts                       # Regra de horário de funcionamento em America/Sao_Paulo
            └── types.ts                             # Contratos e interfaces TypeScript compartilhados em todo o sistema
```

---

## 2. Onde Mexer em Cada Tipo de Tarefa?

Se você recebeu uma demanda nova, consulte a tabela abaixo para saber exatamente por onde começar:

| Se você precisa... | Arquivos para editar |
|--------------------|----------------------|
| Adicionar um novo campo em pedidos, produtos ou configurações | 1. `web/src/lib/types.ts` (tipo)<br/>2. `web/src/lib/repositories.ts` (leitura e gravação)<br/>3. Rota correspondente em `web/src/app/api/` |
| Alterar regras de cálculo do QR Code Pix ou normalização de CPF/CNPJ/telefone | `web/src/lib/pix.ts` e `web/src/components/PixQrCard.tsx` |
| Ajustar a regra automática de dias e horários de abertura do forno | `web/src/lib/store-hours.ts` |
| Alterar tamanhos de pizza, multiplicadores de preço, bordas ou adicionais fixos | `web/src/lib/seed-data.ts` e `web/src/components/PizzaConfiguratorModal.tsx` |
| Ajustar o texto da mensagem enviada para o WhatsApp no fechamento da compra | Função `buildWhatsappText` em `web/src/components/CartDrawer.tsx` |
| Modificar o layout da comanda impressa na impressora térmica | Funções `printOrderReceipt` em `web/src/app/admin/page.tsx` e `printReceipt` em `balcao/page.tsx` e `pedidos/[id]/page.tsx` |
| Ajustar cores, tipografia, espaçamento ou responsividade mobile/desktop | `web/src/app/globals.css` |
| Atualizar manuais, diagramas ou processos da equipe | `specs/Writerside/topics/` (e `vt.tree` caso crie um tópico novo) |

---

## 3. Atalho de Importação (`@/*`)

O arquivo `web/tsconfig.json` define o alias `@/*` apontando para `./src/*`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

Sempre prefira importar módulos internos usando `@/lib/...` e `@/components/...` em vez de caminhos relativos longos como `../../../lib/repositories`. Isso mantém os imports limpos e fáceis de mover caso um arquivo mude de nível dentro de `src/app/`.
