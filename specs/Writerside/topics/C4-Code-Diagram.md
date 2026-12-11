# C4 Code Diagram

> **Status**: Implemented (as-is), reviewed 2026-12-01.
> Source of truth: `api/src/modules/**/schemas`, `api/src/modules/processing/ai`.

This diagram shows the main domain documents and the AI catalogue/provider classes that exist in the code.

## Domain model (Mongoose schemas)

```plantuml
@startuml
skinparam classAttributeIconSize 0
title PixPro - Domain Model (implemented)

class User {
  - _id: ObjectId
  - revision: number
  - projectionPending: boolean
  - projectionCorrelationId?: string
  - deleted: boolean
  - createdAt: Date
  - updatedAt: Date
  - name: string
  - email: string
  - tokenVersion: number
  - passwordHash: string
  - roles: Role[]
  - refreshTokenHash?: string
  - refreshTokenExpiresAt?: Date
  - rotatedRefreshTokenHashes?: string[]
  - status: string
  - bio: string
  - company: string
  - timezone: string
  - preferences: UserPreferences
  - passwordResetTokenHash?: string
  - passwordResetExpiresAt?: Date
}

class UserPreferences {
  - language: string
  - theme: string
  - emailNotifications: boolean
  - processingNotifications: boolean
  - productUpdates: boolean
}

class UserProjection {
  - _id: ObjectId
  - revision: number
  - deleted: boolean
  - name?: string
  - email?: string
  - status?: string
  - createdAt?: Date
  - updatedAt?: Date
}

class Project {
  - _id: ObjectId
  - name: string
  - description?: string
  - ownerId: ObjectId
  - coverImageId?: ObjectId
  - status: ProjectStatus
  - deleted: boolean
  - deletedAt?: Date
  - aiConfig?: ProjectAiConfig
}

class ProjectFolder {
  - _id: ObjectId
  - projectId: ObjectId
  - ownerId: ObjectId
  - name: string
  - path: string
}

class Batch {
  - _id: ObjectId
  - projectId?: ObjectId
  - ownerId: ObjectId
  - effects: string[]
  - modelId?: string
  - backgroundModelId?: string
  - upscaleModelId?: string
  - parameters?: Record<string, string | number | boolean>
  - effectiveAiConfig?: EffectiveAiConfig
  - sourceImageId?: ObjectId
  - status: BatchStatus
  - total: number
  - processed: number
  - failed: number
}

class Image {
  - _id: ObjectId
  - projectId?: ObjectId
  - batchId?: ObjectId
  - folderId?: ObjectId
  - position: number
  - ownerId: ObjectId
  - originalName: string
  - searchName: string
  - mimeType: string
  - sizeBytes: number
  - width?: number
  - height?: number
  - storageKey: string
  - url: string
  - effect?: string
  - processedKey?: string
  - processedUrl?: string
  - previewKey?: string
  - previewUrl?: string
  - resultKey?: string
  - resultUrl?: string
  - aiStages?: Record<string, ImageStatus>
  - detections?: Detection[]
  - status: ImageStatus
  - aiStatus: ImageAiStatus
  - failureReason?: string
  - failureCode?: ImageFailureCode
  - storageConfirmedAt?: Date
  - failedAt?: Date
  - expiredAt?: Date
  - deletionRequestedAt?: Date
  - storagePurgedAt?: Date
  - deleted: boolean
}

class Job {
  - _id: ObjectId
  - jobId: string
  - imageId: ObjectId
  - ownerId: ObjectId
  - projectId?: ObjectId
  - batchId?: ObjectId
  - effect: string
  - effects?: string[]
  - modelId?: string
  - backgroundModelId?: string
  - upscaleModelId?: string
  - parameters: Record<string, unknown>
  - effectiveAiConfig?: EffectiveAiConfig
  - status: JobStatus
  - stage: JobStage
  - correlationId: string
  - progress: number
  - retryCount: number
  - failureCode?: string
  - failureMessage?: string
  - failedAt?: Date
  - retryOf?: ObjectId
  - imageName?: string
}

class Notification {
  - _id: ObjectId
  - ownerId: ObjectId
  - kind: NotificationKind
  - titleKey: string
  - messageKey: string
  - params: Record<string, unknown>
  - jobId: string
  - imageId: string
  - correlationId: string
  - resultKeys?: NotificationResultKeys
  - readAt?: Date
  - eventId?: string
}

class AuditLog {
  - _id: ObjectId
  - actorId: ObjectId
  - actorEmail: string
  - action: string
  - targetType: string
  - targetId: string
  - targetEmail?: string
  - targetDisplay?: string
  - metadata: object
  - correlationId?: string
  - createdAt: Date
  - expiresAt?: Date
}

class StorageWebhookReceipt {
  - _id: ObjectId
  - provider: string
  - eventId: string
  - createdAt: Date
}

class Detection {
  - label: string
  - confidence: number
  - x?: number
  - y?: number
  - width?: number
  - height?: number
}

User "1" *-- "1" UserPreferences : has
User "1" --> "*" Project : owns
User "1" --> "*" Image : owns
Project "1" --> "*" ProjectFolder : contains
Project "1" --> "*" Image : contains
Project "1" --> "*" Batch : groups
Batch "1" --> "*" Image : produced
Batch "1" --> "*" Job : tracks
Image "1" --> "*" Job : processed by
Image "1" --> "0..1" Notification : notifies
Job "1" --> "0..1" Notification : notifies
User "1" --> "*" Notification : receives
User "1" --> "*" AuditLog : acts
User "1" --> "0..1" UserProjection : projected as
@enduml
```

