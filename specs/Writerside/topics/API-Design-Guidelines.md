# API Design Guidelines

This document defines the standards and conventions for designing PixPro's REST and WebSocket APIs.

## REST API Standards

### URL Structure

```
https://api.pixpro.app/api/v1/{resource}/{id}/{sub-resource}
```

| Rule | Example |
|------|---------|
| Use plural nouns | `/api/v1/images` not `/api/v1/image` |
| Use kebab-case for multi-word | `/api/v1/processing-jobs` |
| Nest resources logically | `/api/v1/projects/{id}/images` |
| Avoid deep nesting | Max 3 levels |

### HTTP Methods

| Method | Usage | Idempotent | Safe |
|--------|-------|------------|------|
| `GET` | Retrieve resources | Yes | Yes |
| `POST` | Create resources | No | No |
| `PUT` | Full update | Yes | No |
| `PATCH` | Partial update | No | No |
| `DELETE` | Delete resources | Yes | No |

### Status Codes

| Code | Usage | Example |
|------|-------|---------|
| `200 OK` | Successful GET, PUT, PATCH, DELETE | Resource updated |
| `201 Created` | Successful POST | Resource created |
| `204 No Content` | Successful DELETE | Resource deleted |
| `400 Bad Request` | Validation error | Invalid input |
| `401 Unauthorized` | Missing/invalid token | Token expired |
| `403 Forbidden` | Insufficient permissions | Non-admin access |
| `404 Not Found` | Resource doesn't exist | Invalid ID |
| `409 Conflict` | Resource already exists | Duplicate email |
| `422 Unprocessable Entity` | Business rule violation | Invalid state transition |
| `429 Too Many Requests` | Rate limit exceeded | > 100 req/min |
| `500 Internal Server Error` | Unexpected error | Database failure |

### Request/Response Format

```json
// Request
POST /api/v1/images
Content-Type: application/json
Authorization: Bearer <token>

{
  "originalName": "photo.jpg",
  "mimeType": "image/jpeg",
  "sizeBytes": 2456789
}

// Response
201 Created
Content-Type: application/json

{
  "id": "507f1f77bcf86cd799439011",
  "originalName": "photo.jpg",
  "url": "https://res.cloudinary.com/...",
  "processingStatus": "pending",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

### Error Response Format

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters"
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/api/v1/auth/register",
  "requestId": "req_1234567890"
}
```

### Pagination

```http
GET /api/v1/images?page=1&limit=20&sort=-createdAt
```

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Filtering and Sorting

```http
# Filter by status
GET /api/v1/images?processingStatus=completed

# Filter by multiple criteria
GET /api/v1/images?processingStatus=completed&projectId=123

# Sort by field
GET /api/v1/images?sort=-createdAt

# Search
GET /api/v1/images?search=landscape
```

### Rate Limiting

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705315800
```

## WebSocket API Standards

### Connection

```javascript
// Connect with JWT
const socket = io('wss://ws.pixpro.app', {
  auth: {
    token: '<access_token>'
  }
});
```

### Events

#### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `subscribe` | `{ channels: string[] }` | Subscribe to channels |
| `unsubscribe` | `{ channels: string[] }` | Unsubscribe from channels |
| `ping` | - | Keep-alive |

#### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `notification` | `Notification` | User notification |
| `processing_update` | `ProcessingUpdate` | Job status change |
| `error` | `Error` | Error notification |
| `pong` | - | Keep-alive response |

### Message Format

```json
{
  "event": "processing_update",
  "data": {
    "jobId": "job_123",
    "imageId": "img_456",
    "status": "completed",
    "progress": 100,
    "resultUrl": "https://res.cloudinary.com/..."
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Channel Naming

```
user:{userId}:notifications
user:{userId}:processing
project:{projectId}:updates
```

## Versioning Strategy

| Strategy | Implementation |
|----------|---------------|
| URL Path | `/api/v1/`, `/api/v2/` |
| Deprecation | `Deprecation` header |
| Sunset | `Sunset` header (6 months notice) |

## Security Standards

| Standard | Implementation |
|----------|---------------|
| Authentication | JWT with refresh tokens |
| Authorization | RBAC (user, admin roles) |
| Input Validation | class-validator DTOs |
| Rate Limiting | 100 req/min per user |
| CORS | Whitelist origins |
| HTTPS | Required in production |

## Documentation Standards

| Standard | Tool |
|----------|------|
| REST API | OpenAPI 3.0 (Swagger) |
| WebSocket API | AsyncAPI |
| Code Annotations | `@nestjs/swagger` |
| Examples | Request/Response examples |

## API Checklist

Before releasing a new endpoint:

- [ ] Follows URL naming conventions
- [ ] Uses correct HTTP method
- [ ] Returns appropriate status code
- [ ] Request/response documented
- [ ] Input validation implemented
- [ ] Error handling implemented
- [ ] Authentication/authorization applied
- [ ] Rate limiting configured
- [ ] Unit tests written
- [ ] Integration tests written
- [ ] OpenAPI spec updated
- [ ] Example requests provided

---

