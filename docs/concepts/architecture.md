---
title: Architecture
description: Understand Neo Open Server’s Cloudflare Worker, Preact console, D1 storage, public API namespaces, and background processing.
---
# Architecture

Neo Open Server runs the browser console, management API, public product APIs, sandboxed Function runtime, and scheduled maintenance in one Cloudflare Worker. Cloudflare D1 is the system of record for accounts, schemas, credentials, grants, usage, and audit evidence.

```text
Browser
  │
  ├── Preact SPA ────────────── management console
  │
Cloudflare Worker
  ├── Router and middleware
  │     ├── console JWT authentication
  │     ├── API App authentication
  │     ├── API Token authentication
  │     ├── grant checks
  │     └── rate and quota controls
  │
  ├── Quick API service ─────── schema + records
  ├── Function runtime ──────── sandboxed request execution
  ├── Storage service ───────── S3-compatible / Cloudinary / GitHub
  ├── Usage service ─────────── counters, events, rollups, alerts
  └── Static assets ─────────── built SPA
  │
D1 SQLite
```

## Runtime boundaries

### Worker

The Worker owns request authentication, authorization, quota, routing, response formatting, security headers, and scheduled work. Putting these controls in the Worker prevents a public caller from bypassing console rules by talking directly to storage or D1.

### Preact console

The SPA is a management surface, not an authorization source. It can hide actions for convenience, but every operation is re-authorized by the Worker. The same API can therefore be used by automation later without granting implicit console trust.

### D1

D1 stores durable platform state, including:

- users, accounts, memberships, invitations, and plans;
- Quick API definitions, field schemas, and records;
- Function versions, bindings, grants, invocations, rollout, and telemetry;
- API App identities, secret hashes, and resource grants;
- storage configs, file metadata, events, and share metadata;
- usage counters, raw events, rollups, adjustments, and alerts;
- audit logs and OAuth server state.

Provider object bytes are not copied into D1. D1 stores metadata and evidence while the configured provider stores the object.

## Public URL namespace

Public API resources are namespaced by workspace vanity:

```text
/api/v1/u/<vanity>/databases/<sourceSlug>/items
/api/v1/u/<vanity>/functions/<functionSlug>
/api/v1/u/<vanity>/storage/<storageSlug>/files
```

The vanity locates a workspace; it does not authenticate the caller. API App credentials and resource grants are still required unless anonymous access was explicitly enabled for a storage config.

## Request layers

A public request passes through several layers:

1. Transport and request-size validation.
2. API App authentication and burst control.
3. Workspace plan and monthly quota resolution.
4. Resource lookup and grant authorization.
5. Resource-specific execution:
   - Quick API query or record mutation;
   - Function sandbox execution with explicit bindings;
   - Storage provider operation and metadata recording.
6. Usage accounting.
7. JSON response, platform request ID, and quota headers where applicable.

This order makes unauthorized, malformed, and resource-not-found failures cheaper than successful execution and prevents them from consuming billable quota unintentionally.

## Function sandbox

Functions execute in a QuickJS-based sandbox. The sandbox receives a request context and an explicit host API for bound Quick APIs. It does not receive Worker environment secrets, raw D1 handles, arbitrary network access, or caller credentials.

Every invocation is constrained by wall timeout, interrupt count, database host calls, writes, result sizes, response size, and account-level budgets. Diagnostics identify the last phase and measured resources, which is more useful than a generic timeout message.

## Background work

The Worker supports hourly scheduled operations such as aggregation, retention, expiry, rollout telemetry, and alert evaluation. Scheduled work is separate from deployment rollback: restoring an old Worker does not undo D1 migrations or already-written usage evidence.

## Separation from documentation

The application and this documentation site are separate repositories. The application can roll back independently without rebuilding docs, and documentation can add pages without redeploying the Worker. Product behavior changes should still be connected in review through cross-repository pull-request links.

Continue with [Accounts and Workspaces](/concepts/accounts-and-workspaces).
