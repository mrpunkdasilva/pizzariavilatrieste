# Database Design (NoSQL - MongoDB)

This document describes the **document model** used by PixPro: collections, embedded documents, references, indexes, and consistency rules.

PixPro persists data in **MongoDB 7.x** through Mongoose (see [ADR-003](Architecture-Decision-Record.md)). There are **no tables, no foreign keys, and no joins**. Every business entity is a document, every relationship is either *embedded* (a subdocument) or *referenced* (an `ObjectId` resolved by the application), and every read query must be answerable by a single collection plus an index.

Event sourcing lives in **Kafka**, not in MongoDB. MongoDB holds the **write model** and the **read projections** rebuilt from Kafka topics (see [ADR-005](Architecture-Decision-Record.md)).

---

## 1. Design Principles

| # | Principle | Consequence in practice |
|---|-----------|------------------------|
| 1 | **Documents, not rows** | Heterogeneous data (EXIF, AI tags, model configs) is stored natively, no `metadata` EAV table |
| 2 | **Embed what is read together** | Subdocuments avoid round-trips, but arrays must stay bounded |
| 3 | **Reference what is shared or unbounded** | Job history, tokens, and notifications are separate collections |
| 4 | **Denormalize reads** | `projects.counts`, `users.stats`, `processing_jobs.projectId` are copies, not joins |
| 5 | **One index per query** | Every endpoint in the API has a matching index documented below |
| 6 | **Integrity in the application layer** | MongoDB does not enforce references; commands validate and repair |
| 7 | **Single-document atomicity first** | Multi-document transactions are the exception, not the rule |
| 8 | **Additive schema evolution** | New optional fields only; no destructive migrations on live collections |
| 9 | **Enforce shape twice** | Mongoose schemas for DX + `$jsonSchema` validators so external writers cannot corrupt data |
| 10 | **Nothing unbounded in a document** | Hard 16 MB limit per document is treated as a design constraint |

---

## 2. Collection Topology

The diagrams below are ER-style views of the document model. MongoDB enforces **no** foreign keys: `<<PK>>` marks the document identifier and `<<FK>>` marks an indexed `ObjectId` pointer that the **application layer** resolves. Solid relationships are references (separate collections); the *Embedded* relations are subdocuments stored inside the parent document.

```plantuml
@startuml
' PixPro - Core Collections (MongoDB document model)
skinparam classAttributeIconSize 0
skinparam linetype ortho
skinparam shadowing false
hide circle
title PixPro - Core Collections (MongoDB)

entity "users" as users {
  * _id : ObjectId <<PK>>
  --
  email : string <<unique>>
  passwordHash : string
  name : string
  avatarUrl : string
  role : string <<enum: user, admin>>
  stats.projectCount : int <<denormalized>>
  stats.imageCount : int <<denormalized>>
  stats.processedImageCount : int <<denormalized>>
  stats.unreadNotifications : int <<denormalized>>
  security.failedLoginAttempts : int
  security.lockedUntil : datetime
  status : string <<enum: active, suspended, deleted>>
  lastLoginAt : datetime
  createdAt : datetime
  updatedAt : datetime
}

entity "projects" as projects {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  name : string
  slug : string <<unique per user>>
  description : string
  folderPath : string
  coverImageId : ObjectId <<FK>>
  settings.isPublic : bool
  settings.allowDownload : bool
  settings.defaultModelType : string
  counts.imageCount : int <<denormalized>>
  counts.processedCount : int <<denormalized>>
  counts.totalSizeBytes : long <<denormalized>>
  tags : string[]
  lastActivityAt : datetime
  status : string <<enum: active, deleted>>
  createdAt : datetime
  updatedAt : datetime
}

entity "images" as images {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  projectId : ObjectId <<FK>>
  batchId : ObjectId <<FK>>
  originalName : string
  mimeType : string <<enum: jpeg, png, webp, avif>>
  format : string
  sizeBytes : long
  width : int
  height : int
  checksum : string <<dedup>>
  storage.provider : string <<cloudinary>>
  storage.publicId : string <<unique>>
  storage.secureUrl : string
  tags : string[] <<multikey index>>
  dominantColors : string[]
  ai : object <<embedded>>
  lastJobId : ObjectId <<FK>>
  stats.jobCount : int <<denormalized>>
  status : string <<enum: active, deleted>>
  deletedAt : datetime
  createdAt : datetime
  updatedAt : datetime
}

entity "upload_batches" as batches {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  projectId : ObjectId <<FK>>
  status : string <<enum: pending, uploading, completed, partial, failed>>
  totals.files : int
  totals.uploaded : int
  totals.failed : int
  totals.totalSizeBytes : long
  items : array <<embedded, bounded>>
  expiresAt : datetime <<TTL>>
  createdAt : datetime
  updatedAt : datetime
}

entity "processing_jobs" as jobs {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  imageId : ObjectId <<FK>>
  projectId : ObjectId <<FK, denormalized>>
  modelType : string <<FK to ai_models.key>>
  modelVersion : string <<FK to ai_models.version>>
  modelConfig : object
  inputParams : object
  status : string <<enum: queued, running, completed, failed, cancelled>>
  priority : string <<enum: low, normal, high>>
  progress : int <<0..100>>
  stage : string
  attempt : int
  maxAttempts : int
  lease.workerId : string
  lease.expiresAt : datetime <<claim/renew>>
  result : object <<nullable>>
  error : object <<nullable>>
  timings.queuedAt : datetime
  timings.startedAt : datetime
  timings.completedAt : datetime
  correlationId : string
  expiresAt : datetime <<TTL>>
  createdAt : datetime
  updatedAt : datetime
}

entity "ai_models" as models {
  * _id : ObjectId <<PK>>
  --
  key : string <<FK>>
  version : string <<FK>>
  name : string
  provider : string <<enum: cloudinary, custom>>
  status : string <<enum: available, deprecated>>
  description : string
  parameters : array <<embedded form schema>>
  capabilities : string[]
  limits : object
  createdAt : datetime
  updatedAt : datetime
}

users ||--o{ projects   : "1:N owns"
users ||--o{ images     : "1:N uploads"
projects ||--o{ images  : "1:N contains"
projects ||--o{ batches : "1:N receives"
batches ||--o{ images   : "1:N creates"
images ||--o{ jobs      : "1:N processed by"
users ||--o{ jobs       : "1:N requests"
models ||--o{ jobs      : "1:N configures"
images |o--o| projects  : "0..1 cover"

note bottom of jobs
  <b>Job history is NOT embedded in images</b>
  Reprocessing is unbounded (US-017),
  so the array would break the 16 MB limit.
  images keeps only <b>lastJobId</b>.
end note

note bottom of models
  <b>parameters[] is embedded</b>
  read with the catalog, written once,
  and its size is bounded.
end note
@enduml
```

