# Neo Open Server Docs

This repository contains the public documentation site for [Neo Open Server](https://neo-open-server.wangyitu.tech). It is intentionally separate from the application repository so documentation can be reviewed, versioned, and restored without redeploying the Cloudflare Worker or touching D1.

Production documentation is expected at:

```text
https://docs.neo-open-server.wangyitu.tech
```

## Stack

- [VitePress](https://vitepress.dev/) 1.x
- Local search
- Clean URLs and generated sitemap
- Custom light/dark theme
- Static deployment to Cloudflare Pages
- Generated `robots.txt`, `llms.txt`, and `llms-full.txt`

## Requirements

- Node.js 22, as recorded in `.nvmrc`
- npm 10 or newer

## Development

```bash
npm install
npm run dev
```

Open the local URL printed by VitePress. Changes hot-reload automatically.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local documentation site |
| `npm run check` | Validate required pages, frontmatter, H1 headings, placeholders, and internal links |
| `npm run generate:llms` | Generate AI distribution files into `docs/public` |
| `npm run build` | Run checks, generate AI files, and create a production build |
| `npm run preview` | Preview the generated production build |

The build output is `docs/.vitepress/dist`.

## Repository structure

```text
docs/
├── .vitepress/         VitePress configuration and theme
├── about/              Public changelog
├── api/                Stable public API reference
├── build/              Quick API and Function authoring guides
├── concepts/           Product mental models
├── getting-started/    Task-oriented onboarding
├── integrate/          Caller and client integration guides
├── operations/         Deployment, configuration, migration, rollback, security
├── public/             Static assets, robots.txt, and generated AI files
├── storage/            Storage model and provider guides
└── usage/              Quota and alert operations
scripts/
├── check-docs.mjs       Documentation quality gate
├── generate-llms.mjs    AI distribution generator
└── postbuild.mjs         Exclude the 404 route from sitemap.xml
```

## Writing standards

Every Markdown page must have:

```yaml
---
title: Page Title
description: A clear 20–185 character summary.
---
```

Follow the existing product-documentation style:

- start with a concise definition and purpose;
- explain the mental model before console steps;
- use H2/H3 for scanability;
- prefer tables for comparisons;
- use checklists for release and operational safety;
- distinguish user, API, and operator behavior;
- state current limitations explicitly;
- include `See also` links where navigation needs help;
- avoid marketing fluff and implementation detail that belongs in the application repository.

Examples may use placeholders such as `<app_id>:<secret>`. Never publish real credentials, tokens, customer data, private URLs, or production request bodies.

## Quality gate

Run:

```bash
npm run check
npm run build
```

GitHub Actions runs `npm ci`, a critical dependency audit, and `npm run build` on `main`, pull requests, and manual dispatch. CI is a quality gate only; deployment is owned by Cloudflare Git Integration and does not require a deployment secret in GitHub.

## Cloudflare Pages setup

Recommended production configuration:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `docs/.vitepress/dist` |
| Root directory | repository root |
| Node version | `.nvmrc` / Node 22 |

No Cloudflare deployment token should be stored in GitHub Actions for this repository. If Pages previews are enabled, use the same build command and output directory.

After deployment, verify:

- the home page loads;
- light and dark themes work;
- local search returns results;
- sidebar navigation resolves;
- `robots.txt`, `sitemap.xml`, `llms.txt`, and `llms-full.txt` return successfully;
- `404.html` returns the custom missing-page guidance;
- link previews use `/og.png`.

## Content policy

This repository is for public product documentation:

- user-facing tasks and concepts;
- integration guides;
- API behavior and stable error references;
- deployment and operations guidance.

It is not the place for internal implementation plans, code-review notes, engineering retrospectives, unreleased roadmaps, credentials, customer data, or incident investigations. Those remain in the appropriate private application-repository process.

## Release coordination with the application

When application behavior changes:

1. Link the application pull request from the documentation pull request.
2. Mark whether the change is user-visible, API-visible, operator-visible, or internal.
3. Update the affected task, concept, reference, and changelog pages together.
4. Confirm examples use the current endpoint, field, and error shape.
5. Run checks and builds in both repositories.
6. Merge documentation before or with the application release.

Public documentation should not expose a route before the application release that makes it available.
