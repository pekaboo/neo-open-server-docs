# Neo Open Server Docs

This repository contains the public documentation site for Neo Open Server. It is intentionally separated from the application repository so documentation can be reviewed, versioned, and deployed without redeploying the Worker.

## Stack

- [VitePress](https://vitepress.dev/) 1.x
- Local search
- Clean URLs
- Static deployment to Cloudflare Pages

## Development

```bash
npm install
npm run dev
```

Open the URL printed by VitePress.

## Quality checks

```bash
npm run check   # required pages, frontmatter, H1, placeholders, internal links
npm run build   # VitePress production build and dead-link verification
```

## Deployment

Recommended Cloudflare Pages configuration:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `docs/.vitepress/dist` |
| Root directory | repository root |

Point the project at a documentation domain such as `docs.neo-open-server.wangyitu.tech`.

## Content policy

This repository is for public product documentation:

- user-facing tasks and concepts;
- integration guides;
- API behavior and stable error references;
- deployment and operations guidance.

Implementation plans, internal code reviews, and engineering retrospectives remain in the application repository. Do not copy credentials, real request IDs, customer data, or secret values into this repository.