```plantuml
@startuml
' PixPro - Auth, Engagement and Event Bus
skinparam classAttributeIconSize 0
skinparam linetype ortho
skinparam shadowing false
hide circle
title PixPro - Auth, Engagement and Event Bus

entity "users" as users {
  * _id : ObjectId <<PK>>
  --
  email : string <<unique>>
  stats.unreadNotifications : int <<denormalized>>
  status : string
}

entity "refresh_tokens" as refresh {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  tokenHash : string <<unique, raw token never stored>>
  familyId : string <<rotation lineage>>
  deviceInfo : string
  lastUsedAt : datetime
  revokedAt : datetime <<nullable>>
  expiresAt : datetime <<TTL>>
  createdAt : datetime
}

entity "password_resets" as resets {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  tokenHash : string <<unique>>
  requestedIp : string
  attempts : int
  usedAt : datetime <<nullable>>
  expiresAt : datetime <<TTL>>
  createdAt : datetime
}

entity "notifications" as notifs {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  type : string <<enum: processing_started, processing_complete, processing_failed, system>>
  severity : string <<enum: info, warning, error>>
  title : string
  body : string
  data.imageId : ObjectId <<denormalized>>
  data.jobId : ObjectId <<denormalized>>
  data.thumbnailUrl : string
  read : bool
  readAt : datetime <<nullable>>
  expiresAt : datetime <<TTL>>
  createdAt : datetime
}

entity "share_links" as links {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  resourceType : string <<enum: image, project>>
  resourceId : ObjectId <<FK>>
  tokenHash : string <<unique>>
  permissions : string[]
  maxDownloads : int <<nullable>>
  downloadCount : int
  lastAccessedAt : datetime <<nullable>>
  revokedAt : datetime <<nullable>>
  expiresAt : datetime <<TTL>>
  createdAt : datetime
}

entity "outbox_messages" as outbox {
  * _id : ObjectId <<PK>>
  --
  topic : string
  key : string <<partition key: userId>>
  eventType : string
  aggregateType : string
  aggregateId : ObjectId
  payload : object
  metadata.correlationId : string
  metadata.causationId : string <<nullable>>
  status : string <<enum: pending, published, failed>>
  attempts : int
  availableAt : datetime <<retry backoff>>
  publishedAt : datetime <<nullable>>
  expiresAt : datetime <<TTL>>
  createdAt : datetime
}

entity "images" as images {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  projectId : ObjectId <<FK>>
  status : string
}

entity "processing_jobs" as jobs {
  * _id : ObjectId <<PK>>
  --
  userId : ObjectId <<FK>>
  imageId : ObjectId <<FK>>
  status : string
}

entity "kafka" as kafka #LightYellow {
  eventId : string <<event store - ADR-005>>
  eventType : string
  aggregateId : string
  payload : object
  timestamp : datetime
}

users ||--o{ refresh   : "1:N sessions"
users ||--o{ resets    : "1:N requests"
users ||--o{ notifs    : "1:N receives"
users ||--o{ links     : "1:N shares"
users ||--o{ outbox    : "1:N emits"
jobs   ||--o{ notifs   : "1:N triggers"
images ||--o{ links    : "1:N shared as"

note bottom of refresh
  <b>Not embedded in users</b>
  An embedded token array cannot be
  expired by a TTL index (top-level
  fields only) and grows unbounded.
end note

note bottom of outbox
  <b>Kafka is the event store</b>
  MongoDB stores the write model and
  the read projections rebuilt from
  topics. The outbox guarantees that a
  write and the intent to publish its
  event commit together.
end note

kafka }o--|| outbox : "outbox relay publishes"
kafka ||--o{ users    : "rebuilds projection"
kafka ||--o{ notifs   : "rebuilds projection"
@enduml
```

