# Logging Best Practices

PixPro uses structured logging with correlation IDs for distributed tracing across services.

## Logging Framework

| Layer | Tool | Format |
|-------|------|--------|
| **Backend** | NestJS Logger + Pino | JSON |
| **Frontend** | Custom Logger Service | Console + Remote |
| **Workers** | Pino | JSON |

## Log Levels

| Level | Usage | Example |
|-------|-------|---------|
| **ERROR** | Application errors, exceptions | Database connection failed |
| **WARN** | Recoverable issues, deprecated usage | Rate limit approaching |
| **INFO** | Business events, state changes | User registered, image processed |
| **DEBUG** | Detailed debugging information | Request/response payloads |
| **TRACE** | Very detailed flow tracking | Function entry/exit |

## Structured Log Format

```json
{
  "level": "info",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "pixpro-api",
  "version": "1.2.0",
  "environment": "production",
  "traceId": "abc123def456",
  "spanId": "span789",
  "userId": "user123",
  "message": "Image processing completed",
  "metadata": {
    "imageId": "img456",
    "jobId": "job789",
    "modelType": "enhance",
    "processingTimeMs": 2340
  }
}
```

## Backend Logging (Pino)

### Why Pino?

| Feature | Pino | Winston | Bunyan |
|---------|------|---------|--------|
| **Performance** | Fastest (2x faster than Winston) | Slower | Medium |
| **JSON Native** | Built-in | Requires transport | Built-in |
| **Async** | Non-blocking | Blocking | Blocking |
| **Pretty Print** | Via pino-pretty | Built-in | Via pino-pretty |
| **Ecosystem** | Large, active | Large, mature | Smaller |

### Installation

```bash
npm install pino pino-pretty
npm install -D @types/pino
```

### Logger Configuration

```typescript
// shared/logging/pino.logger.ts
import { Injectable } from '@nestjs/common';
import { Logger, LoggerOptions } from 'pino';
import * as pino from 'pino';

@Injectable()
export class PinoLogger implements Logger {
  private readonly logger: Logger;

  constructor(options?: LoggerOptions) {
    this.logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      transport: process.env.NODE_ENV === 'development'
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'SYS:standard',
              ignore: 'pid,hostname',
            },
          }
        : undefined,
      base: {
        service: 'pixpro-api',
        version: process.env.APP_VERSION,
        environment: process.env.NODE_ENV,
      },
      timestamp: pino.stdTimeFunctions.isoTime,
      formatters: {
        level(label) {
          return { level: label };
        },
      },
      ...options,
    });
  }

  log(message: string, context?: string, metadata?: Record<string, any>) {
    this.logger.info({ context, metadata }, message);
  }

  error(message: string, trace?: string, context?: string, metadata?: Record<string, any>) {
    this.logger.error({ context, trace, metadata }, message);
  }

  warn(message: string, context?: string, metadata?: Record<string, any>) {
    this.logger.warn({ context, metadata }, message);
  }

  debug(message: string, context?: string, metadata?: Record<string, any>) {
    this.logger.debug({ context, metadata }, message);
  }

  trace(message: string, context?: string, metadata?: Record<string, any>) {
    this.logger.trace({ context, metadata }, message);
  }

  fatal(message: string, context?: string, metadata?: Record<string, any>) {
    this.logger.fatal({ context, metadata }, message);
  }

  child(bindings: Record<string, any>): Logger {
    return this.logger.child(bindings);
  }
}
```

### Using the Logger

```typescript
// image.service.ts
import { Injectable } from '@nestjs/common';
import { PinoLogger } from '../shared/logging/pino.logger';

@Injectable()
export class ImageService {
  constructor(
    private readonly logger: PinoLogger,
  ) {}

  async processImage(imageId: string, modelType: string) {
    const log = this.logger.child({ imageId, modelType });

    log.info('Starting image processing');

    try {
      const result = await this.doProcessing(imageId, modelType);

      log.info({ processingTimeMs: result.duration }, 'Image processing completed');

      return result;
    } catch (error) {
      log.error({ err: error }, 'Image processing failed');
      throw error;
    }
  }
}
```

### Request Logging Middleware

```typescript
// shared/middleware/request-logger.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PinoLogger } from '../logging/pino.logger';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  constructor(private readonly logger: PinoLogger) {}

  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    const { method, url, headers } = req;
    const requestId = headers['x-request-id'] || crypto.randomUUID();

    res.on('finish', () => {
      const duration = Date.now() - start;
      const { statusCode } = res;

      this.logger.log({
        requestId,
        method,
        url,
        statusCode,
        duration,
        userAgent: headers['user-agent'],
      }, 'HTTP Request');
    });

    next();
  }
}
```

### Worker Logging

```typescript
// worker/processors/base.processor.ts
import { Logger } from 'pino';

export abstract class BaseProcessor {
  protected readonly logger: Logger;

  constructor() {
    this.logger = pino({
      level: process.env.LOG_LEVEL || 'info',
      base: {
        service: 'pixpro-worker',
        workerId: process.env.WORKER_ID || 'unknown',
      },
    });
  }

  protected logJobStart(jobId: string, data: any) {
    this.logger.info({ jobId, data }, 'Job started');
  }

  protected logJobComplete(jobId: string, duration: number) {
    this.logger.info({ jobId, duration }, 'Job completed');
  }

  protected logJobError(jobId: string, error: Error) {
    this.logger.error({ jobId, err: error }, 'Job failed');
  }
}
```

