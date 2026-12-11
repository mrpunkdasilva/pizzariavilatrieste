# Plano de Conversão Comercial

Este documento descreve a estratégia de qualificação, posicionamento de oferta, cálculo de retorno sobre investimento (ROI) e roteiro comercial para apresentação da plataforma **Pizzaria Vila Trieste** (Cardápio Online Completo em Next.js 15 + Painel KDS + PDV Balcão + QR Code Pix) ao estabelecimento alvo na Vila Nova Trieste, em Jarinu - SP.

---

## 1. Qualificação do Lead e Veredito

| Critério Comercial | Avaliação |
|---|---|
| **Aderência ao ICP (Perfil de Cliente Ideal)** | **Alta** — Alimentação local com alta recorrência semanal, forte volume de pedidos noturnos, sem domínio próprio e dependente de WhatsApp/agregadores |
| **Prioridade na Matriz Comercial (0 a 6)** | **6/6 (Prioridade P1)** — Sem site próprio (`+3`), nota pública ~4,3 a 4,4 com alto volume de avaliações (`+2`), canal WhatsApp ativo (`+1`) |
| **Classificação de Necessidade** | `sem-site` / `automacao-pedidos-kds` |
| **Decisor Provável** | Sócio-proprietário ou gerente geral da operação noturna |
| **Solução Ofertada** | Plataforma completa em Next.js 15 + MongoDB 7: Cardápio Online com Montador Meio a Meio, QR Code Pix EMVCo automático, Checkout WhatsApp, Painel KDS com alerta sonoro, PDV Balcão e Fechamento de Caixa |
| **Ponto de Atenção Pré-Abordagem** | Confirmar o estabelecimento exato na Vila Nova Trieste (candidato principal: Avellare) e personalizar nome/chave Pix em `/admin` antes da demonstração |
| **Veredito Comercial** | **GO** — Abordagem consultiva com ambiente funcional pronto para teste ao vivo |

---

## 2. Posicionamento da Oferta e Cálculo de ROI

### Oferta em Uma Frase

> "Seu próprio sistema de pedidos online com montador meio a meio, pagamento Pix com QR Code automático, tela KDS para a cozinha e PDV de balcão — integrado ao seu WhatsApp e com zero comissão por pizza vendida."

### Faixas de Escopo Comercial

| Plano | Escopo Entregue | Faixa Sugerida |
|---|---|---|
| **Implantação Completa (Recomendado)** | Cardápio Online Next.js + Montador Meio a Meio + QR Code Pix + Checkout WhatsApp + Painel KDS + PDV Balcão + Caixa CSV + Treinamento da equipe | **R$ 2.500 a R$ 3.500** (setup em 2x) + manutenção opcional de hospedagem/suporte |
| **Entrada Rápida (Vitrine + WhatsApp)** | Cardápio Online + Checkout WhatsApp com código de pedido (ativação gradual do KDS/PDV na sequência) | **R$ 1.800 a R$ 2.200** |

### Justificativa Prática de ROI para o Lojista

Em plataformas terceiras de delivery, comissões variam entre **12% e 27%** sobre o faturamento bruto, além de taxas de intermediação financeira:
- Considerando um ticket médio conservador de **R$ 85,00** (1 pizza especial + borda + refrigerante + entrega):
- Uma comissão média de 18% custa **R$ 15,30 por pedido** ao dono da pizzaria.
- Ao migrar apenas **5 a 6 pedidos por noite** (cerca de 150 pedidos/mês de clientes fiéis do próprio bairro) para o link direto da pizzaria, a economia mensal supera **R$ 2.295,00** — pagando integralmente o projeto logo nas primeiras semanas de operação.
- Além da economia direta, o **QR Code Pix estático EMVCo** cai direto na conta bancária da loja sem taxa de gateway, e o **Painel KDS** reduz erros de preparo (pizzas refeitas por erro de anotação de borda ou cebola).

---

## 3. Script de Abordagem Inicial no WhatsApp (D0)

