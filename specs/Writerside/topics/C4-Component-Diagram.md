# C4 Component Diagram

> **Status**: Implemented (as-is), reviewed 2026-12-01.
> Source of truth: `api/src/modules`, `web/src/app`.

This diagram shows the main components inside the API and the Web SPA.

## API components

```plantuml
@startuml
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Component.puml
title PixPro - API Components (implemented)

Container_Boundary(api, "API NestJS") {
  Component(auth, "Auth", "AuthController, AuthService, JwtStrategy, rate limiters", "Registro, login, refresh, logout, forgot/reset password")
  Component(users, "Users", "UsersController, UsersMeController, UsersService, UserProjection", "Perfil, preferências, projeção CQRS e gestão administrativa")
  Component(projects, "Projects", "ProjectsController, ProjectFoldersController, ProjectAiConfigController", "Projetos, pastas, capa, ordem de imagens e configuração de IA")
  Component(batches, "Batches", "BatchesController, BatchesService", "Upload multipart, criação de lote/imagens/jobs e publicação de eventos")
  Component(images, "Images", "ImagesController, ImagesService, ImageLifecycleService", "Listagem, busca, filtros, detalhe, edição, exclusão e artefatos")
  Component(processing, "Processing", "JobsService, ProcessingEventConsumer, BatchQueuedHandler, ImageProcessorService", "Orquestração de jobs, retry, DLQ, processamento local e IA")
  Component(ai, "AI Catalogue", "AiModelCatalogueService, RealImageAiService, FakeImageAiService", "Catálogo por env, validação de parâmetros e provider HTTP")
  Component(results, "Results", "ResultsController, ResultsService", "Resultado processado com 200/202/404")
  Component(notifications, "Notifications", "NotificationsController, NotificationsService, NotificationsGateway", "Persistência, listagem e entrega WSS")
  Component(storage, "Storage", "StorageModule, LocalStorageProvider, CloudinaryStorageProvider", "Abstração de leitura/escrita de objetos")
  Component(lifecycle, "Storage Lifecycle", "StorageWebhookController, expiry jobs", "Webhook assinado, idempotência e expiração")
  Component(admin, "Admin & Audit", "AdminUsersController, AdminMetricsController, AuditController", "Usuários, roles, status, métricas e auditoria")
  Component(platform, "Platform", "HealthModule, MetricsModule, WssServer, KafkaService", "Health, métricas Prometheus, WSS e mensageria")
}

Container_Boundary(ext, "Dependências externas") {
  Component(inference, "Inference", "Flask/PyTorch", "Detecção, remoção de fundo e upscale")
  ContainerDb(mongo, "MongoDB", "MongoDB 7", "Estado primário")
  ContainerDb(redis, "Redis", "Redis 7", "Rate limit/health")
  ContainerQueue(kafka, "Kafka", "Kafka 3.9.1", "Eventos")
  Component(storageExt, "Storage", "Local/Cloudinary", "Objetos")
}

Rel(auth, users, "Cria/consulta usuários", "Internal")
Rel(auth, redis, "Rate limiting", "RESP")
Rel(users, mongo, "Lê/escreve", "MongoDB")
Rel(users, mongo, "Projeta", "MongoDB read")
Rel(projects, mongo, "Lê/escreve", "MongoDB")
Rel(batches, projects, "Valida projeto/config IA", "Internal")
Rel(batches, storage, "Grava originais", "Internal")
Rel(batches, mongo, "Cria Batch/Image/Job", "MongoDB")
Rel(batches, kafka, "Publica ImageUploaded/BatchQueued", "Kafka")
Rel(images, storage, "Lê/grava artefatos", "Internal")
Rel(images, mongo, "Lê/escreve", "MongoDB")
Rel(processing, kafka, "Consome/publica", "Kafka")
Rel(processing, storage, "Baixa/grava imagens", "Internal")
Rel(processing, ai, "Chama operações de IA", "Internal")
Rel(ai, inference, "HTTP octet-stream", "HTTP")
Rel(processing, notifications, "Registra notificações", "Internal")
Rel(notifications, kafka, "Publica eventos", "Kafka")
Rel(notifications, platform, "Entrega WSS", "WSS")
Rel(admin, mongo, "Lê/escreve", "MongoDB")
Rel(platform, mongo, "Health", "MongoDB")
Rel(platform, redis, "Health", "RESP")
Rel(platform, kafka, "Health/eventos", "Kafka")
Rel(storage, storageExt, "Local ou Cloudinary", "Filesystem/HTTPS")
@enduml
```

