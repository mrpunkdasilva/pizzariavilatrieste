# 4P (Engenharia de Software) — Pizzaria Vila Trieste (Vila Nova Trieste — Jarinu/SP)

> **Documento:** Spec de Produto Digital · **Projeto:** `pizzaria-vilatrieste-web`
> **Cliente:** Pizzaria Vila Trieste (nome de trabalho; candidato principal: Pizzaria & Choperia Avellare Ltda - ME, CNPJ `27.363.120/0001-00` `[a confirmar]`) — Vila Nova Trieste, Jarinu - SP
> **Canal principal:** WhatsApp + Landing Page com cardápio digital
> **Insumo:** `00-dossie.md` (dossiê de curadoria) · **Status:** rascunho para validação

Framework dos 4P de Engenharia de Software (Pressman): **Produto · Processo · Pessoas · Projeto**.

---

## P1 — PRODUTO (o que vamos construir)

### 1.1 Visão do produto

> "O morador da Vila Nova Trieste acessa a landing page no celular, escolhe os sabores no cardápio e envia o pedido completo direto para o WhatsApp da pizzaria em menos de 1 minuto, sem pagar taxas de aplicativo nem enfrentar filas de mensagem."

### 1.2 Objetivos de negócio (o que o software precisa entregar)

| # | Objetivo | Indicador |
|---|---|---|
| G1 | Aumentar pedidos diretos sem comissão de marketplace | % de cliques no CTA de envio para WhatsApp sobre sessões |
| G2 | Reduzir tempo de atendimento e erros de pedido no pico | Pedidos recebidos já com sabor, tamanho, endereço e pagamento preenchidos |
| G3 | Conquistar presença própria no Google local em Jarinu | Indexação orgânica para "pizzaria Vila Nova Trieste Jarinu" e cliques em rota/contato |

### 1.3 Usuários do sistema

| Persona | Papel | O que precisa |
|---|---|---|
| Cliente final (morador de Jarinu) | Principal | Ver cardápio legível no celular, montar pedido rápido e enviar no WhatsApp |
| Dono / Atendente da pizzaria | Operador | Receber mensagem padronizada no WhatsApp e atualizar preços sem depender de dev |
| Opala Consultoria | Implementador | Entregar site rápido, acessível, com SEO local e fácil manutenção |

### 1.4 Escopo do MVP

**Incluído (MVP):**
1. Hero mobile-first com proposta de valor, horário de funcionamento e CTA direto para cardápio/WhatsApp.
2. Cardápio interativo por categoria (Tradicionais, Especiais, Doces, Esfihas/Bebidas) com filtro por texto/categoria e seleção de itens.
3. Carrinho leve no navegador que monta mensagem estruturada e abre `https://wa.me/...` com o resumo completo (itens, observações, entrega/retirada, pagamento).
4. Seção de diferenciais, prova social (avaliações `[a confirmar]`), localização em Jarinu - SP e rodapé com dados públicos.

**Fora do escopo (fases seguintes):**
- Pagamento online (gateway Pix/cartão integrado) e rastreamento de motoboy em tempo real.
- Painel administrativo com banco de dados e autenticação.
- Integração automática com iFood ou ERP/PDV de cozinha.

### 1.5 Histórias de usuário (priorizadas)

| ID | Prioridade | Como | Quero | Para que |
|---|---|---|---|---|
| US-01 | **Must** | Cliente no celular | Filtrar e visualizar o cardápio por categoria e preço | Escolher minha pizza sem abrir PDF pesado |
| US-02 | **Must** | Cliente | Adicionar itens ao pedido, informar endereço/retirada e forma de pagamento | Enviar um pedido completo direto no WhatsApp da pizzaria |
| US-03 | Should | Cliente de salão | Ver horário, endereço exato na Vila Nova Trieste e link de mapa | Saber quando ir e como chegar |
| US-04 | Could | Dono da pizzaria | Editar sabores e preços em um único arquivo de configuração (`src/data/menu.ts`) | Manter o cardápio atualizado com custo mínimo |

