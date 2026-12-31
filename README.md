# Pizzaria Vila Trieste — Digital Menu, Ordering & Admin Panel

Digital ordering website and counter/admin panel for **Pizzaria Vila Trieste** (Jarinu, SP — Brazil), built with **Next.js 15**, **MongoDB 7**, and **Docker Compose**.

## Repository structure

| Path | Description |
| --- | --- |
| `specs/` | Writerside documentation project and CRM payload (`payload-crm.json`) |
| `web/` | Next.js (`15.3`, App Router, TypeScript), MongoDB driver, QR Code generation, `animejs`, and Docker Compose setup |

## Application routes (`web/`)

| Route | Purpose |
| --- | --- |
| `/` | Public digital menu and ordering flow |
| `/admin` | Store administration dashboard |
| `/admin/balcao` | Counter / point-of-sale workspace |
| `/admin/pedidos/[id]` | Individual order detail view |
| `/api/menu` and `/api/menu/[id]` | Menu CRUD endpoints |
| `/api/orders`, `/api/orders/[id]`, `/api/orders/track/[code]` | Order creation, management, and tracking endpoints |
| `/api/settings` | Store settings endpoint |

## Running locally

### Option 1: Docker Compose (MongoDB + Next.js)

From `web/`:

```bash
cd web
cp .env.example .env
docker compose up -d --build
```

Services started by [web/docker-compose.yml](web/docker-compose.yml):
- `mongodb` (`mongo:7`) exposed on `127.0.0.1:27022`
- `web-next` exposed on `http://localhost:3105`

### Option 2: Local Node.js dev server

```bash
cd web
cp .env.example .env
docker compose up -d mongodb
npm install
npm run dev
```

Update `MONGODB_URI` in `web/.env` to point to `127.0.0.1:27022` when running Next.js outside Docker against the Compose MongoDB container.

### Environment variables

See [web/.env.example](web/.env.example) for `MONGODB_URI`, `ADMIN_PIN`, and initial `SEED_STORE_*` / `SEED_PIX_KEY` defaults. Never commit `.env` or production credentials.

## Scripts (`web/`)

| Command | Description |
| --- | --- |
| `npm run dev` | Starts Next.js dev server |
| `npm run build` | Builds the production bundle |
| `npm run start` | Runs the production server |
| `npm run typecheck` | Runs TypeScript checks (`tsc --noEmit`) |
