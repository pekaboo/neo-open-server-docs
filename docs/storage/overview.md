---
title: Object Storage
description: Configure bring-your-own storage providers, understand metadata and quotas, run Storage Doctor, and manage files safely.
---
# Object Storage

Neo Open Server connects a workspace to an external object storage provider. D1 stores configuration metadata, encrypted provider credentials, file records, events, and share metadata; the provider stores object bytes.

## Supported provider families

| Family | Examples | Notes |
|---|---|---|
| S3-compatible | AWS S3, Cloudflare R2, Tencent COS, Alibaba OSS | Uses SigV4-compatible direct upload behavior |
| Cloudinary | Cloudinary | Uses the configured Cloudinary API |
| GitHub repository | GitHub | Stores files through the Contents API and can proxy approved reads |

Provider configuration is workspace-scoped. Do not configure a shared production bucket without also reviewing bucket-level access, retention, and backup policy.

## Configuration principles

For every storage config, record:

- owner and environment;
- provider and region or endpoint;
- bucket, repository, base path, or folder;
- public URL behavior;
- whether anonymous read is enabled;
- whether anonymous write is enabled;
- expiration defaults;
- expected upload size and content types;
- backup and deletion policy.

Credentials entered in the console are encrypted before storage and are not displayed again. Reports and doctor output intentionally omit credential values.

## File records and events

Every upload creates file metadata, including content type, size, provider, source, actor, and audit events. Subsequent download, delete, restore, review, share, or expiration operations add evidence.

The public storage API exposes:

```text
GET    /api/v1/u/<vanity>/storage/<slug>/files
POST   /api/v1/u/<vanity>/storage/<slug>/files
GET    /api/v1/u/<vanity>/storage/<slug>/files/<id>
DELETE /api/v1/u/<vanity>/storage/<slug>/files/<id>
GET    /api/v1/u/<vanity>/storage/<slug>/files/<id>/content
```

Access still depends on the API App’s resource-specific grant. Anonymous behavior, when enabled, is separately controlled by the storage config and subject to IP rate limits.

## Quota effects

Successful public storage requests consume the workspace API request quota. File bytes count toward storage quota. API App burst limits and anonymous IP limits can reject traffic before monthly quota is consumed.

When designing a public upload endpoint, define:

- maximum file size;
- accepted content types;
- per-caller burst behavior;
- daily or monthly volume expectation;
- what happens when quota is exhausted;
- who receives quota alerts;
- how abuse is reviewed.

## Run Storage Doctor

Use **Run doctor** to validate a configuration before granting access. The doctor:

1. verifies provider authentication and configuration;
2. uploads a tiny PNG probe;
3. checks that the resulting public URL returns the exact bytes;
4. removes the probe;
5. reports actionable diagnostics.

Treat doctor output as an operational health signal. A configuration that can upload but cannot serve the expected public URL may still break clients.

## Shares and expiration

Files can have expiration and download-limit settings. Signed share links store only a token hash, can expire, can have a download count limit, and can be revoked. Use them for controlled delivery rather than making an entire storage config publicly writable.

When a share behaves unexpectedly, check:

- whether the link was revoked;
- whether it expired;
- whether its download limit was reached;
- whether the file itself expired or was deleted;
- whether a private GitHub repository requires server-side proxying.

## Safe operations checklist

- [ ] Provider credentials are scoped to the intended bucket or repository.
- [ ] Anonymous write is disabled unless the product explicitly requires it.
- [ ] Upload size and content type are constrained.
- [ ] Doctor passes from the production deployment environment.
- [ ] Quota alerts are configured and tested.
- [ ] Deleted or expired content has a documented recovery expectation.
- [ ] No credential, signed URL, or customer file appears in screenshots.

For caller permissions, see [Authorization](/concepts/authorization). For quota monitoring, see [Usage and Quotas](/usage/overview).