### Relationship Map

| From | To | Strategy | Cardinality | Rationale |
|------|----|----------|-------------|-----------|
| User → Projects | reference | 1:N | Many projects per user, read independently |
| User → Images | reference | 1:N | Gallery never loads projects |
| Project → Images | reference | 1:N | Images move between projects; independent lifecycle |
| Project → UploadBatches | reference | 1:N | Batches expire (TTL) and must not bloat the project document |
| Image → ProcessingJobs | reference | 1:N | Unbounded history; must stay outside the image document |
| Image → AI result | embedded | 1:1 | Read together, single update, bounded size |
| Project → coverImageId | reference | N:1 | Optional pointer, no cascade on image delete |
| User → RefreshTokens | reference + TTL | 1:N | TTL only works on top-level fields → own collection |
| User → Notifications | reference | 1:N | Independent retention, filters by read state |
| Resource → ShareLinks | reference | 1:N | Expiring by nature; must not block the resource document |
| Job → AI model | reference | N:1 | Model catalog is read-mostly and versioned |
| Write model → outbox | embedded in the same transaction | 1:1 | Guarantees the event is published after the write commits |

---

## 3. Collections

Timestamps are managed by Mongoose (`timestamps: true` → `createdAt`, `updatedAt`). Every collection below assumes those two fields unless stated otherwise.

### 3.1 `users`

```javascript
{
  _id: ObjectId("..."),
  email: "user@example.com",              // lowercased + trimmed
  passwordHash: "$2b$10$...",             // bcrypt/argon2, never exposed via API
  name: "John Doe",
  avatarUrl: "https://res.cloudinary.com/...",
  role: "user",                           // "user" | "admin"

  // --- denormalized counters (projection-maintained) ---
  stats: {
    projectCount: 3,
    imageCount: 128,
    processedImageCount: 96,
    unreadNotifications: 2                 // powers the badge in O(1)
  },

  security: {
    failedLoginAttempts: 0,
    lockedUntil: null,
    emailVerifiedAt: null
  },

  status: "active",                       // "active" | "suspended" | "deleted"
  lastLoginAt: ISODate("..."),
  deletedAt: null
}
```

**Indexes**

```javascript
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ role: 1, status: 1 })
db.users.createIndex({ status: 1, createdAt: -1 })
```

> **Removed from this design:** `refreshTokens[]` and password-reset state. A token array grows without bound (16 MB ceiling, and every read of the user document pays for it), and **TTL indexes only apply to top-level fields**, so expired tokens could never be cleaned up automatically. Tokens now live in `refresh_tokens` / `password_resets`.

### 3.2 `refresh_tokens`

```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),                // ref: users
  tokenHash: "sha256:...",                // raw token never stored
  familyId: "fam_7f3a...",                // rotation lineage → reuse detection
  deviceInfo: "Chrome on Windows",
  createdAt: ISODate("..."),
  expiresAt: ISODate("..."),              // TTL deletes it automatically
  revokedAt: null,
  lastUsedAt: ISODate("...")
}
```

**Indexes**

```javascript
db.refresh_tokens.createIndex({ tokenHash: 1 }, { unique: true })
db.refresh_tokens.createIndex({ userId: 1, revokedAt: 1 })
db.refresh_tokens.createIndex({ familyId: 1 })          // reuse detection
db.refresh_tokens.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
```

### 3.3 `password_resets`

```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),                // ref: users
  tokenHash: "sha256:...",
  requestedIp: "203.0.113.9",
  attempts: 0,
  expiresAt: ISODate("..."),              // TTL
  usedAt: null
}
```

**Indexes**

```javascript
db.password_resets.createIndex({ tokenHash: 1 }, { unique: true })
db.password_resets.createIndex({ userId: 1 })
db.password_resets.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
```

### 3.4 `projects`

```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),                // ref: users
  name: "Marketing Campaign 2024",
  slug: "marketing-campaign-2024",        // stable, used by share links
  description: "Q1 marketing materials",
  folderPath: "pixpro/users/<userId>/projects/marketing-campaign-2024",

  coverImageId: ObjectId("..."),          // ref: images (optional)

  settings: {
    isPublic: false,
    allowDownload: true,
    defaultModelType: "enhance"
  },

  // --- denormalized, updated by the projection consumer ---
  counts: {
    imageCount: 42,
    processedCount: 30,
    totalSizeBytes: 104857600
  },

  tags: ["q1", "campaign"],
  lastActivityAt: ISODate("..."),         // gallery ordering without aggregation
  status: "active",                       // "active" | "deleted"
  deletedAt: null
}
```