## AI catalogue and provider

```plantuml
@startuml
skinparam classAttributeIconSize 0
title PixPro - AI Catalogue and Provider (implemented)

class AiModelCatalogueService {
  - models: Map<string, ConfiguredAiModel>
  + list(): AiModelDto[]
  + find(id: string): ConfiguredAiModel?
  + findForOperation(op: AiOperation): ConfiguredAiModel?
  + forOperation(op: AiOperation): ConfiguredAiModel
  + defaultModel(): ConfiguredAiModel
  + validateParameters(modelId: string, params: object): object
}

class ConfiguredAiModel {
  + id: string
  + name: string
  + provider: string
  + description: string
  + operation: AiOperation
  + endpoint: string
  + apiKeyEnv?: string
  + parameters: Record<string, AiParameterSchema>
}

class AiParameterSchema {
  + type: "number" | "select" | "boolean"
  + default: string | number | boolean
  + min?: number
  + max?: number
  + step?: number
  + enum?: (string | number | boolean)[]
  + description: string
  + unit?: string
}

interface ImageAiProvider {
  + detectObjects(buffer: Buffer): Promise<DetectionResult[]>
}

class RealImageAiService {
  - apiUrl: string
  - apiKey: string
  + detectObjects(buffer, model?, params?): Promise<DetectionResult[]>
  + removeBackground(buffer, model, params?): Promise<Buffer>
  + upscale(buffer, model, params?): Promise<Buffer>
}

class FakeImageAiService {
  + detectObjects(buffer: Buffer): Promise<DetectionResult[]>
}

class ImageProcessorService {
  + processImage(buffer, effects, modelId?, backgroundModelId?, upscaleModelId?, params?): Promise<ProcessedImage>
}

AiModelCatalogueService --> ConfiguredAiModel : manages
ConfiguredAiModel --> AiParameterSchema : defines
ImageProcessorService --> AiModelCatalogueService : resolves models
ImageProcessorService --> RealImageAiService : remove bg/upscale/detect
ImageProcessorService --> FakeImageAiService : NOT WIRED
ImageAiProvider <|.. RealImageAiService
ImageAiProvider <|.. FakeImageAiService
@enduml
```

## Enumerations

| Enum | Values |
|------|--------|
| `Role` | `USER`, `ADMIN` |
| `ImageStatus` | `UPLOADED`, `PROCESSING`, `DONE`, `FAILED`, `EXPIRED` |
| `ImageAiStatus` | `NOT_REQUESTED`, `PENDING`, `DONE`, `FAILED` |
| `ImageFailureCode` | `UPLOAD_MISSING`, `PROCESSING_FAILED`, `OBJECT_DELETED`, `ABANDONED` |
| `JobStatus` | `queued`, `running`, `completed`, `failed` |
| `JobStage` | `unknown`, `preparation`, `inference`, `postprocessing`, `completed` |
| `BatchStatus` | `QUEUED`, `PROCESSING`, `COMPLETED`, `PARTIAL`, `FAILED`, `CANCELLED` |
| `ProjectStatus` | `ACTIVE`, `ARCHIVED` |
| `AiOperation` | `detect-objects`, `remove-background`, `upscale` |
| `AiParameterType` | `number`, `select`, `boolean` |
| `NotificationKind` | `processing.started`, `processing.completed`, `processing.failed` |

## Notes

- `StoredEvent`, `ModelType`, `EnhanceModel`, `DetectModel` and `ArtisticModel` from the previous
  diagram **do not exist** in the current code.
- `UserProjection` is the only explicit CQRS read model; there is no event store or replay.
- `FakeImageAiService` is present but not injected. `ProcessingModule` binds `IMAGE_AI_PROVIDER` to
  `RealImageAiService`.

---

*Update when a schema, enum, AI catalogue field or provider contract changes.*