**Critérios de aceitação do fluxo principal:**
- Ao clicar em "Adicionar", o resumo do pedido atualiza subtotal e quantidade imediatamente sem recarregar a página.
- O botão "Enviar pedido no WhatsApp" só habilita com pelo menos 1 item e gera URL `https://wa.me/` válida e legível.
- Toda a página funciona sem erros em viewport de `360px`.

**Contrato da mensagem enviada ao WhatsApp:**

```text
Olá! Gostaria de fazer um pedido:
- 1x Calabresa (Grande) - R$ 49,90
- 1x Coca-Cola 2L - R$ 14,00
Total estimado: R$ 63,90
Modalidade: Entrega (Av. Atibaia, 100 - Vila Nova Trieste)
Pagamento: Pix
Observação: Sem cebola
```

### 1.6 Arquitetura e stack proposta

| Camada | Escolha | Justificativa |
|---|---|---|
| Front | Astro (SSG) | HTML estático ultrarrápido, zero overhead de framework pesado, ideal para SEO local |
| Estilo | CSS moderno com design tokens (sem dependências extras pesadas) | Controle total de responsividade, contraste e performance |
| Estado/dados | TypeScript tipado (`src/data/menu.ts`) + JavaScript vanilla no cliente | Edição simples do cardápio e carrinho leve sem bundle React |
| Backend | Sem backend dedicado (redirect estruturado para WhatsApp) | Custo zero de servidor e manutenção mínima para negócio local |
| Hospedagem | Vercel / Cloudflare Pages / Netlify (plano gratuito) | SSL automático, CDN global e deploy via Git |
| Integrações | WhatsApp (`wa.me`) + Google Maps link + JSON-LD `Restaurant` | Conversão direta e indexação local |
| Métricas | Eventos simples opcionais (GA4 / Plausible) | Medir cliques no CTA de WhatsApp |

**Alternativa registrada:** Na Fase 2, se o volume de pedidos justificar, migrar `src/data/menu.ts` para CMS headless leve ou painel no Opala CRM.

### 1.7 Requisitos não funcionais

| ID | Requisito | Meta |
|---|---|---|
| NF-01 | Mobile-first | Layout testado a `360px` sem scroll horizontal |
| NF-02 | Performance | LCP < 2,0s em 4G; Lighthouse Performance >= 95 |
| NF-03 | Disponibilidade | 99,9% em CDN estática |
| NF-04 | Segurança/privacidade | HTTPS obrigatório; nenhum dado pessoal armazenado em servidor (LGPD) |
| NF-05 | Acessibilidade | Contraste AA, foco visível, landmarks semânticos e `aria-label` nos controles |
| NF-06 | SEO local | Meta tags, Open Graph e JSON-LD `Restaurant` para Jarinu - SP |

### 1.8 Telas / fluxo

```text
/            Landing page completa (Hero -> Diferenciais -> Cardápio & Montador -> Localização -> Rodapé)
```

---

## P2 — PROCESSO (como vamos construir)

### 2.1 Metodologia

Entrega enxuta em sprint único de 1 semana (Kanban simples), com validação assíncrona via preview URL com o cliente.

### 2.2 Fases e entradas/saídas

| Fase | Atividades | Entregável / Definição de pronto |
|---|---|---|
| **F0 — Descoberta** | Confirmar nome oficial, CNPJ, WhatsApp e cardápio real | Dossiê validado pelo decisor |
| **F1 — UX/UI** | Definir paleta, tipografia e hierarquia mobile-first | Layout aprovado em preview |
| **F2 — Desenvolvimento MVP** | Construir projeto Astro + montador de pedido WhatsApp | `astro build` e `astro check` sem erros |
| **F3 — Conteúdo** | Inserir sabores, preços, horários e fotos reais | Copy revisada em PT-BR |
| **F4 — QA** | Testar mobile `360px`, geração do link `wa.me` e acessibilidade | Checklist QA aprovado |
| **F5 — Go-live** | Configurar domínio e publicar em CDN | Site ativo em HTTPS |
| **F6 — Suporte** | Ajustes finos pós-lançamento (15 dias) | Operação estável |