**Indexes**

```javascript
db.projects.createIndex({ userId: 1, status: 1, lastActivityAt: -1 })  // main listing
db.projects.createIndex({ userId: 1, slug: 1 }, { unique: true })
db.projects.createIndex({ "settings.isPublic": 1, lastActivityAt: -1 },
                        { partialFilterExpression: { "settings.isPublic": true } })
db.projects.createIndex({ name: "text", description: "text" })           // project search
```

### 3.5 `images`

```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),                // ref: users
  projectId: ObjectId("..."),             // ref: projects (nullable → unfiled)
  batchId: ObjectId("..."),               // ref: upload_batches (nullable)

  originalName: "photo.jpg",
  mimeType: "image/jpeg",
  format: "jpg",
  sizeBytes: 2456789,
  width: 1920,
  height: 1080,
  checksum: "sha256:9f2b...",             // deduplication

  // binary bytes live in Cloudinary; MongoDB stores metadata only
  storage: {
    provider: "cloudinary",
    publicId: "pixpro/users/<userId>/originals/abc123",
    secureUrl: "https://res.cloudinary.com/...",
    folder: "pixpro/users/<userId>/originals",
    version: 1712345678,
    bytes: 2456789
  },

  tags: ["nature", "landscape"],          // user tags (multikey index)
  dominantColors: ["#2f6f4e", "#9ac3a0"],

  // --- embedded: written together with the document, bounded, read with it ---
  ai: {
    autoTags: ["mountain", "sky"],
    objects: [{ label: "mountain", confidence: 0.94, box: { x: 0.1, y: 0.2, w: 0.5, h: 0.4 } }],
    scene: "outdoor",
    modelVersion: "2.1.0",
    analyzedAt: ISODate("...")
  },

  lastJobId: ObjectId("..."),             // ref: processing_jobs (denormalized pointer)
  stats: { jobCount: 4, versionCount: 3 },

  metadata: {
    colorSpace: "sRGB",
    hasAlpha: false,
    exif: { Make: "Canon", Model: "EOS R6", Iso: 400 }   // allow-listed keys only
  },

  status: "active",                       // "active" | "deleted"
  deletedAt: null
}
```

**Indexes**

```javascript
db.images.createIndex({ userId: 1, status: 1, createdAt: -1 })            // gallery
db.images.createIndex({ projectId: 1, status: 1, createdAt: -1 })         // project view
db.images.createIndex({ userId: 1, status: 1, "storage.publicId": 1 })    // lookup by asset
db.images.createIndex({ batchId: 1 })                                      // batch progress
db.images.createIndex({ tags: 1 })                                         // multikey
db.images.createIndex({ "storage.publicId": 1 }, { unique: true })
db.images.createIndex({ checksum: 1 }, { partialFilterExpression: { status: "active" } })
db.images.createIndex({ status: 1, deletedAt: 1 })                         // purge job
db.images.createIndex({ originalName: "text", tags: "text", "ai.objects.label": "text" })
```

> **Removed from this design:** `processingJobs[]` and `processingStatus`. An image can be reprocessed indefinitely (US-017), so the array is unbounded and duplicates data already owned by `processing_jobs`. The gallery only needs `lastJobId`, which is one pointer instead of an array.

### 3.6 `processing_jobs`

```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),                // ref: users
  imageId: ObjectId("..."),               // ref: images
  projectId: ObjectId("..."),             // ref: projects — denormalized copy
                                            // so "jobs of this project" needs no lookup
  modelType: "enhance",                   // ref: ai_models.key
  modelVersion: "2.1.0",                  // ref: ai_models.version
  modelConfig: { quality: 80, format: "auto", enhancementLevel: "medium" },
  inputParams: { width: 1920, height: 1080, format: "jpg", sizeBytes: 2456789 },

  status: "queued",                       // queued | running | completed | failed | cancelled
  priority: "normal",                     // low | normal | high (FR-03.3)
  progress: 0,                            // 0..100
  stage: null,                            // "downloading" | "processing" | "uploading"

  attempt: 0,                             // retry with backoff (NFR-04.3)
  maxAttempts: 3,

  // lease-based claim: no separate queue collection needed
  lease: { workerId: "worker-1", expiresAt: ISODate("...") },

  result: {
    publicId: "pixpro/users/<userId>/processed/xyz789",
    secureUrl: "https://res.cloudinary.com/...",
    sizeBytes: 1890123,
    width: 1920, height: 1080, format: "jpg"
  },

  error: { code: "MODEL_TIMEOUT", message: "...", retryable: true },

  timings: {
    queuedAt: ISODate("..."),
    startedAt: null,
    completedAt: null,
    durationMs: null
  },

  correlationId: "corr_789",
  // set only on terminal jobs; drives the 1-year retention TTL
  expiresAt: null
}
```

