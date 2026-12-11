# CI/CD Pipeline (Web)

Pipeline of the Angular web application (`web/.gitlab-ci.yml`), delivered by US-025.
The API has its own pipeline. See also [CI/CD Pipeline Explained](CI-CD-Pipeline-Explained.md).

It runs on merge requests, on `develop`, on `main` and on tags. On merge requests the image is
built but not pushed.

## Stages

| Stage | Job | Purpose | Blocks merge |
|-------|-----|---------|--------------|
| `install` | `install` | `npm ci` and cache population | Yes |
| `lint` | `lint` | `ng lint`, `typecheck` and `prettier --check` | Yes |
| `test` | `test:unit` | Jest with coverage (global 80%, core/shared 90%), publishes the Cobertura report | Yes |
| `test` | `test:e2e` | Playwright smoke tests | Yes |
| `build` | `build:app` | `npm run build:prod`, publishes `dist/` | Yes |
| `container` | `container:build` | Builds the nginx image; pushes it outside merge requests | Yes |

`lint` and `test:unit` run in parallel after `install`. `build:app` waits for both and
`container:build` waits for `build:app`. No job uses `allow_failure`. The deploy and pages
stages predate US-025 (see US-036).

## Cache

- Key: hash of `package-lock.json`, not the branch. All branches with the same lockfile share it.
- Content: `.npm/` and `node_modules/`. Only `install` writes it; other jobs only read.
- Invalidated when `package-lock.json` changes. To force it: CI/CD > Pipelines > Clear runner caches.

## Project variables

Settings > CI/CD > Variables. No values in the repository.

| Variable | Purpose | Protected | Masked |
|----------|---------|-----------|--------|
| `CI_REGISTRY`, `CI_REGISTRY_IMAGE`, `CI_JOB_TOKEN` | Registry login and image name. Predefined by GitLab | n/a | n/a |
| Cluster credentials used by `deploy:*` (mechanism to be confirmed, US-036) | Deploy to staging and production | Yes | Yes |

The quality stages need no custom secret.

## Blocking merges (administrator steps)

Configured in GitLab, not in code.

1. Settings > Merge requests > Merge checks: enable **Pipelines must succeed**. Leave "Skipped
   pipelines are considered successful" disabled.
2. Settings > Repository > Protected branches, for `develop` and `main`: Allowed to push and merge
   set to **No one**, force push off, Allowed to merge set to Developers + Maintainers.
3. Test it with an MR that breaks lint: the Merge button must stay disabled until the pipeline is green.

## Duration and coverage

- Estimated duration with a warm cache: about 8 min (install 1, lint and tests in parallel 2-4,
  build 1, container 2-3), under the 10 min budget. Not measured yet: check after the first pipeline.
- Duration: CI/CD > Pipelines (Duration column), or CI/CD > Analytics.
- Coverage: percentage and changed-line marks on the merge request; full HTML report in the
  `test:unit` job artifacts (`coverage/lcov-report/index.html`).
