# Manual do Usuário

Este guia apresenta o passo a passo prático de operação da plataforma **Pizzaria Vila Trieste** para os três perfis reais do dia a dia: o cliente que faz o pedido pela internet, o atendente que opera o balcão e a cozinha, e o lojista responsável pelo caixa, cardápio e configurações da loja.

Para dúvidas técnicas ou mensagens de erro durante o uso, consulte também o guia [Problemas Comuns e Como Resolvê-los](Common-Issues-And-How-to-Fix-Them.md).

---

## 1. Cliente na Loja Online (`/`)

A vitrine pública foi desenhada para funcionar com rapidez no celular e no computador, sem exigir download de aplicativo nem cadastro com senha.

### 1.1 Conferir se a pizzaria está aberta

1. Acesse a página inicial (`/`).
2. Observe o selo de status no topo da página e acima do título principal:
   - **Aberto agora**: a loja está recebendo pedidos normalmente (de terça a domingo, das 18h30 às 23h30, ou quando aberta manualmente pelo lojista).
   - **Fechado agora / Fechado hoje**: uma faixa informativa no topo exibe o horário de funcionamento. Você pode consultar os sabores, mas o envio de pedidos fica bloqueado até a abertura.

### 1.2 Identificação rápida sem senha (opcional)

1. No cabeçalho da loja, clique no botão **Entrar**.
2. Informe seu **Nome** e **WhatsApp** e salve.
3. Esses dados ficam gravados apenas no seu navegador (`localStorage`) para preencher automaticamente seus próximos pedidos sem precisar criar conta ou decorar senha.

### 1.3 Explorar o cardápio e montar o pedido

1. Role até a seção **Cardápio** (`#cardapio`) ou clique em **Explorar cardápio**.
2. Utilize os controles de apoio para encontrar o que deseja:
   - **Abas de categoria**: filtre entre `Todos`, `Tradicionais`, `Especiais`, `Doces` e `Bebidas`.
   - **Busca rápida**: digite o nome do sabor ou ingrediente (por exemplo, `calabresa` ou `catupiry`).
   - **Ordenação e disponibilidade**: ordene por destaques, menor preço, maior preço ou ordem alfabética, e marque **Somente disponíveis** se quiser ocultar itens esgotados.
3. Para adicionar uma **bebida**:
   - Clique diretamente em **Adicionar** para incluir 1 unidade na sacola com um único toque.
4. Para montar uma **pizza**:
   - Clique em **Montar pizza** no card do sabor desejado para abrir a janela **Montar & Personalizar**.
   - **Passo 1 - Tamanho da pizza**: escolha entre `Broto` (4 fatias), `Média` (6 fatias) ou `Grande` (8 fatias). O valor proporcional é recalculado na hora.
   - **Passo 2 - Sabores**: mantenha `Inteira` (1 sabor) ou selecione `Meio a Meio` para escolher o segundo sabor disponível. Na modalidade meio a meio, prevalece o maior valor entre os dois sabores escolhidos.
   - **Passo 3 - Borda recheada**: escolha `Tradicional` (grátis) ou adicione borda recheada (`Catupiry`, `Cheddar` ou `Chocolate`).
   - **Passo 4 - Adicionais extras**: marque quantos adicionais desejar (`Bacon crocante`, `Catupiry extra`, `Cebola roxa`, `Azeitonas pretas`, `Parmesão ralado`).
   - **Observação do item**: preencha instruções específicas para o pizzaiolo (por exemplo, `sem cebola` ou `massa bem assada`).
   - Ajuste a quantidade nos botões `-` e `+` e clique em **Adicionar ao pedido**.

### 1.4 Finalizar pedido na Sacola (Pix e WhatsApp)

1. Clique no botão **Sacola** no topo da tela (ou na barra flutuante inferior no celular).
2. Confira os itens adicionados e ajuste as quantidades se necessário.
3. Preencha seus dados de atendimento:
   - **Nome** e **WhatsApp**.
   - **Modalidade**: escolha `Entrega` ou `Retirada no balcão`.
   - Se escolher **Entrega**, selecione o seu **Bairro** em Jarinu (a taxa de entrega e o tempo estimado são somados automaticamente ao total) e digite o **Endereço completo** com rua, número e complemento.
   - Se escolher **Retirada no balcão**, a taxa de entrega é zerada e o endereço da pizzaria (`Av. Atibaia, 3380`) fica registrado automaticamente.
4. Escolha a **Forma de pagamento**:
   - `Pix`: ao confirmar o pedido, a tela exibirá imediatamente o **QR Code Pix** com o valor exato e o botão **Copiar Pix Copia e Cola**.
   - `Cartão na entrega`: o motoboy leva a maquininha (ou o pagamento é feito na retirada).
   - `Dinheiro`: preencha o campo **Troco para** (por exemplo, `R$ 100,00`) caso precise de troco.
5. Clique no botão verde de confirmação para registrar o pedido.
6. Anote o código gerado (por exemplo, `#VT-1001`), efetue o pagamento via Pix se aplicável e clique em **Abrir pedido no WhatsApp** para enviar o resumo formatado diretamente para o atendimento da pizzaria.

