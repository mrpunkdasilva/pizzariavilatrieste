# API Documentation

This section covers the API-first methodology and design guidelines for PixPro's REST and WebSocket APIs.

## Topics

| Topic | Description |
|-------|-------------|
| [API-First Methodology](API-First-Methodology.md) | Design-first approach to API development |
| [API Design Guidelines](API-Design-Guidelines.md) | REST and WebSocket API standards |

## Overview

PixPro exposes APIs at two levels:

| API Type | Protocol | Documentation |
|----------|----------|---------------|
| REST API | HTTP/JSON | OpenAPI 3.0 (Swagger) |
| WebSocket API | WS/WSS | AsyncAPI |

## Quick Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | User registration |
| `/api/auth/login` | POST | User login |
| `/api/auth/refresh` | POST | Refresh access token |
| `/api/users/me` | GET | Get current user profile |
| `/api/images` | GET | List user images |
| `/api/images/upload-url` | GET | Get signed upload URL |
| `/api/images/:id` | GET | Get image details |
| `/api/images/:id/result` | GET | Get the processed result, 202 while running |
| `/api/images/:id/artifacts/original` | GET | Download the original artifact |
| `/api/images/:id/artifacts/processed` | GET | Download the processed artifact |
| `/api/notifications` | GET | List the caller's notification history |
| `/api/projects` | GET | List user projects |
| `/api/projects` | POST | Create new project |
| `/api/processing/jobs` | GET | List processing jobs |
| `/api/processing/jobs` | POST | Create processing job |
| `/ws` | WebSocket | Real-time notifications |

## Authentication

All API endpoints (except registration and login) require JWT authentication:

```http
Authorization: Bearer <access_token>
```

## Base URLs

| Environment | REST API | WebSocket |
|-------------|----------|-----------|
| Local | `http://localhost:3000` | `ws://localhost:3001` |
| Staging | `https://staging-api.pixpro.app` | `wss://staging-ws.pixpro.app` |
| Production | `https://api.pixpro.app` | `wss://ws.pixpro.app` |

---

