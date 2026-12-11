# Development Process

PixPro follows an agile development process with Scrum framework, adapted for a 6-person team over 10 weeks.

## Workflow Overview

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Backlog   │───►│  Sprint     │───►│  Daily      │───►│  Sprint     │
│  Grooming   │    │  Planning   │    │  Standup    │    │  Review     │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                                                                │
                                                                ▼
                                                         ┌─────────────┐
                                                         │  Sprint     │
                                                         │  Retro      │
                                                         └─────────────┘
```

## Sprint Cycle

| Ceremony | Frequency | Duration | Participants |
|----------|-----------|----------|--------------|
| **Sprint Planning** | Bi-weekly | 2 hours | Full team |
| **Daily Standup** | Daily | 15 minutes | Full team |
| **Sprint Review** | Bi-weekly | 1 hour | Full team + Stakeholders |
| **Sprint Retrospective** | Bi-weekly | 1 hour | Full team |
| **Backlog Grooming** | Weekly | 1 hour | PO + Tech Lead + Devs |

## Definition of Ready

A task is ready for sprint planning when:

- [ ] Acceptance criteria are defined
- [ ] Dependencies are identified
- [ ] Estimated by the team (story points)
- [ ] UI/UX designs are attached (if applicable)
- [ ] API contracts are defined (if applicable)
- [ ] Technical approach is documented

## Definition of Done

A task is considered done when:

- [ ] Code is written and follows [Code Style Guide](Code-Style-Guide.md)
- [ ] Unit tests written with > 80% coverage
- [ ] Integration tests pass
- [ ] Code reviewed and approved (see [PR Guidelines](PR-Code-Review-Guidelines.md))
- [ ] No linting or type errors
- [ ] Documentation updated (API docs, README, ADRs)
- [ ] Feature flagged (if applicable)
- [ ] Deployed to staging and verified
- [ ] No critical or high bugs

## Task Lifecycle

```
┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
│  To Do  │──►│ In      │──►│ In      │──►│  Done   │──►│ Deployed│
│         │   │ Progress│   │ Review  │   │         │   │         │
└─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘
     ▲              │             │             │
     │              ▼             ▼             │
     │         ┌─────────┐   ┌─────────┐        │
     └─────────│ Blocked │   │ Changes │────────┘
               │         │   │Requested│
               └─────────┘   └─────────┘
```

## Estimation

We use **story points** with Fibonacci sequence: 1, 2, 3, 5, 8, 13, 21

| Points | Complexity | Example |
|--------|------------|---------|
| 1 | Trivial | Typo fix, config change |
| 2 | Simple | Add a field, small bug fix |
| 3 | Medium | New endpoint, simple feature |
| 5 | Complex | New module, API integration |
| 8 | Very Complex | Authentication system, WebSocket |
| 13+ | Epic | Should be split into smaller tasks |

## Feature Flags

For features that need gradual rollout:

```typescript
// Feature flag configuration
export const featureFlags = {
  enableNewProcessingUI: false,
  enableBulkUpload: true,
  enableCustomModels: false,
  enableAdminPanel: false,
};
```

## Release Process

### Workflow

1. **Merge to `develop`** → Auto-deploy to staging
2. **Staging verification** → QA + Product validation
3. **Create release branch** → `release/v1.x.x`
4. **Version bump** → Update `package.json` and changelog
5. **Merge to `main`** → Tag release
6. **Deploy to production** → Manual approval required

### GitLab Automation

| Etapa | Como automatizar |
|-------|-----------------|
| Merge to `develop` → staging | Job com `rules: if $CI_COMMIT_BRANCH == "develop"` + `environment: staging` |
| Release branch | Job que cria `release/v1.x.x` via API ou script |
| Version bump | Script que atualiza `package.json` + `CHANGELOG.md` e faz commit |
| Merge to `main` → tag | Job com `rules: if $CI_COMMIT_BRANCH == "main"` que cria tag via API |
| Deploy produção | Job com `when: manual` + `environment: production` |

### GitLab Features

| Feature | Uso |
|---------|-----|
| **Environments** | Tracking de deploys com rollback |
| **Manual jobs** | Aprovação humana antes de produção |
| **Release tags** | GitLab Releases com changelog automático |
| **Protected branches** | Regras para `main` e `develop` |
| **Merge request pipelines** | Validação antes do merge |

### Exemplo `.gitlab-ci.yml`

```yaml
stages:
  - build
  - deploy-staging
  - release
  - deploy-production

deploy:staging:
  stage: deploy-staging
  environment:
    name: staging
    url: https://staging.pixpro.app
  rules:
    - if: $CI_COMMIT_BRANCH == "develop"
  script:
    - echo "Deploy to staging"

release:version-bump:
  stage: release
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
  script:
    - npm version patch --no-git-tag-version
    - git add package.json CHANGELOG.md
    - git commit -m "chore(release): bump version"
    - git push origin main

deploy:production:
  stage: deploy-production
  environment:
    name: production
    url: https://pixpro.app
  rules:
    - if: $CI_COMMIT_TAG
  when: manual
  script:
    - echo "Deploy to production"
```

## Git Hooks (Husky)

### Setup

```bash
npm install --save-dev husky lint-staged @commitlint/cli @commitlint/config-conventional
npx husky init
```

### Pre-commit Hook

```bash
# .husky/pre-commit
npx lint-staged
```

```javascript
// lint-staged.config.js
module.exports = {
  '*.{ts,tsx}': ['eslint --fix', 'prettier --write'],
  '*.{json,md}': ['prettier --write'],
  '*.{css,scss}': ['prettier --write'],
};
```

### Pre-push Hook

```bash
# .husky/pre-push
npm run lint
npm run test
```

### Commit Message Hook

```bash
# .husky/commit-msg
npx --no-install commitlint --edit "$1"
```

### Conventional Commits

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

| Type | Description |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation |
| `style` | Formatting |
| `refactor` | Code restructuring |
| `perf` | Performance |
| `test` | Tests |
| `chore` | Maintenance |
| `ci` | CI/CD |
| `build` | Build system |

### Commit Examples

```bash
feat(auth): add JWT refresh token
fix(images): resolve upload timeout
docs(api): update auth endpoints
refactor(processing): extract worker base class
test(auth): add login unit tests
```

## Communication Channels

| Channel | Purpose | Response Time |
|---------|---------|---------------|
| **Teams #dev-general** | General dev discussion | < 4 hours |
| **Teams #dev-backend** | Backend specific questions | < 4 hours |
| **Teams #dev-frontend** | Frontend specific questions | < 4 hours |
| **Teams #devops** | Infrastructure and deployment | < 2 hours |
| **WhatsApp** | Urgent matters, quick questions | < 1 hour |
| **GitLab Issues** | Bug reports and feature requests | < 24 hours |
| **GitLab MRs** | Code review | < 24 hours |

## Time Tracking

- Log time daily in GitLab Issues
- Include context: issue ID, description, time spent
- Flag blockers immediately in daily standup

## Continuous Improvement

- Bi-weekly retrospectives with action items
- Track action items in dedicated board
- Review and update process monthly
- Document lessons learned in wiki