### 1.5 Acompanhar o status do pedido ao vivo

1. Na página inicial da loja (`/`), vá até a seção **Acompanhar pedido** (`#acompanhar`).
2. Digite o código recebido no fechamento (por exemplo, `#VT-1001` ou `VT-1001`) e clique em **Consultar**.
3. O sistema mostra na hora a etapa atual do seu pedido:
   - `Novo`: pedido recebido pela loja.
   - `Em preparo`: pizza sendo aberta e assada no forno.
   - `Saiu p/ entrega`: pedido em rota com o motoboy ou pronto para retirada no balcão.
   - `Concluído`: pedido entregue e finalizado.

---

## 2. Atendente no PDV Balcão e Cozinha KDS

A operação interna é protegida pelo **PIN Administrativo** da loja, garantindo que apenas a equipe autorizada visualize e altere pedidos.

### 2.1 Acessar com o PIN Administrativo

1. Acesse `/admin` (painel principal e KDS) ou `/admin/balcao` (frente de caixa rápida).
2. Digite o **PIN Administrativo** configurado no servidor.
3. Marque **Manter conectado neste dispositivo** nos computadores ou tablets fixos do balcão e da cozinha para não precisar redigitar o PIN a cada turno.

### 2.2 Lançar pedidos presenciais ou por telefone (`/admin/balcao`)

Quando um cliente liga no telefone fixo ou faz o pedido presencialmente no balcão:

1. Acesse `/admin/balcao` (ou clique no botão **Pedido balcão/tel** no topo do painel `/admin`).
2. Na coluna da esquerda (**Catálogo rápido PDV**):
   - Use o campo de busca ou os botões de categoria para localizar rapidamente qualquer produto.
   - Clique em uma **bebida** para adicioná-la imediatamente à comanda (`+1 unidade`).
   - Clique em uma **pizza** para escolher tamanho, segundo sabor (meio a meio), borda recheada, adicionais e observações.
3. Na coluna da direita (**Comanda Atual**):
   - Confira os itens e ajuste quantidades ou remova itens se o cliente mudar de ideia.
   - Informe o **Cliente** e o **WhatsApp / Tel**.
   - Selecione `Retirada no balcão` ou `Entrega` (escolhendo o bairro para cálculo automático da taxa e preenchendo o endereço completo).
   - Selecione a forma de **Pagamento** (`Pix`, `Cartão na entrega` ou `Dinheiro` com campo `Troco para`).
4. Finalize clicando em uma das duas opções:
   - **Lançar na cozinha**: grava o pedido imediatamente na fila do pizzaiolo.
   - **Lançar e imprimir comanda**: grava o pedido e já abre a janela de impressão formatada para bobina térmica de 80mm/58mm.
5. Se o pagamento for **Pix** no balcão, clique em **Ver QR Pix** no aviso de confirmação verde para mostrar o QR Code na tela ao cliente.

### 2.3 Operar a Fila da Cozinha - KDS (`/admin`)

No painel `/admin`, a aba padrão **Fila da Cozinha** funciona como um quadro KDS (Kitchen Display System) dividido em três colunas operacionais:

| Coluna KDS | Status Interno | Ação Principal no Card |
|------------|----------------|------------------------|
| **Novos pedidos** | `novo` | Clicar em **Iniciar preparo** assim que a comanda entrar na bancada |
| **No forno / Preparo** | `em_preparo` | Clicar em **Saiu para entrega** quando a pizza sair do forno e for embalada |
| **Em rota / Balcão** | `saiu_entrega` | Clicar em **Concluir pedido** após a entrega ao cliente |

Recursos essenciais para a equipe durante o expediente:

- **Sincronização automática e alerta sonoro**: o quadro busca novos pedidos automaticamente a cada 15 segundos. Mantenha o botão **Som ativo** ligado no topo direito para ouvir um aviso sonoro toda vez que entrar um pedido novo.
- **Impressão térmica rápida**: clique no ícone de impressora em qualquer card do KDS para imprimir ou reimprimir a comanda com todos os sabores, bordas, observações, endereço e troco.
- **Página de detalhes do pedido (`/admin/pedidos/[id]`)**: clique no ícone de seta externa no card para abrir a ficha completa de um pedido, alterar seu status manualmente, reimprimir a comanda ou exibir novamente o QR Code Pix.
- **Cancelamento seguro**: clique no ícone de cancelar (`X`) no card do pedido; o sistema abrirá uma caixa de confirmação antes de marcar o pedido como `Cancelado`.
- **Controle rápido da loja**: na barra lateral esquerda, os botões **Auto**, **Abrir** e **Fechar** permitem pausar novos pedidos em caso de imprevisto na cozinha ou abrir a loja fora do horário padrão com um clique.

---

## 3. Lojista no Caixa, Cardápio e Configurações (`/admin`)

Além da fila da cozinha, o menu lateral esquerdo de `/admin` reúne todas as ferramentas gerenciais da pizzaria.

