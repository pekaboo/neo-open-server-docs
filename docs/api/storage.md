---
title: Storage API Reference
description: List, upload, inspect, download, and delete files through workspace-scoped Storage APIs with explicit read and write grants.
---
# Storage API Reference

A storage configuration is exposed through:

```text
/api/v1/u/<workspace-vanity>/storage/<storage-slug>
```

File operations use the same API App model as Quick APIs. A caller receives access only to the explicitly granted storage configuration, not to every configuration owned by the workspace.

## Authorization

| Operation | API App grant | Anonymous setting |
|---|---|---|
| List files, read metadata, read content | `read` or `read_write` | `anonymous_access` |
| Upload or delete | `write` or `read_write` | `anonymous_write` |

Anonymous requests are metered and rate-limited by API and client IP. Anonymous write does not imply anonymous read.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/v1/u/{vanity}/storage/{slug}/files` | List files |
| `POST` | `/api/v1/u/{vanity}/storage/{slug}/files` | Upload a file |
| `GET` | `/api/v1/u/{vanity}/storage/{slug}/files/{id}` | Read one file record |
| `DELETE` | `/api/v1/u/{vanity}/storage/{slug}/files/{id}` | Soft-delete a file |
| `GET` | `/api/v1/u/{vanity}/storage/{slug}/files/{id}/content` | Read or download content |

The workspace-scoped public API does not expose share-link management, review, restore, permanent delete, or storage configuration administration. Those operations are performed in the console or through personal compatibility APIs.

## List files

```bash
curl 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/storage/assets/files?page=1&pageSize=20' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

The response is wrapped in `data` and includes file metadata such as ID, name, key, public URL, size, content type, checksum, provider, status, download limits, expiry, and timestamps. It does not include provider credentials.

## Upload a file

Use `multipart/form-data`:

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/storage/assets/files' \
  --header 'Authorization: Bearer <app_id>:<secret>' \
  --form 'file=@./cover.png' \
  --form 'folder=docs' \
  --form 'expiresAt=2026-09-27T00:00:00Z' \
  --form 'downloadLimit=100'
```

| Field | Meaning |
|---|---|
| `file` | Required file part |
| `folder` | Optional object-key folder |
| `expiresAt` | Optional future expiry time |
| `downloadLimit` | Optional maximum from `0` to `1,000,000` |

The request and file must not exceed 25 MiB. Executable and script file types are blocked. Content is checksummed, and exact duplicate content is rejected with `409`. A successful upload returns `201` with file metadata and the provider public URL.

A future `expiresAt` affects later downloads. Neo does not necessarily delete the object immediately at expiry; download checks and maintenance mark or reject expired files according to platform behavior.

## Read metadata

```bash
curl 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/storage/assets/files/file-id' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

The response is wrapped in `data`. Metadata can include audit-oriented fields such as status, download count, provider, and configured limits, but not provider credentials.

## Read content

```bash
curl --location 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/storage/assets/files/file-id/content' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

For non-GitHub providers, Neo returns a `302` redirect to the provider’s public URL. For GitHub storage, Neo fetches the content with the stored server-side token and streams it as an attachment. Both paths enforce read access, expiry, and download limits before delivery.

Do not cache the redirect URL as a permanent authorization decision. Provider URLs can be public, CDN-cached, or changed by the storage configuration.

## Delete a file

```bash
curl --request DELETE 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/storage/assets/files/file-id' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

Workspace-scoped delete performs a soft delete and returns `204`. It does not permanently remove the provider object. Permanent deletion is a separate console operation that also removes provider content where possible.

## Errors and metadata

Responses include `X-Request-ID`; quota failures may include `Retry-After` and quota headers. Common storage-specific failures include:

| Status | Code | Meaning |
|---|---|---|
| `409` | `duplicate_file` | Exact content already exists |
| `413` | `file_too_large` | File exceeds 25 MiB |
| `415` | `blocked_file_type` | Executable or script file |
| `422` | `invalid_expiry` | Missing or past expiry time |
| `422` | `invalid_limit` | Download limit outside range |
| `429` | `download_limit_reached` | File download allowance exhausted |
| `502` | `provider_upload_failed` | Provider rejected upload |

For provider setup, see [S3-Compatible Storage](/storage/providers/s3-compatible), [Cloudinary Storage](/storage/providers/cloudinary), or [GitHub Storage](/storage/providers/github).
