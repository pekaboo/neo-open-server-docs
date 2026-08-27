---
title: Call a Quick API
description: Send authenticated requests to a Quick API, inspect response and quota behavior, and debug common client failures.
---
# Call a Quick API

A Quick API exposes schema-backed records under a workspace vanity. This page shows the request shape with curl; the console can generate a current example for your exact resource and credential grants.

## Endpoint

List or create records:

```text
GET  /api/v1/u/<vanity>/databases/<source-slug>/items
POST /api/v1/u/<vanity>/databases/<source-slug>/items
```

Operate on one record:

```text
GET    /api/v1/u/<vanity>/databases/<source-slug>/items/<item-id>
PATCH  /api/v1/u/<vanity>/databases/<source-slug>/items/<item-id>
PUT    /api/v1/u/<vanity>/databases/<source-slug>/items/<item-id>
DELETE /api/v1/u/<vanity>/databases/<source-slug>/items/<item-id>
```

Replace:

- `<vanity>` with the workspace namespace;
- `<source-slug>` with the Quick API slug;
- `<item-id>` with the record ID;
- the host with your deployment origin.

## Authentication

Use an API App credential:

```http
Authorization: Bearer <app_id>:<secret>
```

For reads, the App needs `read` or `read_write` on this Quick API. For writes, it needs `write` or `read_write`.

## List records

```bash
curl 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/databases/tasks/items?page=1&pageSize=20' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

Check the generated API tab for the currently supported filtering, sorting, and field-selection parameters. Avoid copying an unsupported query parameter from an older integration.

## Create a record

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/databases/tasks/items' \
  --header 'Authorization: Bearer <app_id>:<secret>' \
  --header 'Content-Type: application/json' \
  --data '{
    "title": "Review API contract",
    "status": "todo",
    "due_at": "2026-09-01T12:00:00Z"
  }'
```

A `201` response usually contains the created record. A `422` response means the schema rejected the body; inspect the error details instead of retrying the same payload.

## Update a record

```bash
curl --request PATCH 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/databases/tasks/items/<item-id>' \
  --header 'Authorization: Bearer <app_id>:<secret>' \
  --header 'Content-Type: application/json' \
  --data '{"status":"done"}'
```

Use the generated OpenAPI document to determine whether PATCH and PUT differ for the current schema implementation.

## Delete a record

```bash
curl --request DELETE 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/databases/tasks/items/<item-id>' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

Treat delete as a caller-visible destructive operation. Prefer a Function with validation when many clients are allowed to delete data.

## Response envelope

Successful list responses include data and pagination metadata. Record responses follow the current schema and public field access configuration. Error responses use a stable envelope:

```json
{
  "error": "Human-readable failure",
  "code": "request_failed",
  "message": "Human-readable failure"
}
```

Some validation failures also include a `details` field.

## Quota headers

Successful and platform quota responses can expose quota metadata. Preserve response headers when reporting throttling. If a response includes `Retry-After`, honor it rather than immediately retrying.

Monthly request quota belongs to the workspace. Function calls may also consume host-call and write-call budgets.

## Client checklist

Before deploying a client:

- [ ] Base URL is configurable by environment.
- [ ] Credential is loaded from a secret manager.
- [ ] Request body is UTF-8 JSON.
- [ ] Timeouts are shorter than the user-facing budget.
- [ ] `429` and `Retry-After` are handled.
- [ ] `401` triggers a controlled stop, not an unbounded retry loop.
- [ ] Record IDs and error details are logged safely.
- [ ] Authorization headers are never logged.

## Debugging

| Result | Likely area |
|---|---|
| `401` | Credential missing, malformed, rotated, revoked, or wrong credential family |
| `403` | Caller authenticated, but lacks the needed resource grant |
| `404` | Wrong vanity, slug, record ID, or resource belongs to another workspace |
| `405` | Method is not allowed for this endpoint |
| `422` | Body does not satisfy the schema |
| `429` | Workspace quota, App burst limit, or platform throttle |
| `5xx` | Platform or provider failure; preserve request ID |

For error structure and escalation guidance, see [Errors](/api/errors).
