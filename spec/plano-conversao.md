# Plano de conversão — Pizzaria Vila Trieste (Vila Nova Trieste — Jarinu/SP)

## 1. Qualificação e veredito

| Campo | Valor |
|---|---|
| Aderência ao ICP | **Alta** (food local com recorrência, sem site próprio, foco em WhatsApp) |
| Prioridade (0–6) | **6/6 (P1)** — Sem site próprio (+3), nota ~4,3–4,4 com alto volume (+2 `[a confirmar]` no candidato Avellare), WhatsApp válido `+1` (`(11) 99838-2587` `[a confirmar]`) |
| Necessidade digital | `sem-site` |
| Decisor provável | Sócio-proprietário / gerente `[a confirmar]` |
| Ticket estimado | **R$ 2.200** (faixa oficial R$ 1.500–3.500 — landing page + cardápio digital com pedido no WhatsApp) |
| Produto recomendado | Landing page Astro + cardápio interativo com pedido estruturado direto no WhatsApp |
| Red flags | Confirmar nome fantasia exato (`pizzaria-vilatrieste` vs. Avellare/San Matteo) antes de abordar |
| Veredito | **GO** (após confirmar qual estabelecimento exato da Vila Nova Trieste será abordado) |
| Próximo passo | Confirmar nome/WhatsApp alvo e disparar mensagem D0 em até 24h |

> **Nota sobre score do CRM:** Mesmo que o scorer automático (`app-crm/src/lib/lead-scoring.ts`) pontue abaixo de 60 por ausência de dados de porte/cargo no cadastro inicial, a **Matriz 0–6 (6/6 = P1)** manda na fila comercial (`docs/opala/decisoes/003-score-nao-ordena-fila.md`).

---

## 2. Oferta recomendada e ROI

- **Oferta em 1 frase:** Landing page rápida com cardápio digital que organiza o pedido do cliente e envia pronto no seu WhatsApp, sem comissão por pedido.
- **Faixa de preço:** **R$ 1.800 a R$ 2.500** (pagamento em 2x: 50% na aprovação e 50% na entrega; escopo fechado em 5 dias úteis).
- **Justificativa de ROI:** Se uma pizzaria evita pagar 12% a 27% de comissão em plataformas de entrega e economiza tempo de atendimento no pico noturno, recuperar ~15 a 20 pedidos diretos por mês já paga o investimento em poucas semanas.

---

## 3. Script de WhatsApp personalizado (D0 <= 300 caracteres)

> Oi! Aqui é da Opala Consultoria. Vi a pizzaria aí na Vila Nova Trieste em Jarinu e notei que vocês não têm site próprio com cardápio direto pro WhatsApp. Montei um protótipo rápido pra vocês receberem pedidos sem taxa de app. Posso te mandar o link? Se não fizer sentido, não insisto.

*(295 caracteres — cita bairro e cidade, foco em dor real, saída fácil e sem spam.)*

---

## 4. Cadência comercial

| Dia | Canal | Conteúdo | Registro no CRM |
|---|---|---|---|
| **D0** | WhatsApp | Primeira abordagem personalizada (<=300 chars) | Nota + tag `contatado-d0` |
| **D1** | WhatsApp | "E aí, conseguiu ver a mensagem? Te mando o link do protótipo da Vila Nova Trieste ou prefere que eu fale com quem cuida disso aí?" | Follow-up `FU D1` |
| **D3** | WhatsApp | Enviar link do protótipo em Astro publicado em preview + destacar economia de comissão | Nota + concluir FU D1 |
| **D7** | E-mail / WA | Resumo com 2 opções de escopo (Quick win R$ 1.200 vs. Completo R$ 2.200) e 2 horários para call | Nota `proposta-enviada` |
| **D14** | WhatsApp | Encerramento educado deixando a porta aberta | Tag `morno-dormir` ou `descartado` |

---

## 5. Objeções prováveis e respostas

| Objeção | Resposta |
|---|---|
| "Já uso iFood / Anota AI" | "Ótimo, o app traz cliente novo. O site próprio é para o cliente do bairro que já conhece vocês pedir direto no WhatsApp sem você perder comissão todo mês." |
| "Já tenho Instagram" | "Instagram é vitrine, mas quem busca 'pizzaria Vila Nova Trieste' no Google cai em diretório desatualizado. O site aparece no Google e já fecha o pedido." |
| "Agora está corrido / caro" | "Totalmente compreensível. Por isso deixei um protótipo pronto com valor fechado e entrega em 5 dias. Se preferir, começamos só com a página enxuta e evoluímos depois." |

---

## 6. Agenda da call de diagnóstico (30 min)

1. **Contexto (5 min):** Como os pedidos chegam hoje (WhatsApp, telefone, balcão, app).
2. **Gargalo de pico (10 min):** Onde o atendimento trava entre 19h e 22h e quais erros acontecem no pedido.
3. **Cardápio e entrega (10 min):** Sabores principais, tamanhos, taxas por bairro em Jarinu e pagamento.
4. **Fechamento (5 min):** Validar protótipo Astro, definir ajustes e confirmar prazo/pagamento.

---

## 7. Próximos 3 passos

| # | Ação | Responsável | Prazo |
|---|---|---|---|
| 1 | Confirmar estabelecimento exato da Vila Nova Trieste (Avellare vs. outro) e atualizar telefone/cardápio | Opala / PO | Hoje |
| 2 | Publicar preview da landing page em Astro (`projects/pizzaria-vilatrieste/web`) | Opala | D+1 |
| 3 | Enviar mensagem D0 no WhatsApp com saída fácil | Opala | D+1 |