### 3.1 Histórico e Fechamento de Caixa (`Todos os Pedidos` e `Caixa & Motoboy`)

1. Em **Todos os Pedidos**:
   - Filtre pedidos do turno por status (`Todos`, `Novo`, `Em preparo`, `Saiu p/ entrega`, `Concluído`, `Cancelado`) ou pesquise por código `#VT`, nome do cliente ou bairro.
   - Altere o status de qualquer pedido diretamente na caixa de seleção da tabela ou reimprima a comanda.
2. Em **Caixa & Motoboy**:
   - Confira os totalizadores automáticos de vendas válidas (pedidos cancelados são desconsiderados do faturamento):
     - **Pix**: soma dos pedidos pagos via Pix.
     - **Cartão (Crédito/Débito)**: soma dos pedidos pagos na maquininha.
     - **Dinheiro**: soma dos pedidos recebidos em espécie.
     - **Repasse Motoboy (Taxas)**: soma exclusiva de todas as taxas de entrega cobradas no período, facilitando o acerto diário com os entregadores.
   - Confira também o **Total líquido de produtos (sem taxas)** e a quantidade de pedidos cancelados.
   - Clique em **Baixar relatório CSV** (também disponível como **Exportar CSV** no histórico) para salvar a planilha `pedidos-vilatrieste-YYYY-MM-DD.csv` separada por ponto e vírgula (`;`), pronta para abrir no Excel, LibreOffice Calc ou Google Planilhas.

### 3.2 Gerenciar Sabores, Preços e Esgotamento (`Cardápio & Produtos`)

1. No menu lateral de `/admin`, clique em **Cardápio & Produtos**.
2. **Alterar preço rapidamente**: digite o novo valor na caixa numérica ao lado do item e clique em **Salvar**.
3. **Pausar ingrediente esgotado**: clique no botão verde **Disponível** para marcar o item imediatamente como **Esgotado** na loja online e no PDV. Quando o ingrediente for reposto, clique em **Reativar**.
4. **Cadastrar novo produto**:
   - Clique em **Novo produto** no canto superior direito.
   - Preencha **Nome do item**, **Descrição / Ingredientes**, **Categoria** (`Tradicionais`, `Especiais`, `Doces` ou `Bebidas`), **Preço base (R$)** (para pizzas, informe sempre o preço do tamanho Grande), **Selo / Destaque** opcional (ex.: `Novidade`) e escolha a **Foto do cardápio**.
   - Clique em **Criar produto**.
5. **Editar ou excluir**: use o botão de lápis para editar qualquer texto/foto do produto ou o botão de lixeira para removê-lo após confirmar na janela de segurança.

### 3.3 Configurar Horários, Taxas de Bairro e Chave Pix Real (`Configurações`)

Antes de iniciar a operação real com clientes, revise todos os dados na aba **Configurações**:

1. **Modo de funcionamento**:
   - `Automático (18h30-23h30)`: abre automaticamente de terça a domingo entre 18h30 e 23h30 (horário de Brasília - `America/Sao_Paulo`) e fecha às segundas-feiras.
   - `Forçar Aberto agora`: mantém a loja aberta para pedidos independentemente do relógio (útil em feriados ou testes).
   - `Forçar Fechado agora`: bloqueia imediatamente novos pedidos e exibe o aviso de loja fechada na vitrine.
2. **Dados da loja e WhatsApp**:
   - Revise **Nome da loja**, **Sigla** (até 3 letras), **Endereço completo**, **Horário de funcionamento exibido**, **Aviso quando a loja estiver fechada**, **Estimativa de entrega** e **Telefone exibido**.
   - No campo **WhatsApp (somente dígitos com DDI 55)**, informe o número real que receberá os pedidos (por exemplo, `5511999998888`, sem espaços, parênteses ou traços).
3. **Cadastrar a Chave Pix real (Obrigatório para recebimentos)**:
   - Por padrão, a instalação inicial vem com a chave de exemplo `11900000000` (que exibe um aviso amarelo no cartão de QR Code e não é aceita pelos bancos).
   - No campo **Chave Pix**, digite a chave Pix real cadastrada no banco da pizzaria: pode ser **CNPJ** (14 dígitos), **CPF** (11 dígitos), **Celular** (DDD + número), **E-mail** ou **Chave Aleatória (EVP)**. O sistema normaliza automaticamente o formato exigido pelo Banco Central (BR Code).
   - No campo **Nome do recebedor no Pix**, informe o nome comercial da loja com até 25 caracteres (por exemplo, `PIZZARIA VILA TRIESTE`).
4. **Bairros e Taxas de Entrega**:
   - No painel à direita, edite o nome, o valor da taxa em reais e o tempo estimado de cada bairro atendido em Jarinu.
   - Para incluir uma nova região, preencha `Novo bairro`, `Taxa` e `Tempo` no rodapé do card e clique em **Adicionar**.
5. Clique no botão **Salvar configurações e bairros** na coluna da esquerda para gravar todas as alterações no banco de dados.
