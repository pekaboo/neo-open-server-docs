---
title: Introduction
description: Understand what Neo Open Server provides, which problems it optimizes for, and how the main API objects relate.
---
# Introduction

Neo Open Server is a self-hostable API platform for small products and automations. It gives you a console, schema-backed data APIs, request Functions, scoped machine credentials, object storage integration, usage metering, and audit evidence in one Cloudflare Worker deployment.

It is designed for the moment when a prototype needs real operational boundaries: typed public data, least-privilege callers, request evidence, quotas, and a controlled path from draft to published Function.

## What Neo Open Server does

### 1. Turn a schema into a REST API

A **Quick API** owns a field schema and its records. After you define fields and access rules, Neo generates management screens, a public URL namespace, request examples, and an OpenAPI document.

This is suitable for task lists, agent memory, contacts, lightweight catalogs, internal lookup tables, and other structured datasets that do not need a full backend framework.

### 2. Add request logic with Functions

A **Function** is versioned JavaScript executed in a constrained sandbox. It can validate input, shape a response, and access explicitly bound Quick APIs. The runtime records duration, database calls, writes, result size, interrupts, phase, and errors.

Functions are useful for input validation, aggregation, masking selected fields, orchestration over bound data, and stable URL contracts that decouple callers from storage details.

### 3. Give each caller a narrow credential

An **API App** represents one machine integration. Its credential uses this format:

```text
Authorization: Bearer <app_id>:<secret>
```

The secret is shown once when it is created or rotated. Access is defined by grants to a specific Quick API, Function, or storage config. There is deliberately no safe “grant everything” shortcut.

### 4. Meter and observe use

Successful public API calls consume workspace request quota. Function invocations also consume host-call and write-call budgets. Raw events, counters, daily rollups, alerts, and recent request evidence help you answer what changed, which app made the call, and whether quota is at risk.

## What it is not

Neo Open Server is not a general-purpose cloud development environment.

- Functions do not receive arbitrary D1 SQL access, environment secrets, npm dependencies, cron scheduling, or unrestricted network access.
- Quick APIs optimize typed JSON records, not blobs, relational joins, or high-volume streaming.
- Storage APIs record and proxy objects, but they do not replace provider-side backup, compliance, or lifecycle policies.
- OAuth Apps integrate third-party users with Neo profile identity; they are not a replacement for API Apps.

## Recommended first path

The fastest path is:

1. Open the dashboard and create the demo workspace.
2. Copy the one-time API App credential.
3. Send the prepared request.
4. Inspect the invocation log and usage evidence.
5. Create your own Quick API with the minimum public fields.
6. Add a Function only when request behavior needs validation or transformation.
7. Issue a new API App for each real integration.

See [First API](/getting-started/first-api) for the complete walkthrough.

## Product vocabulary

| Term | Meaning |
|---|---|
| Workspace | The account that owns API resources and subscription entitlements. |
| Quick API | A schema and record collection exposed through a REST endpoint. |
| Function | A versioned request handler with explicit bindings and sandbox budgets. |
| API App | A machine caller with rotatable secrets and resource-specific grants. |
| Grant | Permission attached to one resource, such as read or execute. |
| Usage event | Evidence for one billable or observable API operation. |
| Vanity | The workspace namespace used in public API URLs. |

For deployment topology and process boundaries, continue with [Architecture](/concepts/architecture).
