# Problemas Comuns e Como Resolvê-los

Este guia reúne os problemas mais frequentes encontrados por desenvolvedores juniores e operadores da **Pizzaria Vila Trieste**, explicando a causa real no código e o passo a passo direto para corrigir cada situação.

---

## 1. Versão incorreta do Node.js ao rodar localmente

### Sintoma

Ao executar `npm install`, `npm run dev` ou `npm run build` fora do Docker, o terminal exibe erros de sintaxe, avisos de incompatibilidade de engine ou falhas de resolução de tipos do Next.js 15 / React 19.

### Causa

O projeto foi homologado e empacotado utilizando **Node.js 24** (`node:24-alpine` no `Dockerfile`). Versões antigas do Node.js instaladas globalmente no sistema operacional (como Node 16 ou Node 18) não possuem todas as APIs modernas utilizadas pelo projeto (como `crypto.randomUUID()` global e suporte completo à configuração atual).

### Como resolver

Utilize o `nvm` (Node Version Manager) para ativar a versão `24.12.0` antes de instalar dependências ou subir o servidor:

```bash
nvm install 24.12.0
nvm use 24.12.0
node -v
```

Depois de confirmar que `node -v` retorna `v24.12.0`, reinstale as dependências de forma limpa dentro da pasta `web/`:

```bash
cd web
rm -rf node_modules .next
npm install
npm run dev
```

---

## 2. Conflito de portas no Docker Compose (`3105` ou `27022`)

### Sintoma

Ao rodar `docker compose up -d --build`, o Docker falha com uma mensagem semelhante a:

```text
Error response from daemon: driver failed programming external connectivity on endpoint vilatrieste-web-next: Bind for 0.0.0.0:3105 failed: port is already allocated
```

ou erro equivalente na porta `127.0.0.1:27022` do container `vilatrieste-mongodb`.

### Causa

Outro processo local ou outro container Docker já está ocupando a porta `3105` (mapeada para a porta interna `3000` do Next.js) ou a porta `27022` (mapeada para a porta interna `27017` do MongoDB 7).

### Como resolver

1. Verifique quais processos ou containers estão utilizando essas portas:

```bash
docker ps --format "table {{.Names}}\t{{.Ports}}\t{{.Status}}"
ss -ltnp | grep -E '3105|27022'
```

2. Se houver uma instância antiga do próprio projeto ou container parado em conflito, derrube os containers da pasta `web/` e suba novamente:

```bash
cd web
docker compose down
docker compose up -d --build
```

3. Se a porta `3105` estiver ocupada por outro serviço que você não pode parar, encerre o processo conflitante ou altere temporariamente o mapeamento de porta no `web/docker-compose.yml` (por exemplo, `"3106:3000"`).

---

## 3. QR Code Pix recusado pelo aplicativo do banco

### Sintoma

O cliente escaneia o QR Code Pix ou cola o código **Pix Copia e Cola**, mas o aplicativo do banco informa que a chave Pix não existe ou não está cadastrada no DICT do Banco Central. Além disso, o componente `PixQrCard` exibe um aviso informando: `Chave de exemplo configurada`.

### Causa

O arquivo `.env.example` define `SEED_PIX_KEY=11900000000` apenas como valor inicial de demonstração. A função `normalizePixKey()` converte esse número para `+5511900000000`, que não é uma chave bancária real registrada no Banco Central.

### Como resolver

1. Acesse o painel administrativo em `http://localhost:3105/admin` (ou o domínio de produção `/admin`) e autentique-se com o PIN administrativo.
2. Clique na aba **Configurações** no menu lateral esquerdo.
3. Localize o campo **Chave Pix (CNPJ, Celular, E-mail ou Aleatória)** e substitua `11900000000` pela chave Pix real da pizzaria:
   - **CNPJ**: informe os 14 números (com ou sem pontuação).
   - **CPF**: informe os 11 números válidos (sem parênteses).
   - **Celular**: informe DDD + número com 11 dígitos (ex.: `(11) 99999-8888` ou `+5511999998888`); o sistema adicionará `+55` automaticamente.
   - **E-mail** ou **Chave Aleatória (EVP)**: cole exatamente como fornecida pelo banco.
4. Confira o campo **Nome do recebedor no Pix (até 25 chars)** e clique em **Salvar configurações e bairros**.

> **Importante**: alterar apenas `SEED_PIX_KEY` no arquivo `.env` depois que o banco MongoDB já foi inicializado não sobrescreve as configurações salvas na coleção `store_settings`. As variáveis `SEED_*` são lidas apenas na primeira execução quando o banco está vazio; após isso, a fonte da verdade passa a ser a tela `/admin` -> `Configurações`.

---

## 4. Erro `401` (`PIN administrativo inválido.`) no Painel ou na API

### Sintoma

