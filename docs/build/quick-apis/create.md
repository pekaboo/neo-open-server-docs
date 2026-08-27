---
title: Create a Quick API
description: Define a Quick API schema, configure fields and uniqueness, manage records, and publish a safe public REST endpoint.
---
# Create a Quick API

A Quick API is a schema-backed collection of JSON records with a management workbench and a public REST URL. Design the contract first; changing a schema later can affect callers, Functions, imports, and OpenAPI clients.

## 1. Create the resource

Open **Quick APIs** and choose create. Provide:

- a human-readable name;
- a stable slug for the URL;
- a short description;
- the workspace that should own the resource.

The slug becomes part of the public endpoint:

```text
/api/v1/u/<workspace-vanity>/databases/<source-slug>/items
```

Prefer stable, boring slugs. Renaming a public namespace is a caller-visible breaking change.

## 2. Add fields

The schema editor supports field types including:

- text and long text;
- number and boolean;
- date, datetime, and time;
- select with choices;
- email, phone, URL, UUID, color;
- JSON;
- file and image references.

For each field decide:

| Property | Question |
|---|---|
| Public read | Should every authorized reader see this field? |
| Public write | Should API callers create or update it? |
| Required | Is the product invalid without it? |
| Unique | Does this field identify one record? |
| Description | Can a future caller understand it without asking you? |

Add only fields a real caller needs. Internal workflow state, temporary migration flags, and personal notes should not become public contract by accident.

## 3. Use unique fields deliberately

A single field or combination of fields can enforce uniqueness. Good candidates include external IDs, stable slugs, emails in a narrow scoped table, or `(tenant, external_id)` combinations.

Do not mark a timestamp, mutable status, or free-text label unique merely to prevent duplicates; use validation or a Function instead. A unique constraint should represent identity, not popularity.

## 4. Manage records

The data workbench supports browsing, searching, filtering, sorting, pagination, record creation and editing, batch selection, and JSON/CSV import and export.

For deterministic test data:

1. Create one minimal valid record.
2. Create one record that uses every field type.
3. Exercise list, read, update, and delete before granting external access.
4. Export the sample data so the contract can be reproduced.

Avoid importing a production dump into a test API solely for visual verification. Use synthesized values that preserve shape without exposing personal or customer data.

## 5. Configure public access

Access is determined by API App grants, not by the schema alone. A field marked public is still only returned to a caller that can read the resource.

Before enabling any anonymous behavior:

- confirm every field is safe for unauthenticated readers;
- confirm file and image references cannot reveal private URLs;
- confirm write traffic has size, rate, and abuse controls;
- decide who monitors the workspace quota and storage usage;
- document the public URL as stable.

## 6. Inspect OpenAPI

The Quick API console can generate an OpenAPI 3.1 document for the current schema and access contract. Use it to:

- generate a typed client;
- review field names and response shape;
- compare a proposed schema change;
- share an integration contract without granting console access.

Download or preview the document before publishing a breaking change. Update callers and Functions before activating the new schema.

## 7. Call the endpoint

For a complete request example, see [Call a Quick API](/integrate/call-quick-api).

A read-only caller uses:

```bash
curl 'https://neo-open-server.wangyitu.tech/api/v1/u/<vanity>/databases/<source-slug>/items' \
  --header 'Authorization: Bearer <app_id>:<secret>'
```

## 8. Schema change checklist

Before changing fields:

- [ ] Export or snapshot current records.
- [ ] Check Functions bound to this Quick API.
- [ ] Check API Apps that rely on the field.
- [ ] Check OpenAPI-generated clients.
- [ ] Decide whether old records need a default or migration.
- [ ] Test list, create, update, delete, and import after the change.
- [ ] Update this documentation site and public examples.

## See also

- [API Apps](/integrate/api-apps) — issue a scoped caller credential.
- [Create and Publish a Function](/build/functions/create-and-publish) — add validation or a stable request contract.
- [Usage and Quotas](/usage/overview) — understand requests, database calls, writes, and storage effects.