## Web components

```plantuml
@startuml
!include https://raw.githubusercontent.com/plantuml-stdlib/C4-PlantUML/master/C4_Component.puml
title PixPro - Web Components (implemented)

Container_Boundary(web, "Web Angular") {
  Component(core, "Core", "AuthService, ApiService, interceptors, guards, i18n", "Sessão JWT, HTTP, erros, idioma e rotas protegidas")
  Component(notifications, "Notifications", "NotificationsStore, WebSocketService", "Histórico, badge local e WSS autenticado")
  Component(auth, "Auth Feature", "Login, Register, Forgot/Reset", "Fluxos públicos de autenticação")
  Component(images, "Images Feature", "List, Detail, Upload", "Listagem, busca, filtros, upload e resultado")
  Component(projects, "Projects Feature", "List, Detail, Folders, AI Config", "CRUD, pastas, capa, ordem e configuração de IA")
  Component(processing, "Processing Feature", "Jobs list/detail", "Jobs seedados/mock no frontend; detalhe via batch")
  Component(results, "Results Feature", "Result viewer", "Zoom, download e metadados")
  Component(settings, "Settings Feature", "Profile, Preferences", "Perfil e preferências")
  Component(admin, "Admin Feature", "Metrics, Users, Audit", "Painel administrativo")
}

Rel(auth, core, "Usa", "Internal")
Rel(images, core, "REST", "HTTPS")
Rel(projects, core, "REST", "HTTPS")
Rel(processing, core, "REST", "HTTPS")
Rel(results, core, "REST", "HTTPS")
Rel(settings, core, "REST", "HTTPS")
Rel(admin, core, "REST", "HTTPS")
Rel(notifications, core, "REST + WSS", "HTTPS/WSS")
@enduml
```

## Component interfaces

### Backend

| Component | Interface | Protocol | Notes |
|-----------|-----------|----------|-------|
| Auth | `/auth/register`, `/login`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password` | HTTPS/JSON | JWT access + refresh, rate limiting |
| Users | `/users/me`, `/users/me/preferences`, `/users`, `/users/:id` | HTTPS/JSON | RBAC; admin routes guarded |
| Projects | `/projects`, `/projects/:id/folders`, `/projects/:projectId/ai-config` | HTTPS/JSON | AI config with request > project > catalogue precedence |
| Batches | `POST /projects/:projectId/batches` (multipart) | HTTPS/multipart | Max 20 files, 10 MB each, JPG/PNG/WebP |
| Images | `/images`, `/images/search`, `/images/:id`, `/images/:id/artifacts/:kind`, `/images/jobs` | HTTPS/JSON | Filters, search, jobs, retry |
| Processing | `/images/:id/process`, `/images/:id/reprocess`, `/images/jobs/:jobId/retry` | HTTPS/JSON | Kafka-backed |
| Results | `GET /images/:id/result` | HTTPS/JSON | 200/202/404 |
| Notifications | `GET /notifications` + WSS | HTTPS/WSS | History; read state is local in the Web |
| AI Catalogue | `GET /ai-models` | HTTPS/JSON | Catalogue from `AI_MODEL_CATALOGUE` |
| Admin | `/admin/metrics`, `/admin/users`, `/admin/audit` | HTTPS/JSON | Role `ADMIN` |
| Health/Metrics | `/health`, `/health/live`, `/health/ready`, `/metrics` | HTTPS | Prometheus format |

### External

| From → To | Protocol | Purpose |
|-----------|----------|---------|
| Web → API | HTTPS/JSON | REST |
| Web → API | WSS | Notifications; JWT in `Sec-WebSocket-Protocol` |
| API → Inference | HTTP octet-stream | AI operations; parameters in `X-PixPro-Parameters` |
| API → MongoDB | MongoDB wire | Primary state and user projection |
| API → Redis | RESP | Auth rate limiting and health |
| API ↔ Kafka | Kafka protocol | Events and DLQ |
| API → Storage | Filesystem/HTTPS | Object read/write |

## Notes

- The Web **still uses seeded/mock jobs** in `processing.service.ts`; it is not fully API-backed.
- The Web has **no sharing, comparison or public gallery** components.
- The API has **no separate worker**; the Kafka consumer and handlers live inside the API process.
- `FakeImageAiService` exists in the codebase but is **not wired**; `RealImageAiService` is the provider.

---

*Update when a module, controller, feature or external interface changes.*
