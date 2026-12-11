# Git Branching Strategy

PixPro uses a **Git Flow** inspired branching strategy adapted for continuous delivery.

## Branch Overview

```
main (production)
  ↑
  │   release/v1.2.0 ──► main
  │       ↑
develop ┼───────┼───────► (integration)
  ↑       │
  │   feature/user-auth
  │   feature/image-upload
  │   bugfix/login-redirect
  │   hotfix/security-patch
```

## Branch Types

| Branch | Purpose | Lifetime | Protection |
|--------|---------|----------|------------|
| `main` | Production releases | Permanent | Protected |
| `develop` | Integration branch | Permanent | Protected |
| `feature/*` | New features | Days/weeks | None |
| `bugfix/*` | Bug fixes | Days | None |
| `hotfix/*` | Production emergencies | Hours/days | None |
| `release/*` | Release preparation | Days | Protected |

## Branch Naming Convention

```
feature/<issue-id>-<short-description>
bugfix/<issue-id>-<short-description>
hotfix/<issue-id>-<short-description>
release/v<major>.<minor>.<patch>
```

Examples:

```
feature/PIX-123-user-registration
feature/PIX-124-image-upload
bugfix/PIX-125-login-redirect
hotfix/PIX-126-security-patch
release/v1.2.0
```

## Workflow

### Starting a New Feature

```bash
# 1. Ensure develop is up to date
git checkout develop
git pull origin develop

# 2. Create feature branch
git checkout -b feature/PIX-123-user-registration

# 3. Make changes and commit
git add .
git commit -m "feat(auth): add user registration endpoint"

# 4. Push to remote
git push -u origin feature/PIX-123-user-registration
```

### Completing a Feature

```bash
# 1. Ensure branch is up to date with develop
git checkout develop
git pull origin develop
git checkout feature/PIX-123-user-registration
git merge develop

# 2. Run tests
npx nx run-many --target=test --all

# 3. Push final changes
git push origin feature/PIX-123-user-registration

# 4. Create Pull Request via GitLab
```

### Hotfix Workflow

```bash
# 1. Create hotfix from main
git checkout main
git pull origin main
git checkout -b hotfix/PIX-126-security-patch

# 2. Fix and commit
git add .
git commit -m "fix(security): patch JWT validation vulnerability"

# 3. Push and create PR to main
git push -u origin hotfix/PIX-126-security-patch

# 4. After merge to main, also merge to develop
git checkout develop
git merge main
git push origin develop
```

## Commit Convention

We follow **Conventional Commits**:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Commit Types

| Type | Description | Example |
|------|-------------|---------|
| `feat` | New feature | `feat(auth): add JWT refresh token` |
| `fix` | Bug fix | `fix(images): resolve upload timeout` |
| `docs` | Documentation | `docs(api): update auth endpoints` |
| `style` | Formatting | `style: apply prettier` |
| `refactor` | Code restructuring | `refactor(processing): extract worker base class` |
| `perf` | Performance | `perf(queries): add MongoDB indexes` |
| `test` | Tests | `test(auth): add login unit tests` |
| `chore` | Maintenance | `chore: update dependencies` |
| `ci` | CI/CD | `ci: add staging deployment job` |
| `build` | Build system | `build: configure Docker multi-stage` |

### Scope Values

| Scope | Module |
|-------|--------|
| `auth` | Authentication module |
| `users` | User management |
| `images` | Image module |
| `projects` | Project management |
| `processing` | Processing pipeline |
| `notifications` | WebSocket notifications |
| `storage` | Cloudinary storage |
| `events` | Kafka events |
| `api` | API gateway |
| `web` | Angular frontend |
| `worker` | Processing workers |

## Merge Rules

| Source Branch | Target Branch | Merge Type | Approvals Required |
|---------------|---------------|------------|-------------------|
| `feature/*` | `develop` | Squash | 2 |
| `bugfix/*` | `develop` | Squash | 1 |
| `hotfix/*` | `main` | Merge commit | 2 |
| `release/*` | `main` | Merge commit | 2 |
| `main` | `develop` | Merge commit | 1 |

## Protection Rules

### `main` Branch

- [ ] Require pull request reviews (2 approvals)
- [ ] Require status checks to pass (CI/CD)
- [ ] Require branches to be up to date
- [ ] Include administrators
- [ ] Restrict pushes that create files > 100MB

### `develop` Branch

- [ ] Require pull request reviews (1 approval)
- [ ] Require status checks to pass
- [ ] Require branches to be up to date

## Tagging Releases

```bash
# Create annotated tag
git tag -a v1.2.0 -m "Release v1.2.0 - Image processing pipeline"

# Push tag
git push origin v1.2.0
```

## Cleanup

```bash
# Delete local merged branches
git branch --merged develop | grep -v develop | xargs git branch -d

# Delete remote merged branches
git remote prune origin
```