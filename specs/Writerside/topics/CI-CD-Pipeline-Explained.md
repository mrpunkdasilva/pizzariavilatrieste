# CI/CD Pipeline Explained

PixPro uses **GitLab CI** for continuous integration and continuous deployment. Each repository has its own pipeline.

## Repository Pipelines

| Repository | Pipeline File | Stages |
|------------|---------------|--------|
| `api/` | `.gitlab-ci.yml` | lint → test → build → deploy-staging → deploy-production |
| `web/` | `.gitlab-ci.yml` | lint → test → build → deploy-staging → deploy-production |
| `specs/` | `.gitlab-ci.yml` | build → pages |

## API Pipeline

### Pipeline Overview

```plantuml
@startuml
skinparam backgroundColor #FFFFFF
skinparam activityBackgroundColor #E8F5E9
skinparam activityBorderColor #4CAF50

start
:Lint;
note right: ESLint + Prettier\n~1 min
:Typecheck;
note right: TypeScript\n~1 min
:Test;
note right: Jest + Coverage\n~3 min
:Build;
note right: Docker Image\n~2 min
if (Branch?) then (develop)
  :Deploy Staging;
  note right: Auto-deploy\n~1 min
elseif (main/tag) then
  :Deploy Production;
  note right: Manual approval\n~2 min
else (other)
  :Stop;
endif
stop
@enduml
```

### Stage 1: Lint

**Trigger**: Every push to any branch

| Job | Description | Duration |
|-----|-------------|----------|
| `lint` | ESLint + Prettier check | ~1 min |
| `typecheck` | TypeScript type checking | ~1 min |

### Stage 2: Test

**Trigger**: Every push to `develop` and `main`

| Job | Description | Duration |
|-----|-------------|----------|
| `test:unit` | Jest unit tests with coverage | ~3 min |
| `test:integration` | Integration tests with test DB | ~5 min |

**Coverage Requirements**:
- Services: 100%
- Controllers: 100%
- Guards/Interceptors: 100%

### Stage 3: Build

**Trigger**: Every push to `develop` and `main`

| Job | Description | Output |
|-----|-------------|--------|
| `build` | Docker image for NestJS API | `registry/pixpro/api:sha` |

### Stage 4: Deploy Staging

**Trigger**: Auto-deploy on merge to `develop`

| Job | Description |
|-----|-------------|
| `deploy:staging` | Deploy to Kubernetes staging namespace |

**Environment**: `https://staging-api.pixpro.app`

### Stage 5: Deploy Production

**Trigger**: Manual trigger on tag push

| Job | Description |
|-----|-------------|
| `deploy:production` | Blue-green deployment to production |

**Environment**: `https://api.pixpro.app`

## Web Pipeline

### Pipeline Overview

```plantuml
@startuml
skinparam backgroundColor #FFFFFF
skinparam activityBackgroundColor #E3F2FD
skinparam activityBorderColor #2196F3

start
:Lint;
note right: ESLint + Prettier\n~1 min
:Typecheck;
note right: TypeScript\n~1 min
:Test Unit;
note right: Jest + Angular Testing\n~3 min
:Test E2E;
note right: Playwright\n~5 min
:Build;
note right: Docker Image\n~2 min
if (Branch?) then (develop)
  :Deploy Staging;
  note right: Auto-deploy\n~1 min
elseif (main/tag) then
  :Deploy Production;
  note right: Manual approval\n~2 min
else (other)
  :Stop;
endif
stop
@enduml
```

### Stage 1: Lint

**Trigger**: Every push to any branch

| Job | Description | Duration |
|-----|-------------|----------|
| `lint` | ESLint + Prettier check | ~1 min |
| `typecheck` | TypeScript type checking | ~1 min |

### Stage 2: Test

**Trigger**: Every push to `develop` and `main`

| Job | Description | Duration |
|-----|-------------|----------|
| `test:unit` | Jest + Angular Testing Utilities | ~3 min |
| `test:e2e` | Playwright end-to-end tests | ~5 min |

### Stage 3: Build