### 2.3 Estratégia de testes

| Tipo | O que cobrir | Ferramenta |
|---|---|---|
| Estático / Tipos | Tipagem TypeScript e templates Astro | `astro check` |
| Build | Geração de HTML estático e assets | `astro build` |
| Funcional manual | Adição/remoção de itens, cálculo e URL do WhatsApp | Navegador mobile/desktop |
| Performance/SEO | Core Web Vitals, contraste e meta tags | Lighthouse |

**Cenários de aceitação mínimos:**
1. Adicionar e remover itens recalcula o total corretamente em BRL.
2. Enviar pedido gera link `wa.me` com todos os campos formatados.
3. Navegação por teclado alcança filtros, botões de adicionar e envio sem armadilhas de foco.

### 2.4 Qualidade e operação

- Versionamento em Git com commits em inglês; deploy contínuo automático na branch principal; rollback instantâneo pela plataforma de hospedagem.

### 2.5 Mudanças de escopo

- Funcionalidades fora do MVP (ex.: pagamento online ou área administrativa) entram como Fase 2 com orçamento separado.

---

## P3 — PESSOAS (quem participa)

### 3.1 Time do projeto

| Papel | Responsabilidade | Dedicação estimada |
|---|---|---|
| **Product Owner (cliente)** | Validar marca, cardápio, preços e número de WhatsApp | 1–2h na semana |
| **Dev full-stack / UI (Opala)** | Arquitetura Astro, layout responsivo, cardápio e deploy | 12–16h |
| **QA (Opala)** | Validação mobile, acessibilidade e fluxo WhatsApp | 2h |

### 3.2 Stakeholders e governança

| Stakeholder | Interesse | Como é informado |
|---|---|---|
| Sócio/Proprietário | Aumentar pedidos diretos e reduzir taxas | WhatsApp + link de preview |
| Atendentes | Receber pedidos claros e completos | Teste assistido no WhatsApp da loja |
| Cliente final | Pedir rápido pelo celular | Experiência no site publicado |

### 3.3 Comunicação

- Canal único via WhatsApp para aprovações rápidas; código e specs versionados no repositório da Opala.

### 3.4 Capacitação entregue

- Guia rápido em texto/vídeo de 3 minutos mostrando como atualizar sabores e preços ou solicitar alterações.

---

## P4 — PROJETO (escopo, prazo, custo, risco)

### 4.1 Estimativa e cronograma

| Dia / Etapa | Fase | Marco |
|---|---|---|
| D1 | F0 + F1 | Confirmação de cardápio, marca e WhatsApp real |
| D2–D3 | F2 | Desenvolvimento da landing page Astro + carrinho WhatsApp |
| D4 | F3 + F4 | Aplicação de conteúdo real + QA mobile e Lighthouse |
| D5 | F5 | Publicação em domínio/preview e validação final |

**Estimativa total:** 14–18 horas.
**Buffer:** 20% para coleta de fotos e revisão de cardápio pelo cliente.

### 4.2 Riscos

| # | Risco | Prob. | Impacto | Resposta |
|---|---|---|---|---|
| R1 | Ambiguidade do nome (`pizzaria-vilatrieste` vs. Avellare/San Matteo) | Alta | Alto | Confirmar razão social e número de WhatsApp antes do go-live |
| R2 | Cliente demorar a enviar preços e fotos reais | Média | Médio | Subir MVP com cardápio estruturado editável e fotos placeholder marcadas |
| R3 | Número de WhatsApp errado ou sem atendimento no pico | Baixa | Alto | Testar envio real junto ao atendente antes da divulgação |

### 4.3 Orçamento de infraestrutura (fase 1)

| Item | Custo |
|---|---|
| Hospedagem estática (Vercel / Cloudflare Pages) | R$ 0/mês (free tier) |
| Domínio `.com.br` (opcional, pago pelo cliente) | ~R$ 40/ano |
| Desenvolvimento MVP (Opala Consultoria) | **R$ 1.800–2.500** (faixa R$ 1.500–3.500) |
