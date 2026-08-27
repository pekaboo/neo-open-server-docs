---
title: S3-Compatible Storage
description: Configure AWS S3, Cloudflare R2, Tencent COS, Alibaba OSS, or another S3-compatible bucket for uploads.
---
# S3-Compatible Storage

S3-compatible storage is the default choice for durable object storage. Neo Open Server speaks the S3 AWS Signature Version 4 protocol directly and supports any provider with a compatible HTTPS endpoint, including AWS S3, Cloudflare R2, Tencent COS, and Alibaba OSS.

## When to choose it

Choose S3-compatible storage when you need:

- a dedicated bucket and key namespace;
- direct control over retention, lifecycle, and region;
- a public bucket, CDN, or custom domain in front of objects;
- predictable provider-side object APIs.

Use a different provider if you primarily rely on Cloudinary transformations or want Git history for small public assets.

## Configure the connection

Open **Storage**, create a configuration, and choose the S3 provider.

| Field | Guidance |
|---|---|
| Name | Human-readable label shown in the console |
| Slug | Stable identifier used in the public storage URL |
| Endpoint | Provider HTTPS endpoint, without the bucket path |
| Region | Provider region; commonly `auto` for R2 |
| Bucket | Exact bucket name |
| Access key | Machine credential with the minimum object permissions |
| Secret key | Secret corresponding to the access key |
| Base path | Optional prefix such as `neo/uploads` |
| Public URL override | Optional public base URL or CDN domain |
| Anonymous access | Whether unauthenticated reads are allowed |
| Anonymous write | Whether unauthenticated uploads and deletes are allowed |

If **Endpoint** is empty, Neo derives the standard AWS endpoint from **Region**. For R2 and other S3-compatible providers, provide the endpoint shown by the provider. The bucket is appended as a path during signing; do not paste a full object URL into the endpoint field.

## Prepare provider permissions

The credential needs permission to:

- list a small number of objects for connectivity checks;
- upload new objects;
- read or delete objects used by Neo’s cleanup and doctor operations.

Follow the provider’s least-privilege model. Avoid account-wide administrative keys. If the bucket is not public, the storage API can still record metadata, but direct public URL reads and the public URL doctor check will fail unless you provide a public URL override backed by an authorized delivery layer.

## Public URL behavior

By default, Neo constructs:

```text
<endpoint>/<bucket>/<object-key>
```

If **Public URL override** is set, Neo constructs:

```text
<public-url-override>/<object-key>
```

Use the override when objects are delivered through a custom domain, CDN, or a bucket website endpoint whose public URL differs from the signing endpoint.

## Validate with Storage Doctor

After saving, run **Storage Doctor**. It performs four checks:

1. verifies provider credentials and bucket access;
2. uploads a tiny PNG probe;
3. fetches the public URL and verifies exact byte equality;
4. deletes the probe.

A successful credential check followed by a failed public URL check usually means the bucket is private or the public URL override is wrong. The report includes latency and safe failure messages, but never includes credential values.

## Security checklist

- [ ] The access key cannot administer the account or other buckets.
- [ ] Anonymous write remains disabled unless the endpoint is intentionally public.
- [ ] The public URL override uses HTTPS.
- [ ] Provider lifecycle rules match your data-retention policy.
- [ ] Doctor passes all checks before an API App receives storage permission.
- [ ] The credential is replaced if it may have been exposed.

For route and permission details, see [Storage API](/api/storage). For provider comparisons, see [Object Storage](/storage/overview).
