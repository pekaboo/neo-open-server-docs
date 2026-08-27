---
title: Neo Open Server Documentation
description: Learn how to model data, publish Functions, secure API Apps, and operate Neo Open Server on Cloudflare Workers.
---
# Neo Open Server Documentation

Neo Open Server is an edge-native platform for building, securing, and operating small production APIs. Define a Quick API, publish a request Function, issue a narrowly scoped API App credential, call the endpoint, and inspect usage evidence without assembling every platform service yourself.

## Start here

If you are new, follow the shortest safe path:

1. Read [Introduction](/getting-started/introduction) to understand the product boundaries.
2. Run the application locally with [Local Development](/getting-started/local-development).
3. Create and call your first endpoint with [First API](/getting-started/first-api).

The console also includes a **Create demo workspace** action. It creates a sample Quick API, a read-only Function binding, and an execute-only API App so you can make a real request before modeling your own schema.

## What you can build

<div class="home-grid">
  <div class="home-card">
    <strong>Quick APIs</strong>
    <p>Model fields, manage records, import and export data, and expose a versioned REST endpoint with OpenAPI output.</p>
  </div>
  <div class="home-card">
    <strong>Request Functions</strong>
    <p>Publish sandboxed JavaScript Functions with explicit database bindings, version activation, diagnostics, and call budgets.</p>
  </div>
  <div class="home-card">
    <strong>Scoped API Apps</strong>
    <p>Give each integration its own rotatable credential and per-resource read, write, storage, or execute permission.</p>
  </div>
  <div class="home-card">
    <strong>Bring-your-own storage</strong>
    <p>Connect S3-compatible storage, Cloudinary, or a GitHub repository and expose controlled upload and read APIs.</p>
  </div>
  <div class="home-card">
    <strong>Usage evidence</strong>
    <p>Track requests, errors, Function budgets, storage, quotas, alerts, and recent calls with request IDs.</p>
  </div>
  <div class="home-card">
    <strong>Edge deployment</strong>
    <p>Run the console, public APIs, and background maintenance as one Cloudflare Worker backed by D1.</p>
  </div>
</div>

## Core mental model

A Neo Open Server deployment contains workspaces. Each workspace owns API products and subscription entitlements:

```text
Workspace
├── Quick API        schema + records + public REST endpoint
├── Function         versioned request handler + database bindings
├── Storage config   provider credentials + file metadata + share links
├── API App          caller identity + secrets + resource grants
└── Usage            counters, raw events, daily rollups, adjustments
```

The distinctions that matter most are:

- An [API App](/integrate/api-apps) is the credential used by an external machine client.
- A Quick API stores structured records.
- A Function transforms or validates a request and may read or write a bound Quick API.
- Usage belongs to the workspace, not to one API App, so callers cannot multiply their plan quota by creating multiple apps.

## Where to go next

- [Architecture](/concepts/architecture) — how the Worker, SPA, D1, and storage providers fit together.
- [Authentication](/concepts/authentication) — choose between console sessions, API Apps, OAuth tokens, and API Tokens.
- [Create a Quick API](/build/quick-apis/create) — define fields and public access deliberately.
- [Deployment](/operations/deployment) — understand quality gates, D1 migrations, and rollback boundaries.
