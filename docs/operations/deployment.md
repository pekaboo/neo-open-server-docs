---
title: Deployment
description: Understand application quality gates, Cloudflare Git deployment, D1 migration boundaries, production verification, and docs-site deployment.
---
# Deployment

The application and documentation site are deployed independently. This prevents a documentation edit from rolling the Worker and allows documentation to be restored without touching D1 or API traffic.

## Application repository

The production application is a Cloudflare Worker with D1 and static assets. Cloudflare Git Integration owns the production deployment. GitHub Actions is a quality gate, not a deployment pipeline, and does not hold a production deployment token.

## Quality gate

Application checks include:

```bash
npm ci
npm run typecheck
npm run build
npm run test:unit
npm run test:e2e
```

A failed quality gate should stop promotion or human review. It does not run remote D1 migrations or deploy production.

## Production verification

The application repository defines a production verification command:

```bash
./scripts/cloudflare-verify.sh
```

Verification installs dependencies and exercises type checking, production frontend build, unit tests, and end-to-end tests. It intentionally contains no deployment token.

## Production release

Cloudflare’s production release command runs:

```bash
./scripts/cloudflare-release.sh
```

The release script:

1. applies remote D1 migrations;
2. deploys the Worker with release metadata;
3. calls the production health endpoint;
4. fails on a non-2xx response.

The health endpoint reports only safe metadata such as status, current time, release commit, and release channel.

## D1 migration rules

- Worker rollback does not roll back D1 migrations.
- Migrations are append-only after release.
- Review each migration for data ownership, row counts, lock time, and default behavior.
- Never automatically roll back a destructive migration.
- Preserve the Function kill switch and rollout controls as faster product-level mitigations.

Before a release with schema changes, record:

- migration IDs;
- expected duration;
- rollback or forward-repair decision;
- data backup evidence;
- verification query;
- owner who approved the data change.

## Post-release verification

After deployment:

```bash
curl --fail --silent --show-error https://neo-open-server.wangyitu.tech/api/health
```

Then verify:

- the console loads and sign-in works;
- a Quick API list request succeeds;
- a Function call succeeds;
- storage read or doctor behavior is healthy;
- usage does not show a rising error band;
- the reported release commit is expected.

## Rollback boundary

A Worker rollback is appropriate when the previous Worker version is known-good and compatible with the applied schema. It is not a database rollback. Review the application repository’s rollback runbook, affected request IDs, deployment versions, and migrations applied after the candidate version.

Prefer a forward fix or feature kill switch when:

- a destructive migration already ran;
- the failure is quota exhaustion;
- an upstream storage provider is unavailable;
- the previous Worker expects an older schema.

## Documentation site

This repository builds with VitePress:

```bash
npm run check
npm run build
```

GitHub Pages deploys the `main` branch with GitHub Actions:

| Setting | Value |
|---|---|
| Pages source | GitHub Actions |
| Workflow | `.github/workflows/pages.yml` |
| Build command | `npm run build` |
| Artifact path | `docs/.vitepress/dist` |
| Public base path | `/neo-open-server-docs/` |

After deployment, verify:

- the home page loads;
- local search returns a result;
- sidebar links resolve;
- a page title and description render in link previews;
- the sitemap uses the GitHub Pages project URL.

## Release coordination

When application behavior changes:

1. Open or link the application pull request.
2. Open the documentation pull request that describes the new behavior.
3. Mark whether the change is user-visible, API-visible, operator-visible, or internal.
4. Confirm examples use the current endpoint and error shape.
5. Build both repositories before merge.
6. Merge documentation before or with the application release.

This process keeps repositories independent without allowing public behavior and public explanation to drift apart.