**Indexes**

```javascript
// worker claim (Equality → Sort → Range, and only queued docs are indexed)
db.processing_jobs.createIndex(
  { status: 1, priority: -1, "timings.queuedAt": 1 },
  { partialFilterExpression: { status: "queued" } }
)
// lease recovery for crashed workers
db.processing_jobs.createIndex(
  { "lease.expiresAt": 1 },
  { partialFilterExpression: { status: "running" } }
)
db.processing_jobs.createIndex({ imageId: 1, createdAt: -1 })                // US-033
db.processing_jobs.createIndex({ userId: 1, status: 1, createdAt: -1 })     // dashboard
db.processing_jobs.createIndex({ projectId: 1, createdAt: -1 })
db.processing_jobs.createIndex({ modelType: 1, modelVersion: 1, createdAt: -1 })
db.processing_jobs.createIndex(
  { expiresAt: 1 },
  { expireAfterSeconds: 0,
    partialFilterExpression: { status: { $in: ["completed", "failed", "cancelled"] } } }
)
```

**Claim pattern** (atomic, no locks, no race):

```javascript
db.processing_jobs.findOneAndUpdate(
  { status: "queued", "lease.expiresAt": { $exists: false } },
  { $set: { status: "running",
            "lease.workerId": "worker-1",
            "lease.expiresAt": new Date(Date.now() + 120000),
            "timings.startedAt": new Date() },
    $inc: { attempt: 1 } },
  { sort: { priority: -1, "timings.queuedAt": 1 }, returnDocument: "after" }
)
```

### 3.7 `upload_batches` (US-007, US-008)

```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),                // ref: users
  projectId: ObjectId("..."),             // ref: projects (nullable)

  status: "uploading",                    // pending | uploading | completed | partial | failed
  totals: { files: 20, uploaded: 12, failed: 1, totalSizeBytes: 52428800 },

  // embedded: only read together with the batch, bounded by the upload cap (100 files)
  items: [
    {
      originalName: "photo_01.jpg",
      publicId: "pixpro/users/<userId>/originals/abc123",
      imageId: ObjectId("..."),           // ref: images, once created
      status: "uploaded",                  // pending | uploaded | failed
      error: null
    }
  ],

  startedAt: ISODate("..."),
  completedAt: null,
  expiresAt: ISODate("..."),              // TTL: 7 days after completion
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

**Indexes**

```javascript
db.upload_batches.createIndex({ userId: 1, createdAt: -1 })
db.upload_batches.createIndex({ status: 1 },
                              { partialFilterExpression: { status: { $in: ["pending", "uploading"] } } })
db.upload_batches.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
```

> If the batch cap is ever raised above a few hundred files, `items[]` must be split into a separate `upload_batch_items` collection — an embedded array is only safe while bounded.

### 3.8 `notifications` (US-021, US-022)

```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),                // ref: users
  type: "processing_complete",            // processing_started | processing_complete
                                           // processing_failed | system
  severity: "info",                       // info | warning | error
  title: "Processing complete",
  body: "photo.jpg was enhanced in 2.3s",
  data: {                                // denormalized so the UI needs no extra query
    imageId: ObjectId("..."),
    jobId: ObjectId("..."),
    projectId: ObjectId("..."),
    thumbnailUrl: "https://res.cloudinary.com/..."
  },
  read: false,
  readAt: null,
  createdAt: ISODate("...")
}
```

**Indexes**

```javascript
db.notifications.createIndex({ userId: 1, read: 1, createdAt: -1 })    // inbox + badge filter
db.notifications.createIndex({ userId: 1, type: 1, createdAt: -1 })     // US-021 filter
db.notifications.createIndex({ userId: 1, createdAt: -1 })              // pagination (cursor)
```

The unread badge reads `users.stats.unreadNotifications` (O(1)) instead of `countDocuments` on every page load; the counter is recomputed from scratch when the cached value drifts.

### 3.9 `share_links` (US-032)

```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."),                // ref: users (owner)
  resourceType: "image",                  // "image" | "project"
  resourceId: ObjectId("..."),            // ref: images or projects
  tokenHash: "sha256:...",                // URL carries the raw token only
  permissions: ["view", "download"],
  maxDownloads: null,
  downloadCount: 0,
  expiresAt: ISODate("..."),              // TTL deletes the link when it dies
  revokedAt: null,
  lastAccessedAt: null,
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

**Indexes**

```javascript
db.share_links.createIndex({ tokenHash: 1 }, { unique: true })            // public GET /s/:token
db.share_links.createIndex({ resourceType: 1, resourceId: 1, createdAt: -1 })
db.share_links.createIndex({ userId: 1, createdAt: -1 })
db.share_links.createIndex({ expiresAt: 1 },
                           { expireAfterSeconds: 0,
                             partialFilterExpression: { revokedAt: null } })
```

