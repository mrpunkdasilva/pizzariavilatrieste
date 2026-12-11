# Health Probes

The PixPro API exposes liveness and readiness endpoints so the platform can detect a failing dependency and recover on its own. They need no authentication and never expose connection strings, hosts, passwords or stack traces. Failure details go to the structured log (see [Logging Best Practices](Logging-Best-Practices.md)) with the request `correlationId`.

## Endpoints

| Endpoint | Purpose | Checks dependencies | 200 | 503 |
|----------|---------|---------------------|-----|-----|
| `GET /health/live` | Liveness: the process is up and answering | No | Always while the process responds | Never |
| `GET /health/ready` | Readiness: the API can serve traffic | MongoDB, Redis, Kafka | All up | Any down |
| `GET /health` | Alias of `/health/ready` (required by US-008) | MongoDB, Redis, Kafka | All up | Any down |

Decision: the story asks for `GET /health`, which is mapped to readiness. Liveness lives on its own path because it must not depend on MongoDB, Redis or Kafka. If it did, a Redis outage would make the platform restart healthy API pods, which does not fix Redis and removes capacity.

The routes are outside the `/api` global prefix.

### Response

```json
{
  "status": "error",
  "timestamp": "2026-10-09T20:52:00.522Z",
  "checks": { "api": "up", "mongodb": "up", "redis": "down", "kafka": "up" }
}
```

`status` is `ok` when every check is `up`, otherwise `error` with HTTP 503. The liveness response is `{ "status": "ok", "timestamp": "...", "checks": { "api": "up" } }`.

### How each dependency is checked

| Dependency | Check |
|------------|-------|
| MongoDB | Connection is open and `admin().ping()` answers |
| Redis | TCP connection, `PING` answered with `+PONG` |
| Kafka | TCP connection to at least one broker of `KAFKA_BROKERS` |

Every dependency is checked in parallel and has its own timeout, `HEALTH_CHECK_TIMEOUT_MS` (default `1000`). A slow dependency is reported `down` after its own timeout and does not delay the others.

> The Kafka check is a broker reachability check. The events module (US-013) does not exist yet, so there is no connection state to consume. When it does, only the Kafka checker needs to change.
{style="warning"}

### Thread pool size (`UV_THREADPOOL_SIZE`)

The `api` service sets `UV_THREADPOOL_SIZE=64` in `docker-compose.yml` (Node default: 4).

Why: when a Compose container is stopped, its name leaves Docker's embedded DNS and resolving it takes about 7.7 s. Node resolves host names with `getaddrinfo`, which runs on the libuv thread pool, so every readiness request parks one thread on the stopped dependency for that long. With 4 threads and one request per second, the pool saturates after a few requests, the lookup of a healthy dependency waits in the queue and exceeds its 1 s timeout, and it is reported `down` by mistake. Measured with Redis stopped, 20 calls to `/health/ready`: 19 reported Kafka `down` with the default pool, 20 of 20 correct with 64 threads.

Why 64: one stuck lookup lasts about 8 s, so a client polling once per second keeps about 8 threads busy per stopped dependency. 64 leaves headroom for several pollers and for other pool users (`fs`, `crypto`, `bcrypt`).

Trade-off: the pool is global to the process, not specific to the health module, and each thread costs a little memory (a thread stack, mostly not committed). The value must be in the process environment before Node starts, so it is set in Compose and not in `main.ts`, where the pool may already be initialized. Set the same variable in the Kubernetes Deployment (`env`). The 10 s probe period alone does not trigger the problem; it appears with frequent polling.

## Measured response time

Measured against the API running locally on Windows, 20 requests per scenario, with `curl`:

| Scenario | HTTP | min | avg | max |
|----------|------|-----|-----|-----|
| `/health/live` | 200 | 206 ms | 215 ms | 230 ms |
| `/health/ready`, all up | 200 | 214 ms | 228 ms | 251 ms |
| `/health/ready`, Redis and Kafka refusing connections | 503 | 211 ms | 226 ms | 244 ms |
| `/health/ready`, Redis accepts but never answers | 503 | 1210 ms | 1224 ms | 1244 ms |

About 200 ms of every figure is `curl` and `localhost` overhead on Windows. The server-side duration logged for these requests is a few milliseconds. The worst case is bounded by `HEALTH_CHECK_TIMEOUT_MS` (1 s) plus overhead, because the checks run in parallel. Re-measure on the target cluster before the first release.

## Container healthcheck (Docker Compose)

The `api` service in `api/docker-compose.yml` uses readiness:

```yaml
healthcheck:
  test: ['CMD', 'wget', '-q', '-O', '/dev/null', 'http://127.0.0.1:3000/health/ready']
  interval: 10s
  timeout: 3s
  retries: 3
  start_period: 20s
```

`wget` is part of busybox in `node:20-alpine`, so no extra package is installed, and it exits non-zero on HTTP 503. `127.0.0.1` is used because `localhost` can resolve to `::1` while the API listens on IPv4. The healthcheck lives only in Compose and is not duplicated with a `HEALTHCHECK` in the `Dockerfile`: Kubernetes ignores the Docker `HEALTHCHECK`, and the thresholds differ per environment.

## Kubernetes probes

```yaml
startupProbe:
  httpGet: { path: /health/live, port: 3000 }
  periodSeconds: 5
  timeoutSeconds: 2
  failureThreshold: 12        # up to 60 s to boot
livenessProbe:
  httpGet: { path: /health/live, port: 3000 }
  periodSeconds: 10
  timeoutSeconds: 2
  failureThreshold: 3         # restart after ~30 s without answering
readinessProbe:
  httpGet: { path: /health/ready, port: 3000 }
  initialDelaySeconds: 5
  periodSeconds: 10
  timeoutSeconds: 3
  failureThreshold: 2         # out of the Service after ~20 s
  successThreshold: 1
```

| Setting | Value | Why |
|---------|-------|-----|
| `timeoutSeconds` (readiness) | 3 | Worst measured case is about 1.2 s (one hung dependency, 1 s timeout). 3 s leaves a 2x margin and stays above the 1 s per-dependency timeout. |
| `timeoutSeconds` (liveness, startup) | 2 | The endpoint does no I/O and answers in milliseconds. |
| `periodSeconds` | 10 (5 on startup) | Detects an outage in seconds without hammering MongoDB, Redis and Kafka. |
| `failureThreshold` (readiness) | 2 | Avoids flapping on one slow check, still removes the pod from traffic in about 20 s. |
| `failureThreshold` (liveness) | 3 | Restarts only a process that is really stuck. |
| `startupProbe` | 12 x 5 s | Gives NestJS time to boot, so liveness does not kill the pod early. |

Readiness failing does not restart the pod. It only removes it from the Service until the dependency is back.

## Verifying the 503 path

1. `docker compose up -d --build`, wait until `docker compose ps` shows `pixpro-api` as `healthy`.
2. `docker compose stop redis`.
3. After about 30 to 40 s (3 retries of 10 s), `docker compose ps` shows `pixpro-api` as `unhealthy`, and `curl -i http://localhost:3000/health/ready` returns 503 with `"redis":"down"`.
4. `docker compose start redis`. The container returns to `healthy` on the next check.

## Related

- [US-008: Health check module](US-008-health-module.md)
- [US-003: Local infrastructure](US-003-local-infrastructure.md)
