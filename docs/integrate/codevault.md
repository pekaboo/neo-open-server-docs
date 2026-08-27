---
title: CodeVault Sync
description: Use revocable API Tokens and the full-set vault sync endpoints to synchronize CodeVault snippets safely.
---
# CodeVault Sync

CodeVault synchronization uses a personal API Token and a full-set sync protocol. It is designed for the CodeVault desktop client rather than general machine access to workspace API products.

## 1. Create an API Token

Open **API Tokens** and choose:

- a recognizable device or client name;
- `read` for pull-only access;
- `read_write` for synchronization.

The token begins with `vault_` and is shown only once. Store it in the client’s secure credential storage. The server stores only a SHA-256 hash.

Use a separate token per device or client. Revoking one device should not invalidate every other device.

## 2. Authenticate

```http
Authorization: Bearer <vault_token>
```

A read-only token may fetch snippets but cannot submit synchronization. A read-write token can fetch and bulk-sync snippets.

## 3. Fetch the full set

```bash
curl 'https://neo-open-server.wangyitu.tech/api/v1/vault/snippets' \
  --header 'Authorization: Bearer <vault_token>'
```

The response contains every active snippet for the user. Deleted snippets are not returned by the normal full set; tombstones are represented during sync through the `deletedAt` field where applicable.

## 4. Submit a full sync

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/v1/vault/snippets/bulk' \
  --header 'Authorization: Bearer <vault_token>' \
  --header 'Content-Type: application/json' \
  --data '{
    "snippets": [
      {
        "id": "6f6d2f2a-5e84-4a52-b62e-5d59db9dbff0",
        "title": "Neo request helper",
        "type": "snippet",
        "language": "javascript",
        "content": "export function hello() { return \"world\"; }",
        "notes": "",
        "tags": "[\"api\",\"helper\"]",
        "createdAt": "2026-08-27T00:00:00Z",
        "updatedAt": "2026-08-27T00:00:00Z",
        "deletedAt": null
      }
    ]
  }'
```

The endpoint expects the client’s full set. Existing records omitted from a non-empty full set are soft deleted. The server upserts records by ID and resolves conflicts using the larger `updatedAt` value: last write wins.

## 5. Understand deletion

Deletion can happen two ways:

- the submitted full set omits an ID that exists server-side;
- the submitted record carries a non-null `deletedAt` tombstone.

Both result in soft deletion. The server preserves a deleted record marker rather than immediately destroying content.

## 6. Avoid accidental data loss

Because this is full-set sync:

- do not construct a partial array when you intend to update one record;
- do not run two offline clients with unrelated local sets;
- reconcile timestamps before overwriting older local edits;
- keep a local backup before first use;
- do not use the same token for experiments and a primary device;
- stop sync and inspect evidence if counts change unexpectedly.

## 7. Revoke access

In **API Tokens**, revoke the token assigned to the lost or retired device. Password reset can also invalidate dependent long-lived tokens as part of the platform’s account-security behavior.

Create a new token for the same device only after confirming its local state and backup policy.

## Token safety

- Do not commit tokens.
- Do not paste tokens into issues or screenshots.
- Do not share one token between devices.
- Revoke tokens for retired machines, former owners, or compromised environments.
- Prefer read-only tokens for display-only tools.

For endpoint details, see [CodeVault API](/api/codevault).
