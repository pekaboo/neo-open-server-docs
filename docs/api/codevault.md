---
title: CodeVault API Reference
description: Use personal vault tokens to fetch all CodeVault snippets and submit a full-set bulk synchronization safely.
---
# CodeVault API Reference

The CodeVault API implements a full-set synchronization protocol for the CodeVault desktop client. It is intentionally narrow: it exposes snippets and token management, not general workspace resources.

## Authentication

```http
Authorization: Bearer <vault_token>
```

Tokens begin with `vault_`. Create one token per device:

- `read` can call the fetch endpoint;
- `read_write` can fetch and bulk-sync.

A read-only token that tries to submit a sync receives `403`.

## Fetch all snippets

```http
GET /api/v1/vault/snippets
```

Example:

```bash
curl 'https://neo-open-server.wangyitu.tech/api/v1/vault/snippets' \
  --header 'Authorization: Bearer <vault_token>'
```

The response returns every active snippet for the personal account, ordered by most recently updated:

```json
{
  "success": true,
  "data": {
    "snippets": [
      {
        "id": "snippet-id",
        "title": "Request helper",
        "type": "snippet",
        "language": "javascript",
        "content": "export function hello() { return \"world\"; }",
        "notes": "",
        "tags": "[\"api\"]",
        "createdAt": "2026-08-27T00:00:00Z",
        "updatedAt": "2026-08-27T00:00:00Z",
        "deletedAt": null
      }
    ]
  }
}
```

`tags` is a JSON-encoded array of strings. Treat timestamps as synchronization metadata, not display formatting.

## Submit a full sync

```http
POST /api/v1/vault/snippets/bulk
```

Send the client’s complete snippet set:

```json
{
  "snippets": [
    {
      "id": "snippet-id",
      "title": "Request helper",
      "type": "snippet",
      "language": "javascript",
      "content": "export function hello() { return \"world\"; }",
      "notes": "",
      "tags": "[\"api\"]",
      "createdAt": "2026-08-27T00:00:00Z",
      "updatedAt": "2026-08-27T01:00:00Z",
      "deletedAt": null
    }
  ]
}
```

The server:

1. upserts every submitted snippet by ID;
2. applies only updates whose `updatedAt` is at least as recent as the stored value;
3. soft-deletes stored IDs omitted from a non-empty full set;
4. preserves submitted non-null `deletedAt` tombstones;
5. returns the number of upserts and deletions.

This is not a partial update endpoint. Sending one snippet when the client actually has ten locally can soft-delete the other nine server-side.

## Conflict resolution

Conflicts use last-write-wins based on the larger `updatedAt`. Before overwriting an older local change, reconcile divergent offline edits. The protocol does not perform three-way merge.

## Deletion rules

| Client condition | Result |
|---|---|
| ID omitted from non-empty full set | Stored snippet soft-deleted |
| Submitted record has `deletedAt: null` | Active snippet upserted |
| Submitted record has non-null `deletedAt` | Tombstone preserved |
| Empty array | No omission-based deletion is performed |

Never send an empty array as a “no local records” probe unless the intended result is to preserve server state without omission-based deletion.

## Token management

Console token management endpoints are authenticated by the browser session:

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/v1/vault/tokens` | List token metadata |
| `POST` | `/api/v1/vault/tokens` | Create a token |
| `DELETE` | `/api/v1/vault/tokens/{id}` | Revoke a token |

Token plaintext is returned only once. List responses contain ID, name, permission, last-used time, creation time, and revocation state — never the token itself.

## Client checklist

- [ ] Persist the token in OS secure storage.
- [ ] Use one token per device.
- [ ] Fetch before the first sync.
- [ ] Back up local snippets before a reconciliation.
- [ ] Send the full set, never a casual partial update.
- [ ] Preserve stable IDs and timestamps.
- [ ] Encode tags as a JSON string.
- [ ] Stop and inspect if upsert/delete counts are unexpected.
- [ ] Revoke tokens for retired devices.

For setup guidance, see [CodeVault Sync](/integrate/codevault).