### 3.10 `ai_models` (model catalog, FR-03.1 / FR-03.2)

```javascript
{
  _id: ObjectId("..."),
  key: "enhance",                         // stable key used by processing_jobs
  version: "2.1.0",
  name: "AI Enhance",
  provider: "cloudinary",                 // "cloudinary" | "custom"
  status: "available",                    // available | deprecated
  description: "Upscaling and denoising",

  // embedded parameter schema: the UI renders the form directly from this document
  parameters: [
    { name: "quality", type: "int", default: 80, min: 40, max: 100, required: true },
    { name: "format", type: "enum", default: "auto", options: ["auto", "jpg", "webp", "avif"] },
    { name: "enhancementLevel", type: "enum", default: "medium", options: ["low", "medium", "high"] }
  ],

  capabilities: ["upscale", "denoise", "color-correct"],
  limits: { maxSizeBytes: 26214400, maxWidth: 8000, maxHeight: 8000 },
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

**Indexes**

```javascript
db.ai_models.createIndex({ key: 1, version: -1 }, { unique: true })
db.ai_models.createIndex({ status: 1, key: 1 })
```

### 3.11 `outbox_messages` (reliable event publishing)

Kafka is the event store (ADR-005), but MongoDB is the write model. The **transactional outbox** guarantees that a state change and the intent to publish its event commit atomically — Kafka itself cannot participate in a MongoDB transaction.

```javascript
{
  _id: ObjectId("..."),
  topic: "pixpro.processing.events",      // from the topic list in ADR-002
  key: "<userId>",                        // partition key → per-user ordering
  eventType: "ImageProcessed",
  aggregateType: "Image",
  aggregateId: ObjectId("..."),
  payload: { /* the domain event */ },
  metadata: { correlationId: "corr_789", causationId: null, userId: ObjectId("...") },
  status: "pending",                      // pending | published | failed
  attempts: 0,
  availableAt: ISODate("..."),            // backoff between retries
  publishedAt: null,
  expiresAt: ISODate("..."),              // TTL: 7 days after publication
  createdAt: ISODate("...")
}
```

**Indexes**

```javascript
db.outbox_messages.createIndex(
  { status: 1, availableAt: 1 },
  { partialFilterExpression: { status: "pending" } }                      // relay polling
)
db.outbox_messages.createIndex({ aggregateId: 1, createdAt: -1 })
db.outbox_messages.createIndex({ "metadata.correlationId": 1 })
db.outbox_messages.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
```

> **Removed from this design:** the `stored_events` collection. Keeping domain events in Mongo duplicated Kafka, implied two sources of truth, and would have made "current state" ambiguous. Projections are rebuildable by replaying Kafka topics; the outbox only holds unpublished messages.

---

## 4. Consistency Model

| Scenario | Mechanism |
|----------|-----------|
| Create image + increment `projects.counts.imageCount` + insert outbox | Multi-document transaction |
| Update job status + write `images.lastJobId` | Multi-document transaction (small, bounded) |
| Increment unread counter + insert notification | Transaction, or accept a bounded drift and reconcile |
| Claim a job for a worker | `findOneAndUpdate` (single-document atomic) |
| Refresh token rotation | `findOneAndUpdate` with `familyId` check |
| Everything else | Single-document atomicity |

```javascript
const session = await mongoose.startSession()
await session.withTransaction(async () => {
  await Image.create([imageDoc], { session })
  await Project.updateOne(
    { _id: projectId },
    { $inc: { "counts.imageCount": 1, "counts.totalSizeBytes": sizeBytes },
      $set: { lastActivityAt: new Date() } },
    { session }
  )
  await Outbox.insertOne([outboxDoc], { session })
})
await session.endSession()
```

Rules that keep this honest:

- **Transactions require a replica set.** A standalone `mongod` (as in a naive `docker run mongodb`) silently has no transaction support — the dev environment must run a single-node replica set (see §9).
- Transactions stay **short**: no HTTP calls to Cloudinary inside the callback.
- Read-your-writes inside a transaction uses `session` + `readConcern: "snapshot"` + `writeConcern: "majority"`.
- Reads that tolerate staleness use `readPreference: "secondaryPreferred"` (dashboards, history).

---

## 5. Real-Time Updates (US-015)

WebSocket updates are driven by **change streams** on `processing_jobs`, not by polling:

```javascript
const stream = db.processing_jobs.watch([
  { $match: { operationType: "update", "fullDocument.status": { $in: ["running", "completed", "failed", "cancelled"] } } }
])
stream.on("change", (e) => gateway.pushToUser(e.fullDocument.userId, {
  type: e.fullDocument.status, jobId: e.fullDocument._id, progress: e.fullDocument.progress
}))
```

| Requirement | Behaviour |
|-------------|-----------|
| Availability | Change streams need a replica set — guaranteed on Atlas, mandatory in dev |
| Resume after restart | Persist `resumeToken` in Redis; resume with `{ resumeAfter: token }` |
| Reconnect gap | Consumers reconcile with `GET /jobs?updatedSince=` |
| Multi-instance API | Kafka carries the event; each gateway instance forwards it (Redis adapter) |
| Fallback | If a change stream dies, the same stream is re-established from the last token; the client also polls on reconnect |

---

## 6. Query Patterns

| Endpoint | Collection | Index used | Notes |
|----------|-----------|------------|-------|
| `GET /images?projectId&page` | images | `{ projectId, status, createdAt }` | Cursor pagination `sort({ createdAt: -1, _id: -1 })` |
| `GET /projects` | projects | `{ userId, status, lastActivityAt }` | Single query, no count of images |
| `GET /jobs/:imageId` | processing_jobs | `{ imageId, createdAt }` | Reversible, no join to images |
| `GET /jobs?status` (worker) | processing_jobs | `{ status, priority, queuedAt }` (partial) | Sort served by the index |
| `GET /notifications` | notifications | `{ userId, read, createdAt }` | Cursor pagination |
| `GET /notifications/unread-count` | users | `_id` | `stats.unreadNotifications`, no aggregation |
| `GET /s/:token` | share_links → images | `{ tokenHash }` unique | Two point lookups, no `$lookup` |
| `GET /models` | ai_models | `{ status, key }` | Whole documents are small |

**Covered query** (projection served entirely from the index):

```javascript
db.images.find(
  { userId, status: "active" },
  { projection: { _id: 1, originalName: 1, sizeBytes: 1, createdAt: 1 } }
).sort({ createdAt: -1 }).limit(20)
```

**Aggregation** (reporting only, never on the request hot path):

```javascript
db.images.aggregate([
  { $match: { projectId: ObjectId("..."), status: "active" } },
  { $group: {
      _id: "$projectId",
      imageCount:   { $sum: 1 },
      totalBytes:   { $sum: "$sizeBytes" },
      lastActivity: { $max: "$createdAt" }
  } }
])
```

**Soft delete** is uniform: every listing filters `status: "active"`, and every partial index carries `status` so deleted documents stop costing index space and scan time.

---

## 7. Validation

Two layers, because Mongoose alone is bypassed by migrations, scripts, and Atlas Data Lake imports.

### Mongoose (application layer)

```typescript
export const ImageSchema = new Schema(
  {
    userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true, index: false },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', default: null },
    originalName: { type: String, required: true, trim: true, maxlength: 260 },
    mimeType: { type: String, required: true,
                enum: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] },
    sizeBytes: { type: Number, required: true, min: 1, max: 10485760 },
    width:  { type: Number, required: true, min: 1, max: 8000 },
    height: { type: Number, required: true, min: 1, max: 8000 },
    tags: { type: [String], default: [], validate: [(v: string[]) => v.length <= 50, 'too many tags'] },
    storage: {
      provider: { type: String, enum: ['cloudinary'], default: 'cloudinary' },
      publicId:  { type: String, required: true },
      secureUrl: { type: String, required: true }
    },
    status: { type: String, enum: ['active', 'deleted'], default: 'active' }
  },
  { timestamps: true, versionKey: false }
)
```

### `$jsonSchema` (database layer)

```javascript
db.runCommand({
  collMod: "images",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "originalName", "mimeType", "sizeBytes", "storage", "status"],
      properties: {
        userId:       { bsonType: "objectId" },
        projectId:    { bsonType: ["objectId", "null"] },
        sizeBytes:    { bsonType: "long", minimum: 1, maximum: 10485760 },
        tags:         { bsonType: "array", maxItems: 50, items: { bsonType: "string" } },
        storage: {
          bsonType: "object",
          required: ["provider", "publicId", "secureUrl"],
          properties: { publicId: { bsonType: "string" } }
        },
        status:  { enum: ["active", "deleted"] },
        metadata: { bsonType: "object" }
      }
    }
  },
  validationLevel: "moderate",
  validationAction: "error"
})
```

Additional guarantees:

- **Size guard** in the repository layer: `bsonsize(doc) < 8 MB` before insert, so a runaway array fails fast in the app instead of at the 16 MB server limit.
- **`$jsonSchema` never blocks an index-only read**, and `validationLevel: "moderate"` skips validation on index-only updates for performance.
- Indexes and validators are applied by an idempotent script (`npm run db:setup`), not by hand.

---

## 8. Anti-Patterns Explicitly Avoided

| Anti-pattern | Why it was rejected | What we do instead |
|--------------|--------------------|-------------------|
| `images.processingJobs[]` | Unbounded array, duplicates the jobs collection, 16 MB ceiling | `processing_jobs` collection + `images.lastJobId` |
| `users.refreshTokens[]` | Unbounded, read amplification, no TTL possible | `refresh_tokens` collection with TTL index |
| `$lookup` in request handlers | Latency and index cost on the hot path | Denormalized `projectId` / `userId` copies |
| One collection per tenant (`users_<tenantId>`) | Breaks tooling, sharding and the 1000-collection limit | Single collection with `userId` as shard key |
| Massive `metadata` object with arbitrary keys | Index sprawl, query planner confusion | Allow-listed EXIF keys + `$jsonSchema` |
| Counting on every list request | `countDocuments` is O(n) on large collections | Cursor pagination + cached counters |
| Cross-collection referential "cascade" | No FK engine, non-atomic | Explicit command handlers + repair job |
| Skipping `createdAt` in `sort` | Sorting on a non-indexed field forces an in-memory sort | Every listing index ends with the sort key |
| `deletedAt` only, no `status` | Partial indexes cannot filter on `null`-vs-set cheaply | `status` flag + `deletedAt` timestamp |

---

## 9. Environments

### Development (Docker, single-node replica set)

Transactions and change streams do **not** work on a standalone `mongod`. The dev database must be a single-node replica set:

```yaml
services:
  mongodb:
    image: mongo:7
    command: ["--replSet", "rs0", "--bind_ip_all"]
    ports: ["27017:27017"]
    healthcheck:
      test: mongosh --quiet --eval "db.adminCommand('ping')"
      interval: 10s
      retries: 5
