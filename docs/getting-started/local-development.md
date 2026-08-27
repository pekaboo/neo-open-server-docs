---
title: Local Development
description: Set up the Neo Open Server application repository, configure local secrets, migrate D1, and run the required checks.
---
# Local Development

This documentation repository is separate from the product. To run the application locally, clone the application repository and use its Node and Wrangler configuration.

## Prerequisites

- Node.js 22, matching the application repository’s `.nvmrc`.
- npm 10 or newer.
- A Cloudflare account with Workers and D1 enabled.
- Wrangler credentials for the account you are using.
- A terminal that can reach Cloudflare and your selected storage provider.

If you use `nvm`:

```bash
nvm use
```

## 1. Install dependencies

From the application repository root:

```bash
npm install
```

The application is a single Cloudflare Worker with a Preact single-page app. Dependencies are intentionally managed at the repository root rather than separately for the Worker and web console.

## 2. Create local secrets

Copy the example environment file:

```bash
cp .dev.vars.example .dev.vars
```

At minimum, replace both values:

```dotenv
JWT_SECRET=use-a-long-unique-local-value
OAUTH_JWT_SECRET=use-a-separate-long-local-value
```

Optional local settings include:

| Variable | Purpose |
|---|---|
| `APP_URL` | Canonical origin used in email links, such as `http://127.0.0.1:8787`. |
| `RESEND_API_KEY` | Production transactional email delivery. |
| `EMAIL_FROM` | Visible sender for verification and password-reset email. |

Never commit `.dev.vars`. Do not reuse production secrets locally.

## 3. Prepare D1

For a first-time environment, create a database:

```bash
npx wrangler d1 create neo-open-db
```

Put the returned `database_id` into `wrangler.toml`, then apply migrations:

```bash
npm run db:migrate
```

Migrations are append-only in the application repository. Do not edit an applied migration to solve a local schema mismatch; create a new migration or reset an isolated development database deliberately.

## 4. Start the Worker and console

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:8787
```

The first registered user becomes the platform administrator. For a predictable local environment, register a dedicated test account instead of relying on remembered production credentials.

## 5. Run quality checks

Before sending a change:

```bash
npm run typecheck
npm run build
npm run test:e2e
```

The end-to-end suite creates an isolated local D1 database, applies all migrations, starts a Worker, and exercises the main product path. Use it as the source of truth for whether console and API behavior still work together.

## 6. Work on documentation separately

In this documentation repository:

```bash
npm install
npm run dev
npm run check
npm run build
```

Keep product changes and documentation changes in review together when behavior changes, even though the repositories are separate. Link both pull requests and mention whether the change is user-visible, API-visible, operator-visible, or internal-only.

## Troubleshooting

| Symptom | First check |
|---|---|
| Worker starts but API returns 401 | `.dev.vars` exists and the JWT secret is stable between restarts. |
| Migration command fails | Binding name, database ID, Wrangler login, and migration syntax. |
| Email link points to the wrong host | `APP_URL` in the local environment. |
| Frontend loads but data request fails | Browser console, Worker terminal log, and whether D1 migration completed. |

For the deployment pipeline, see [Deployment](/operations/deployment).