Mensagem curta (abaixo de 300 caracteres), contextualizada na cidade e bairro, focada na dor real e com saída educada:

> Oi! Aqui é da Opala Consultoria. Vi a pizzaria na Vila Nova Trieste em Jarinu e notei que vocês não têm cardápio online próprio. Montei um sistema completo com meio a meio, Pix automático e painel pra cozinha, sem taxa de app. Posso te mandar o link pra testar? Se não fizer sentido, não insisto.

---

## 4. Cadência Comercial Consultiva

| Etapa | Canal | Ação Executada | Objetivo |
|---|---|---|---|
| **D0** | WhatsApp | Envio da abordagem curta personalizada sem links frios na primeira mensagem | Obter permissão para enviar a demonstração |
| **D1** | WhatsApp | Follow-up leve perguntando se prefere receber o link de demonstração ou encaminhar ao sócio responsável | Identificar o decisor |
| **D3** | WhatsApp | Envio da URL de preview com o nome e cardápio da pizzaria já pré-configurados em `/admin` + vídeo curto de 60s mostrando pedido -> Pix -> KDS | Gerar impacto visual imediato com produto real funcionando |
| **D7** | WhatsApp / Call | Reunião rápida de diagnóstico (20–30 min) mostrando como pausar um sabor esgotado e imprimir comanda 80mm | Fechar proposta e cronograma de virada |
| **D14** | WhatsApp | Encerramento cordial deixando o canal aberto para o próximo ciclo | Manter relacionamento positivo na praça |

---

## 5. Contorno de Objeções Reais

| Objeção do Lojista | Resposta Consultiva |
|---|---|
| *"Já uso iFood / plataforma terceira"* | *"Excelente! O marketplace serve como vitrine paga para atrair quem ainda não conhece vocês. O sistema próprio serve para o morador da Vila Nova Trieste que já é seu cliente pedir pelo link do seu Instagram e WhatsApp sem você deixar até 27% da margem na mesa todo mês."* |
| *"Tenho medo de dar trabalho para atualizar preços"* | *"Você não depende de programador. Pelo celular mesmo, em `/admin`, você digita seu PIN, troca o preço da pizza ou marca um sabor como 'Esgotado hoje' com um toque, além de abrir ou fechar a loja manualmente."* |
| *"E os clientes que ainda ligam no telefone ou vêm no balcão?"* | *"O sistema já inclui a tela `/admin/balcao` feita exatamente para isso: sua atendente clica nos sabores, lança o pedido em segundos, mostra o QR Code Pix e já imprime a comanda térmica na mesma fila KDS da cozinha."* |
| *"O Pix tem taxa por venda?"* | *"Zero taxa de plataforma. O sistema gera o QR Code oficial do Banco Central usando a própria chave Pix do seu banco, já com o valor exato do pedido para o cliente não errar na digitação."* |

---

## 6. Roteiro de Demonstração ao Vivo (30 Minutos)

1. **Diagnóstico do Pico Noturno (5 min):** Entender quantos pedidos chegam entre 19h e 22h no fim de semana e onde ocorrem gargalos (demora no chat, erro de meio a meio, conferência de Pix ou fechamento do caixa).
2. **Experiência do Cliente no Celular (10 min):** Pedir para o próprio dono abrir `/` no celular dele, montar uma pizza Meio a Meio com borda de Catupiry, selecionar o bairro em Jarinu, finalizar e ver o QR Code Pix e a mensagem chegar formatada no WhatsApp.
3. **Experiência da Cozinha e Balcão (10 min):** Mostrar o pedido recém-criado apitando na coluna `Novos pedidos` do KDS (`/admin`), clicar em `Imprimir comanda`, avançar o status para `No forno / Preparo` e consultar o código `#VT-XXXX` na vitrine.
4. **Fechamento e Go-Live (5 min):** Confirmar ajustes finais de cardápio/bairros, chave Pix oficial e agendar a ativação do link na bio do Instagram e mensagem automática do WhatsApp Business.