**Trigger**: Every push to `develop` and `main`

| Job | Description | Output |
|-----|-------------|--------|
| `build` | Docker image for Angular app | `registry/pixpro/web:sha` |

### Stage 4: Deploy Staging

**Trigger**: Auto-deploy on merge to `develop`

**Environment**: `https://staging.pixpro.app`

### Stage 5: Deploy Production

**Trigger**: Manual trigger on tag push

**Environment**: `https://pixpro.app`

## Docs Pipeline

### Pipeline Overview

```plantuml
@startuml
skinparam backgroundColor #FFFFFF
skinparam activityBackgroundColor #FFF3E0
skinparam activityBorderColor #FF9800

start
:Build;
note right: Writerside\n~1 min
:Pages;
note right: GitLab Pages\nAuto-deploy
stop
@enduml
```

### Stage 1: Build

**Trigger**: Every push to `main`

| Job | Description |
|-----|-------------|
| `build` | Build Writerside documentation |

### Stage 2: Deploy

**Trigger**: Auto-deploy on merge to `main`

| Job | Description |
|-----|-------------|
| `pages` | Deploy to GitLab Pages |

**Environment**: `https://<group>.gitlab.io/pixpro/`

## Pipeline Configuration

### API `.gitlab-ci.yml`

```yaml
# api/.gitlab-ci.yml
stages:
  - lint
  - test
  - build
  - deploy-staging
  - deploy-production

lint:
  stage: lint
  image: node:20-alpine
  script:
    - npm ci
    - npm run lint
    - npm run typecheck

test:unit:
  stage: test
  image: node:20-alpine
  services:
    - name: mongo:7
      alias: mongodb
    - name: redis:7
      alias: redis
  script:
    - npm ci
    - npm run test -- --coverage
  coverage: '/All files[^|]*\|[^|]*\d+\.\d+%/'
  artifacts:
    reports:
      junit:
        - test-results.xml
    paths:
      - coverage/

build:
  stage: build
  image: docker:24
  services:
    - docker:24-dind
  script:
    - docker build -t $CI_REGISTRY_IMAGE/api:$CI_COMMIT_SHA .
    - docker push $CI_REGISTRY_IMAGE/api:$CI_COMMIT_SHA
  only:
    - develop
    - main
    - tags

deploy:staging:
  stage: deploy-staging
  image: bitnami/kubectl:latest
  environment:
    name: staging
    url: https://staging-api.pixpro.app
  script:
    - kubectl set image deployment/api api=$CI_REGISTRY_IMAGE/api:$CI_COMMIT_SHA -n pixpro-staging
    - kubectl rollout status deployment/api -n pixpro-staging --timeout=300s
  only:
    - develop

deploy:production:
  stage: deploy-production
  image: bitnami/kubectl:latest
  environment:
    name: production
    url: https://api.pixpro.app
  script:
    - kubectl set image deployment/api api=$CI_REGISTRY_IMAGE/api:$CI_COMMIT_SHA -n pixpro-prod
    - kubectl rollout status deployment/api -n pixpro-prod --timeout=300s
  only:
    - tags
  when: manual
```

### Web `.gitlab-ci.yml`

