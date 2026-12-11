# API-First Methodology

PixPro follows an API-first approach where API contracts are designed and agreed upon before implementation begins.

## Principles

| Principle | Description |
|-----------|-------------|
| **Contract First** | Define API contract before coding |
| **Consumer-Driven** | Design APIs based on consumer needs |
| **Versioned** | APIs are versioned from day one |
| **Documented** | Documentation is generated from code |
| **Testable** | Contracts can be automatically tested |

## Workflow

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Design    │───►│   Review    │───►│  Implement  │───►│   Test      │
│   API       │    │   Contract  │    │   API       │    │   Contract  │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
       │                  │                  │                  │
       ▼                  ▼                  ▼                  ▼
   OpenAPI Spec    Team Agreement    Code + Docs       Contract Tests
```

## API Specification Strategy

### REST APIs (OpenAPI 3.0)

When implementation begins, each API route will be documented with:

1. **Tags** — Logical grouping
2. **Summary** — Short description
3. **Description** — Detailed description
4. **Security** — Required authentication
5. **Request Body** — Schema (for PUT/PATCH/POST)
6. **Responses** — All possible codes (200, 400, 401, 404, 500)
7. **Schemas** — Reusable models in `components/schemas`

### WebSocket APIs (AsyncAPI)

Real-time events will be documented with:

1. **Channel naming** — `user:{userId}:notifications`
2. **Message format** — Event payload structure
3. **Security** — Authentication requirements
4. **Examples** — Sample messages

## API Versioning

| Version | Status | Base URL |
|---------|--------|----------|
| v1 | Planned | `/api/v1/` |

Version will be specified in the URL path for clarity.

## Implemented Contracts

The current REST API is served under the global `/api` prefix. Swagger UI is
available at `/api/docs` and the generated OpenAPI document at
`/api/docs/openapi.json`.

### Notification history and recovery

`GET /api/notifications` returns the authenticated user's notifications newest
first, using the shared pagination envelope plus `retentionDays` and
`unreadCount`. Filters are `kind`, `read` (with the Web alias `unreadOnly`),
`search` and the opaque `since` cursor. Every item exposes its own `cursor`;
passing it as `since` returns only newer events, which is the reconnect recovery
path. A malformed cursor is a `400`.

| Event type | Payload |
|------------|---------|
| `processing.started` | `jobId`, `imageId`, `status`, `startedAt`, `correlationId` |
| `processing.completed` | `jobId`, `imageId`, `completedAt`, `resultKeys` |

Events are published to `pixpro.notifications.events` using a canonical envelope
(`eventId`, `type`, `version`, `occurredAt`, `correlationId`, `payload`) and
forwarded over the WebSocket only to the notification owner. Retention defaults
to 30 days and is configurable through `NOTIFICATION_RETENTION_DAYS`; see
[US-070](US-070-notification-history.md) for the full contract.

### Image result

`GET /api/images/{id}/result` returns `200` with the completed result, `202`
while the job or image is still processing, and `404` when neither a result nor
an active job exists. Images owned by another user also return `404` so the API
does not reveal their existence. The completed body includes the original and
result artifacts, their stable download URLs, the model, the resolved
parameters, the attempt and the stage timings. See
[US-075](US-075-result-view.md) for the response fields.

## Tools

| Tool | Purpose | Status |
|------|---------|--------|
| **Swagger UI** | Interactive API documentation at `/api/docs` | Implemented |
| **OpenAPI document** | Generated at `/api/docs/openapi.json` | Implemented |
| **AsyncAPI** | WebSocket API documentation | Documented separately |
| **OpenAPI Validator** | Contract testing | Planned |
| **Postman** | Manual API testing | Optional |

## Implementation Status

> **Note**: The contracts above are implemented and covered by integration
> tests. This document keeps the methodology and the current contract summary;
> endpoint-level details live in the corresponding user stories.

---

