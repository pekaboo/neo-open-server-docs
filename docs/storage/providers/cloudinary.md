---
title: Cloudinary Storage
description: Connect a Cloudinary account for managed image upload, delivery, and cleanup through Neo storage APIs.
---
# Cloudinary Storage

Cloudinary is useful when upload delivery, format negotiation, transformations, or Cloudinary’s media management are more important than operating your own bucket. Neo authenticates with a Cloudinary API key and secret, uploads through Cloudinary’s auto-upload endpoint, and stores the returned public ID and delivery URL as file metadata.

## When to choose it

Choose Cloudinary when your files are primarily images or media and you want:

- Cloudinary-hosted public delivery URLs;
- automatic upload handling;
- Cloudinary-side transformations and asset management;
- a configuration without a separate bucket, region, or endpoint.

Choose S3-compatible storage when you need direct control over object keys, retention, bucket policy, or a private delivery layer.

## Configure the connection

Open **Storage**, create a configuration, and choose Cloudinary.

| Field | Guidance |
|---|---|
| Name | Human-readable label |
| Slug | Stable identifier used in the public storage URL |
| Cloud name | Exact Cloudinary cloud name |
| API key | Cloudinary API key |
| API secret | Cloudinary API secret |
| Public URL override | Optional alternate public base URL |
| Anonymous access | Whether unauthenticated reads are allowed |
| Anonymous write | Whether unauthenticated uploads and deletes are allowed |

Cloudinary uses the API key in the **Access key** field. Neo verifies the credentials by listing one image resource. A `401` indicates an invalid key or secret; a `404` usually indicates the cloud name is incorrect.

## How uploads work

Neo submits the original file to Cloudinary’s `/auto/upload` endpoint. For each successful upload, Neo records:

- Cloudinary `public_id` as the storage key;
- the returned secure URL as the default public URL;
- file name, content type, and size;
- checksum and audit metadata in Neo.

If **Public URL override** is set, Neo constructs the public URL from that base plus the Cloudinary public ID. Use this only when you understand how your custom domain maps Cloudinary public IDs; otherwise keep it empty and use the secure URL returned by Cloudinary.

Anonymous switches apply to Neo’s storage product API. They do not change permissions inside Cloudinary. The Cloudinary credential itself always remains server-side.

## Deletion and cleanup

Neo asks Cloudinary to destroy the object when a file is permanently deleted. Soft deletion hides and protects the Neo record, but it does not remove the Cloudinary asset. Cloudinary may report that the asset is already absent; Neo treats that result as successful cleanup for an idempotent delete.

Storage Doctor also creates and destroys a tiny PNG probe. Its public URL check confirms that the probe is readable through the returned URL before cleanup.

## Security checklist

- [ ] The API key is restricted to the intended Cloudinary environment where possible.
- [ ] Anonymous write remains disabled unless intentionally public.
- [ ] The public URL override uses HTTPS.
- [ ] Doctor passes before granting a storage API App permission.
- [ ] The API secret is rotated if it may have been exposed.

For exact routes and authorization rules, see [Storage API](/api/storage). For the shared storage model, see [Object Storage](/storage/overview).