```

```bash
# one-time bootstrap
docker compose exec mongodb mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'mongodb:27017'}]})"
```

```env
# .env
MONGODB_URI=mongodb://localhost:27017/pixpro?replicaSet=rs0&directConnection=true
```

> This is a gap in [Local-Development-Setup](Local-Development-Setup.md) and [Setup-API](Setup-API.md), which document a plain `mongodb://localhost:27017/pixpro` connection; those guides must be updated to the replica-set form above.

### Production (MongoDB Atlas)

| Concern | Setting |
|---------|---------|
| Topology | Dedicated cluster, 3-node replica set (M10+); transactions and change streams guaranteed |
| Connection string | `mongodb+srv://...`, retry writes enabled, `w=majority` |
| Backup | Continuous cloud backup with point-in-time restore; 30-day retention |
| Network | Private endpoint + IP allowlist; TLS 1.3 |
| Encryption | At-rest encryption (AES-256), customer-managed key optional |
| Monitoring | Atlas Performance Advisor alerts on slow queries and missing indexes |
| Search | Atlas Search as an optional replacement for `$text` once the tier supports it |
| Free/Flex tier | Reduced operational features (e.g. restricted change-stream filtering) — development/demo only, never production |

---

## 10. Retention and Lifecycle

| Collection | Retention | Mechanism |
|------------|-----------|-----------|
| `users` | Permanent | Soft delete (`status: "deleted"`, `deletedAt`) |
| `projects` | Permanent | Soft delete |
| `images` | Permanent | Soft delete; Cloudinary asset removed by a cleanup worker |
| `processing_jobs` | 1 year after terminal state | TTL index on `expiresAt` |
| `notifications` | 1 year | TTL on `expiresAt`, set on insert (`createdAt + 1y`) |
| `upload_batches` | 7 days after completion | TTL index on `expiresAt` |
| `share_links` | Until `expiresAt` or revoked | TTL index on `expiresAt` |
| `refresh_tokens` / `password_resets` | Until expiry | TTL index on `expiresAt` |
| `outbox_messages` | 7 days after publication | TTL index on `expiresAt` |
| Domain events | Kafka retention policy | Archive to object storage if long-term audit is required |