## Correlation IDs

### Generating Correlation IDs

```typescript
// shared/interceptors/correlation-id.interceptor.ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CorrelationIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    
    // Use existing correlation ID or generate new one
    const correlationId = request.headers['x-correlation-id'] || uuidv4();
    request.correlationId = correlationId;

    // Add to response headers
    const response = context.switchToHttp().getResponse();
    response.setHeader('x-correlation-id', correlationId);

    return next.handle();
  }
}
```

### Propagating Correlation IDs

```typescript
// HTTP Client with correlation ID
import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class ExternalApiService {
  constructor(private readonly httpService: HttpService) {}

  async callExternalService(data: any, correlationId: string) {
    return this.httpService.post('https://api.example.com/process', data, {
      headers: {
        'x-correlation-id': correlationId,
      },
    });
  }
}
```

```typescript
// Kafka message with correlation ID
await this.kafkaProducer.send({
  topic: 'pixpro.processing.events',
  messages: [{
    key: jobId,
    value: JSON.stringify({
      eventType: 'ImageProcessed',
      metadata: {
        correlationId: this.correlationId,
        causationId: previousEventId,
      },
      payload: { ... },
    }),
  }],
});
```

## Frontend Logging

### Logger Service

```typescript
// core/logging/logger.service.ts
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

@Injectable({ providedIn: 'root' })
export class LoggerService {
  private readonly isProduction = environment.production;

  debug(message: string, ...data: any[]): void {
    if (!this.isProduction) {
      console.debug(`[DEBUG] ${message}`, ...data);
    }
  }

  info(message: string, ...data: any[]): void {
    console.info(`[INFO] ${message}`, ...data);
  }

  warn(message: string, ...data: any[]): void {
    console.warn(`[WARN] ${message}`, ...data);
  }

  error(message: string, error?: Error, ...data: any[]): void {
    console.error(`[ERROR] ${message}`, error, ...data);
    
    // Send to remote logging service in production
    if (this.isProduction) {
      this.sendToRemoteLogging(message, error, data);
    }
  }

  private sendToRemoteLogging(message: string, error?: Error, data: any[]): void {
    // Implement remote logging (e.g., Sentry, LogRocket, custom endpoint)
  }
}
```

### Using the Logger

```typescript
// image-upload.component.ts
import { Component, inject } from '@angular/core';
import { LoggerService } from '../../core/logging/logger.service';

@Component({ ... })
export class ImageUploadComponent {
  private readonly logger = inject(LoggerService);

  async onUpload(file: File): Promise<void> {
    this.logger.info('Starting file upload', { fileName: file.name, fileSize: file.size });

    try {
      const result = await this.uploadService.upload(file);
      this.logger.info('File upload completed', { imageId: result.id });
    } catch (error) {
      this.logger.error('File upload failed', error as Error, { fileName: file.name });
    }
  }
}
```

## What to Log

### DO Log

| Event | Level | Context |
|-------|-------|---------|
| User authentication | INFO | userId, method |
| Authorization failures | WARN | userId, resource, action |
| API requests | DEBUG | method, path, duration |
| Database queries | DEBUG | query, duration |
| External service calls | INFO | service, endpoint, duration |
| Business events | INFO | entity, action, metadata |
| Errors and exceptions | ERROR | stack, context, metadata |
| Performance metrics | DEBUG | operation, duration |
| Configuration changes | WARN | key, oldValue, newValue |

### DON'T Log

| Never Log | Reason |
|-----------|--------|
| Passwords | Security risk |
| Credit card numbers | PCI compliance |
| JWT tokens | Security risk |
| Personal identifiable information (PII) | GDPR compliance |
| Full request/response bodies | May contain sensitive data |
| Database connection strings | Contains credentials |

## Log Sampling

For high-volume logs, use sampling:

```typescript
// Sample 10% of debug logs in production
if (process.env.NODE_ENV === 'production' && Math.random() > 0.1) {
  return; // Skip logging
}
```

## Log Retention

| Environment | Retention | Storage |
|-------------|-----------|---------|
| Development | 7 days | Local files |
| Staging | 30 days | CloudWatch/Stackdriver |
| Production | 90 days | CloudWatch/Stackdriver + Archive |

## Monitoring and Alerting

### Key Metrics

| Metric | Threshold | Alert |
|--------|-----------|-------|
| Error rate | > 1% | PagerDuty |
| p95 latency | > 1s | Slack warning |
| p99 latency | > 3s | PagerDuty |
| Log volume spike | > 200% baseline | Slack warning |

### Log Queries

```bash
# Find all errors for a specific user
jq 'select(.level == "error" and .userId == "user123")' app.log

# Find slow requests (> 1s)
jq 'select(.metadata.durationMs > 1000)' app.log

# Count errors by type
jq -r 'select(.level == "error") | .metadata.errorType' app.log | sort | uniq -c | sort -rn
```

## Performance Considerations

- Use async logging to avoid blocking
- Avoid logging in hot paths (loops)
- Use lazy evaluation for expensive log computations
- Configure appropriate log levels per environment

```typescript
// BAD: Expensive operation even when log level is disabled
this.logger.debug(`User data: ${JSON.stringify(expensiveOperation())}`);

// GOOD: Lazy evaluation
this.logger.debug(() => `User data: ${JSON.stringify(expensiveOperation())}`);
```