```yaml
# web/.gitlab-ci.yml
stages:
  - lint
  - test
  - build
  - deploy-staging
  - deploy-production

lint:
  stage: lint
  image: node:20-alpine
  script:
    - npm ci
    - npm run lint
    - npm run typecheck

test:unit:
  stage: test
  image: node:20-alpine
  script:
    - npm ci
    - npm run test -- --coverage
  coverage: '/All files[^|]*\|[^|]*\d+\.\d+%/'
  artifacts:
    reports:
      junit:
        - test-results.xml
    paths:
      - coverage/

test:e2e:
  stage: test
  image: mcr.microsoft.com/playwright:v1.40-jammy
  script:
    - npm ci
    - npx playwright test
  artifacts:
    when: always
    paths:
      - playwright-report/

build:
  stage: build
  image: docker:24
  services:
    - docker:24-dind
  script:
    - docker build -t $CI_REGISTRY_IMAGE/web:$CI_COMMIT_SHA .
    - docker push $CI_REGISTRY_IMAGE/web:$CI_COMMIT_SHA
  only:
    - develop
    - main
    - tags

deploy:staging:
  stage: deploy-staging
  image: bitnami/kubectl:latest
  environment:
    name: staging
    url: https://staging.pixpro.app
  script:
    - kubectl set image deployment/web web=$CI_REGISTRY_IMAGE/web:$CI_COMMIT_SHA -n pixpro-staging
    - kubectl rollout status deployment/web -n pixpro-staging --timeout=300s
  only:
    - develop

deploy:production:
  stage: deploy-production
  image: bitnami/kubectl:latest
  environment:
    name: production
    url: https://pixpro.app
  script:
    - kubectl set image deployment/web web=$CI_REGISTRY_IMAGE/web:$CI_COMMIT_SHA -n pixpro-prod
    - kubectl rollout status deployment/web -n pixpro-prod --timeout=300s
  only:
    - tags
  when: manual
```

### Docs `.gitlab-ci.yml`

```yaml
# specs/.gitlab-ci.yml
stages:
  - build
  - pages

build:
  stage: build
  image: node:20-alpine
  script:
    - npm ci
    - npm run build

pages:
  stage: pages
  image: node:20-alpine
  script:
    - mkdir -p public
    - cp -r dist/* public/
  artifacts:
    paths:
      - public
  only:
    - main
```

## Environment Variables

### API Repository

| Variable | Scope | Description |
|----------|-------|-------------|
| `KUBECONFIG` | Staging | Kubernetes config for staging cluster |
| `KUBECONFIG_PROD` | Production | Kubernetes config for production cluster |
| `CLOUDINARY_CLOUD_NAME` | All | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | All | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | All | Cloudinary API secret (masked) |
| `MONGODB_URI` | All | MongoDB connection string |
| `REDIS_URL` | All | Redis connection string |
| `KAFKA_BROKERS` | All | Kafka broker addresses |

### Web Repository

| Variable | Scope | Description |
|----------|-------|-------------|
| `KUBECONFIG` | Staging | Kubernetes config for staging cluster |
| `KUBECONFIG_PROD` | Production | Kubernetes config for production cluster |
| `API_URL` | All | API base URL |

## Deployment Strategy

### Staging (Auto-deploy)

```plantuml
@startuml
skinparam backgroundColor #FFFFFF

[*] --> MergeToDevelop : Push/MR
MergeToDevelop --> CIPipeline : Trigger
CIPipeline --> Build : Lint + Test
Build --> DeployStaging : Docker Image
DeployStaging --> SmokeTests : Auto
SmokeTests --> ManualQA : Pass
ManualQA --> [*] : Approved

note right of DeployStaging
  Environment: staging
  URL: https://staging.pixpro.app
  Auto-deploy on merge to develop
end note
@enduml
```

### Production (Manual Approval)

```plantuml
@startuml
skinparam backgroundColor #FFFFFF

[*] --> TagRelease : Create tag
TagRelease --> CIPipeline : Trigger
CIPipeline --> Build : Lint + Test
Build --> ManualApproval : Docker Image
ManualApproval --> BlueGreenDeploy : Approved
BlueGreenDeploy --> HealthCheck : Deploy
HealthCheck --> TrafficSwitch : Pass
TrafficSwitch --> [*] : Live

note right of ManualApproval
  Required: 2 approvers
  Environment: production
  URL: https://pixpro.app
end note

note right of BlueGreenDeploy
  Strategy: Blue-Green
  Rollback: Automatic on failure
end note
@enduml
```

### Documentation (Auto-deploy)

```plantuml
@startuml
skinparam backgroundColor #FFFFFF

[*] --> MergeToMain : Push/MR
MergeToMain --> CIPipeline : Trigger
CIPipeline --> BuildDocs : Writerside
BuildDocs --> DeployPages : Build
DeployPages --> [*] : Live

note right of DeployPages
  GitLab Pages
  URL: https://<group>.gitlab.io/pixpro/
  Auto-deploy on merge to main
end note
@enduml
```

