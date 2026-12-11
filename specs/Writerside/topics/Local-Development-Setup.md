# Configuração do Ambiente de Desenvolvimento Local

Este guia ensina um desenvolvedor júnior a configurar e rodar o projeto **Pizzaria Vila Trieste** do zero na própria máquina. Você pode escolher entre duas formas de trabalho:

- **Modo A - Docker Compose completo**: sobe o MongoDB 7 e a aplicação Next.js empacotada em produção com um único comando, acessível em `http://localhost:3105`.
- **Modo B - Next.js local com Hot Reload**: sobe apenas o MongoDB via Docker na porta `27022` e roda o Next.js localmente com Node.js `24.12.0` (`npm run dev`), atualizando a tela instantaneamente a cada arquivo salvo.

---

## Pré-requisitos

Confirme se você possui as seguintes ferramentas instaladas no seu ambiente Linux, macOS ou WSL2:

| Ferramenta | Versão Recomendada | Finalidade |
|------------|--------------------|------------|
| **Git** | `2.40+` | Controle de versão |
| **Docker & Docker Compose** | Docker `24+` / Compose `v2+` | Execução do container MongoDB 7 e build standalone |
| **nvm** | `0.39+` | Gerenciamento da versão exata do Node.js |
| **Node.js** | `24.12.0` | Runtime JavaScript/TypeScript para desenvolvimento local |
| **npm** | `10+` (incluso no Node 24) | Gerenciador de pacotes |

---

## Passo 1: Preparar o Arquivo de Variáveis de Ambiente (`.env`)

Toda a aplicação web e seus arquivos Docker ficam dentro do diretório `web/`. Entre na pasta `web/` e crie o seu arquivo `.env` copiando o modelo `.env.example`:

```bash
cd projects/pizzaria-vilatrieste/web
cp .env.example .env
```

O arquivo `.env` criado já contém valores seguros para desenvolvimento local, incluindo `ADMIN_PIN=vilatrieste2026`.

---

## Modo A: Rodar Tudo com Docker Compose (Mais Rápido)

Use este modo quando quiser testar a aplicação exatamente como ela roda em produção, sem precisar configurar o Node.js localmente.

### 1. Construir e iniciar os containers

Dentro da pasta `web/`, execute:

```bash
cd web
docker compose up -d --build
```

O Docker Compose executará automaticamente a seguinte orquestração definida em `web/docker-compose.yml`:

1. Inicia o container `vilatrieste-mongodb` (imagem `mongo:7`), expondo a porta `127.0.0.1:27022` no host e executando um `healthcheck` com `mongosh`.
2. Compila a imagem multi-stage `vilatrieste-web-next` a partir do `web/Dockerfile` (`node:24-alpine`).
3. Aguarda o MongoDB reportar estado saudável (`service_healthy`) e inicia o servidor standalone do Next.js mapeando a porta `3105` do host para a porta `3000` do container.

### 2. Verificar se os serviços estão no ar

```bash
docker compose ps
```

Ambos os serviços (`vilatrieste-mongodb` e `vilatrieste-web-next`) devem aparecer como `Up` / `healthy`.

### 3. Acessar no navegador

- **Loja Online (Cliente)**: `http://localhost:3105`
- **Painel KDS, Caixa e Gestão**: `http://localhost:3105/admin` (PIN padrão: `vilatrieste2026`)
- **PDV Balcão e Telefone**: `http://localhost:3105/admin/balcao` (PIN padrão: `vilatrieste2026`)

---

## Modo B: Rodar Next.js Localmente com Hot Reload (Recomendado para Codificar)

Quando você estiver editando componentes React, estilos ou rotas da API, rodar o Next.js diretamente no seu terminal oferece recarregamento instantâneo (Fast Refresh) sem precisar reconstruir a imagem Docker a cada mudança.

### 1. Ativar o Node.js 24.12.0 via `nvm`

```bash
nvm install 24.12.0
nvm use 24.12.0
node -v
```

### 2. Subir apenas o banco de dados MongoDB no Docker

Se o stack completo estiver rodando, pare o container web ou suba apenas o serviço `mongodb`:

```bash
cd web
docker compose stop web-next
docker compose up -d mongodb
```

O MongoDB ficará disponível exclusivamente para a sua máquina local em `127.0.0.1:27022`.

### 3. Apontar o `MONGODB_URI` para a porta `27022`

Edite o arquivo `web/.env` para que o processo local do Next.js conecte na porta `27022` exposta pelo container `vilatrieste-mongodb`:

```env
MONGODB_URI=mongodb://127.0.0.1:27022/pizzaria_vilatrieste
ADMIN_PIN=vilatrieste2026
```

> **Dica para ambientes sem Docker**: se você não puder rodar o Docker em algum momento, basta iniciar `npm run dev` mesmo assim. O sistema detecta em `2.5s` que o MongoDB não está acessível e ativa automaticamente o **fallback em memória** com os 12 produtos iniciais do cardápio.

### 4. Instalar dependências e iniciar o servidor de desenvolvimento

```bash
cd web
npm install
npm run dev
```

Agora acesse no navegador:

- **Loja Online (Dev)**: `http://localhost:3000`
- **Painel Administrativo (Dev)**: `http://localhost:3000/admin`
- **PDV Balcão (Dev)**: `http://localhost:3000/admin/balcao`

> **Nota sobre horário de funcionamento durante os testes**: entre `00h00` e `18h29` (ou às segundas-feiras), a loja inicia fechada por regra de negócio. Para testar a criação de pedidos fora do horário comercial, entre em `/admin` e clique em **Abrir** no controle rápido da barra lateral esquerda.

---

## Comandos Úteis do Dia a Dia

Execute os comandos abaixo sempre a partir da pasta `web/`:

| Objetivo | Comando |
|----------|---------|
| Validar tipos TypeScript sem gerar arquivos | `npm run typecheck` |
| Testar o build standalone de produção localmente | `npm run build` |
| Ver logs em tempo real dos containers Docker | `docker compose logs -f` |
| Parar os containers mantendo os dados do banco | `docker compose down` |
| Resetar completamente o banco MongoDB local (apaga o volume) | `docker compose down -v` |

Caso encontre qualquer erro de porta ocupada, versão do Node ou autenticação de PIN, consulte [Problemas Comuns e Como Resolvê-los](Common-Issues-And-How-to-Fix-Them.md).