- A tela de login em `/admin` ou `/admin/balcao` recusa a entrada com a mensagem `PIN administrativo inválido.`.
- Ou requisições `GET /api/orders`, `POST /api/menu`, `PATCH /api/menu/[id]`, `DELETE /api/menu/[id]`, `PATCH /api/orders/[id]` e `PATCH /api/settings` retornam status HTTP `401`.

### Causa

1. O valor digitado não coincide com a variável de ambiente `ADMIN_PIN` carregada pelo servidor Next.js (cujo fallback padrão em desenvolvimento é `vilatrieste2026`).
2. O navegador ainda guarda um PIN antigo salvo em `localStorage` ou `sessionStorage` na chave `vilatrieste_admin_pin` após uma troca de senha no servidor.
3. Em chamadas diretas à API (via `curl` ou testes), o cabeçalho HTTP `x-admin-pin` não foi enviado.

### Como resolver

1. Confira o valor configurado em `web/.env`:

```bash
grep ADMIN_PIN web/.env
```

2. Se você alterou `ADMIN_PIN` no `.env`, reinicie o servidor Next.js (ou recrie o container `web-next`) para que o novo valor entre em vigor:

```bash
cd web
docker compose up -d --force-recreate web-next
```

3. No navegador, clique em **Sair** no rodapé da barra lateral (se estiver logado) ou limpe o armazenamento local no console do DevTools (`F12`):

```javascript
localStorage.removeItem('vilatrieste_admin_pin');
sessionStorage.removeItem('vilatrieste_admin_pin');
```

4. Ao testar endpoints protegidos pelo terminal, envie sempre o cabeçalho `x-admin-pin`:

```bash
curl -i http://localhost:3105/api/orders \
  -H "x-admin-pin: vilatrieste2026"
```

---

## 5. Loja fechada retornando `409 Conflict` ao criar pedido

### Sintoma

Ao tentar finalizar um pedido na sacola (`/`), no PDV (`/admin/balcao`) ou via `POST /api/orders`, a API responde com status HTTP `409`:

```json
{
  "error": "Estamos fechados no momento. Nosso forno funciona de terça a domingo, das 18h30 às 23h30."
}
```

### Causa

O endpoint `POST /api/orders` valida obrigatoriamente `getStoreStatus(settings.manualMode)` em `src/lib/store-hours.ts`. Quando o modo está em `auto`, a loja aceita pedidos **somente de terça a domingo, das 18h30 às 23h30** (no fuso `America/Sao_Paulo`). Se você estiver desenvolvendo ou testando o checkout às 14h00 ou em uma segunda-feira, ou se alguém tiver clicado em **Fechar** no painel (`manualMode: "closed"`), a API bloqueará a criação de pedidos com `409`.

### Como resolver

Para testar pedidos a qualquer hora do dia durante o desenvolvimento ou abrir a loja em horário especial:

1. Acesse `/admin` com o PIN administrativo.
2. Na barra lateral esquerda, em **Controle rápido da loja**, clique no botão **Abrir** (ou acesse **Configurações** -> **Forçar Aberto agora**).
3. Também é possível ativar o modo aberto diretamente via terminal usando `curl`:

```bash
curl -X PATCH http://localhost:3105/api/settings \
  -H "Content-Type: application/json" \
  -H "x-admin-pin: vilatrieste2026" \
  -d '{"manualMode":"open"}'
```

Quando terminar os testes, volte o controle para **Auto** (`{"manualMode":"auto"}`) para restaurar o horário automático da pizzaria.

---

## 6. Pedidos e alterações somem ao reiniciar o servidor Next.js

### Sintoma

Durante o desenvolvimento local com `npm run dev`, a loja funciona normalmente, mas todos os pedidos criados e edições de preço desaparecem toda vez que o processo do Node.js é reiniciado.

### Causa

O módulo `src/lib/db.ts` tenta conectar na URL `MONGODB_URI` com timeout rápido de `2500ms`. Quando o MongoDB não está rodando ou a porta configurada em `MONGODB_URI` está errada (por exemplo, `27017` em vez de `27022` quando o Mongo roda via Docker Compose), `getMongoDb()` retorna `null` e `src/lib/repositories.ts` ativa automaticamente o **fallback em memória** (`memoryMenu`, `memoryOrders`, `memorySettings`) para não derrubar a vitrine.

### Como resolver

1. Suba o container do MongoDB pelo Docker Compose:

```bash
cd web
docker compose up -d mongodb
```

2. Ao rodar o Next.js fora do Docker (`npm run dev`), aponte `MONGODB_URI` no arquivo `web/.env` para a porta `27022` exposta no host:

```env
MONGODB_URI=mongodb://127.0.0.1:27022/pizzaria_vilatrieste
```

3. Reinicie o `npm run dev` para que o Next.js grave os documentos permanentemente no banco `pizzaria_vilatrieste`.
