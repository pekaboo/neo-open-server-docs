---
title: Quick API Reference
description: Call public Quick API schema, list, filter, create, read, update, and delete endpoints with API App credentials.
---
# Quick API Reference

A Quick API exposes a schema and record operations through a workspace-scoped URL. The path contains the workspace vanity and the Quick API slug:

```text
/api/v1/u/<workspace-vanity>/databases/<quick-api-slug>
```

Send API App credentials for granted resources. Anonymous access can optionally expose read operations, and anonymous write can optionally permit mutations; anonymous requests remain rate-limited and metered.

## Authorization

| Operation | API App grant | Anonymous setting |
|---|---|---|
| Read schema or records | `read` or `read_write` | `anonymous_access` |
| Create, update, or delete | `write` or `read_write` | `anonymous_write` |

Anonymous write does not imply anonymous read. Configure the two switches independently.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/v1/u/{vanity}/databases/{sourceSlug}` | Read the public schema |
| `GET` | `/api/v1/u/{vanity}/databases/{sourceSlug}/items` | List records |
| `POST` | `/api/v1/u/{vanity}/databases/{sourceSlug}/items` | Create a record |
| `GET` | `/api/v1/u/{vanity}/databases/{sourceSlug}/items/{itemId}` | Read one record |
| `PUT` | `/api/v1/u/{vanity}/databases/{sourceSlug}/items/{itemId}` | Replace/update a record |
| `PATCH` | `/api/v1/u/{vanity}/databases/{sourceSlug}/items/{itemId}` | Apply a record update |
| `DELETE` | `/api/v1/u/{vanity}/databases/{sourceSlug}/items/{itemId}` | Delete a record |

## Authentication header

```http
Authorization: Bearer <app_id>:<secret>
```

For credential setup and grant review, see [API Authentication](/api/authentication).

## Read the schema

```bash
curl 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/databases/products' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

The response includes the resource ID, title, and field definitions:

```json
{
  "success": true,
  "data": {
    "id": "quick-api-id",
    "title": "Products",
    "schema": [
      {
        "id": "sku",
        "name": "SKU",
        "type": "text",
        "options": null
      }
    ]
  }
}
```

Field `type` can be `text`, `long_text`, `number`, `boolean`, `date`, `datetime`, `select`, `email`, `phone`, `url`, `file`, `image`, `json`, `uuid`, or `color`.

## List and filter records

```bash
curl 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/databases/products/items?page=1&pageSize=20&sortField=created_at&sortOrder=desc&filter.status=active&search=neo' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

| Query | Meaning |
|---|---|
| `page` | One-based page number |
| `pageSize` | Page size, capped at `100` |
| `search` | Case-insensitive text search |
| `filter.<fieldKey>` | Exact equality on a defined field |
| `sortField` | `created_at`, `updated_at`, or a field key |
| `sortOrder` | `asc` or `desc`; default is descending |

A successful list response contains `items`, `total`, `page`, and `pageSize`.

## Create a record

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/databases/products/items' \
  --header 'Authorization: Bearer <app_id>:<secret>' \
  --header 'Content-Type: application/json' \
  --data '{ "properties": { "sku": "neo-001", "status": "active" } }'
```

Only include fields defined by the schema. Required values, types, select choices, and formats are validated before a record is stored. A successful create returns `201` with `data.item`.

## Read, update, and delete one record

```bash
curl 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/databases/products/items/item-id' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

For `PUT` or `PATCH`, send the same `{ "properties": { ... } }` shape. For `DELETE`, send no request body. The delete response confirms the deleted ID.

## Response metadata

Public Quick API responses include an `X-Request-ID` header and may include quota headers:

```text
X-Request-ID: request-id
X-Quota-Limit: monthly-quota
X-Quota-Remaining: remaining-requests
X-Quota-Reset: period-end
```

Preserve these headers and the status code when debugging. Do not log the credential.

## Client checklist

- [ ] Base URL and credential are environment-specific.
- [ ] The app has only the required grant.
- [ ] List calls use explicit pagination.
- [ ] Filters use schema field keys.
- [ ] Writes are not retried unchanged after an ambiguous outcome.
- [ ] Request IDs are logged for support.

For generated OpenAPI contracts, see [Quick API OpenAPI](/build/quick-apis/openapi). For failure handling, see [Errors](/api/errors).