## Rollback Procedure

### Automatic Rollback

```plantuml
@startuml
skinparam backgroundColor #FFFFFF

start
:Deploy to Production;
:Health Check;
if (Health Check passed?) then (yes)
  :Traffic Switch;
  :Live;
  stop
else (no)
  :Automatic Rollback;
  :kubectl rollout undo;
  :Notify Team;
  stop
endif
@enduml
```

If health checks fail after deployment:

```bash
# Kubernetes automatic rollback
kubectl rollout undo deployment/api -n pixpro-prod
```

### Manual Rollback

```plantuml
@startuml
skinparam backgroundColor #FFFFFF

start
:Get Current Version;
note right: kubectl get deployments
:Identify Previous Stable;
note right: Check deployment history
:Rollback to Previous;
note right: kubectl set image
:Verify Rollback;
note right: kubectl rollout status
stop
@enduml
```

```bash
# 1. Identify previous stable version
kubectl get deployments api -n pixpro-prod -o jsonpath='{.spec.template.spec.containers[0].image}'

# 2. Rollback to previous version
kubectl set image deployment/api api=registry/pixpro/api:<previous-sha> -n pixpro-prod

# 3. Verify rollback
kubectl rollout status deployment/api -n pixpro-prod
```

## Monitoring Pipeline Health

```plantuml
@startuml
skinparam backgroundColor #FFFFFF

rectangle "Pipeline Metrics" {
  card "Success Rate" as SR #LightGreen
  card "Duration" as D #LightBlue
  card "Build Time" as BT #LightYellow
  card "Test Time" as TT #LightCoral
  card "Deploy Freq" as DF #Lavender
}

SR --> Alert : < 90%
D --> Alert : > 15 min
BT --> Alert : > 5 min
TT --> Alert : > 8 min
DF --> Alert : < 3x/week

@enduml
```

| Metric | Target | Alert |
|--------|--------|-------|
| Pipeline success rate | > 95% | < 90% |
| Average pipeline duration | < 10 min | > 15 min |
| Build time | < 3 min | > 5 min |
| Test time | < 5 min | > 8 min |
| Deployment frequency | Daily | < 3x/week |

## Troubleshooting

### Pipeline Fails at Lint Stage

```plantuml
@startuml
skinparam backgroundColor #FFFFFF

start
:Pipeline Fails at Lint;
:Run Locally;
note right: npm run lint
if (Issue found?) then (yes)
  :Auto-fix;
  note right: npm run lint -- --fix
  :Commit and Push;
  stop
else (no)
  :Manual Fix;
  :Commit and Push;
  stop
endif
@enduml
```

```bash
# Run locally to reproduce
npm run lint

# Auto-fix
npm run lint -- --fix
```

### Pipeline Fails at Test Stage

```plantuml
@startuml
skinparam backgroundColor #FFFFFF

start
:Pipeline Fails at Test;
:Run Tests Locally;
note right: npm run test
if (Tests pass?) then (yes)
  :Check Service Dependencies;
  note right: docker-compose ps
  :Fix and Push;
  stop
else (no)
  :Fix Tests;
  :Commit and Push;
  stop
endif
@enduml
```

```bash
# Run tests locally
npm run test

# Check service dependencies
docker-compose ps
```

### Deployment Fails

```plantuml
@startuml
skinparam backgroundColor #FFFFFF

start
:Deployment Fails;
:Check Pod Status;
note right: kubectl get pods
if (Pod running?) then (yes)
  :Check Logs;
  note right: kubectl logs deployment/api
  :Identify Issue;
  :Fix and Redeploy;
  stop
else (no)
  :Check Events;
  note right: kubectl describe pod
  :Fix Configuration;
  :Redeploy;
  stop
endif
@enduml
```

```bash
# Check Kubernetes logs
kubectl logs deployment/api -n pixpro-staging --tail=100

# Check pod status
kubectl get pods -n pixpro-staging
kubectl describe pod <pod-name> -n pixpro-staging
```