**Backup strategy**

| Type | Frequency | Retention |
|------|-----------|-----------|
| Continuous (oplog) | Continuous | 7 days |
| Snapshot | Daily | 30 days |
| Export to object storage | Weekly | 90 days (cross-region copy) |

Because projections can be rebuilt from Kafka, restoring MongoDB is a last resort; the normal recovery is replaying topics into empty collections.

---

## 11. Scaling Roadmap

| Stage | Trigger | Action |
|-------|---------|--------|
| 1 — Vertical | Up to ~50 GB | Single dedicated replica set, `MONGODB_MAX_POOL_SIZE=100`, indexes from §3 |
| 2 — Read scaling | Heavy gallery reads | Secondaries + `readPreference: secondaryPreferred` for history and reports |
| 3 — Sharding `images` | > 100 GB or write-heavy | Shard on **hashed `userId`** — uniform writes, all per-user queries are targeted |
| 4 — Sharding `processing_jobs` | Queue volume | Shard on **hashed `userId`**, keeping `{ imageId }` queries in a colocated majority (image + its jobs) |
| 5 — Time-series `notifications` | Very high write volume | Convert to a time-series collection bucketed by `createdAt` |
| — Never shard | `users`, `ai_models` | Small, hot, and always queried by `_id` |

Guardrails: shard keys are immutable, so they are chosen now (`userId`); `collectionScan` or `COLLSCAN` in slow-query logs means a missing index; `EXPLAIN("executionStats")` is mandatory before any new endpoint.
