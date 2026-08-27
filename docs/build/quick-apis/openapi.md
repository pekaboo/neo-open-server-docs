---
title: Quick API OpenAPI
description: Preview, export, and compare OpenAPI 3.1 contracts generated from your Quick API schema.
---
# Quick API OpenAPI

Neo Open Server generates an OpenAPI 3.1 document from a Quick API’s current schema and access configuration. The document is a contract artifact: use it to review a change, onboard a caller, or generate a client.

## Preview the contract

Open the Quick API’s API page and inspect the OpenAPI preview before granting access. Verify:

- paths and methods;
- field names and types;
- required fields;
- nullable and optional behavior;
- select choices;
- request body examples;
- item and list response schemas;
- pagination parameters;
- error responses.

The preview is generated from current configuration, so it is more reliable than an example copied from an older project.

## Export the document

Export the current document when you:

- create a client library;
- publish an integration guide;
- review a pull request that changes the schema;
- compare staging and production;
- archive a release contract.

Store the exported document with the caller’s release notes or deployment record. Treat it as source-controlled configuration, not as a disposable download.

## Generate a client

OpenAPI-compatible generators can create clients for TypeScript, Python, Go, Java, and other languages. Before generating:

1. Confirm the workspace and Quick API are stable.
2. Confirm the caller needs direct Quick API access rather than a Function.
3. Generate into a dedicated API client module.
4. Review generated types and required fields.
5. Add authentication from the environment.
6. Add timeout and retry policy outside generated request code.
7. Commit the generated output only if your project has a regeneration plan.

Prefer a Function when callers need a narrower or more stable contract than the underlying records provide.

## Compare a schema change

Before applying a schema change:

```text
old-v1.json
proposed-v2.json
```

Review:

| Change type | Caller impact |
|---|---|
| Added optional field | Usually backward-compatible |
| Added required field | Can break create requests |
| Removed field | Breaks generated clients and readers |
| Renamed field | Breaking |
| Type change | Usually breaking |
| Changed select choices | May reject previously valid input |
| Changed unique key | Changes create/update conflict behavior |
| Changed public access | Changes response shape and exposure |

Update Functions, API Apps, generated clients, tests, and documentation before publishing a breaking schema.

## Document caller assumptions

Alongside OpenAPI, record integration assumptions that the schema cannot express:

- units for numbers and dates;
- timezone interpretation;
- who owns IDs;
- cache lifetime;
- idempotency expectations;
- whether an empty value means unknown, none, or not applicable;
- acceptable pagination depth;
- rate and burst expectations.

OpenAPI describes shape; it does not replace operational guidance.

## Contract release checklist

- [ ] Export before and after documents.
- [ ] Identify every breaking difference.
- [ ] Test one generated client.
- [ ] Test list, create, update, delete, and validation failure.
- [ ] Confirm public access only exposes intended fields.
- [ ] Notify every affected API App owner.
- [ ] Archive the released document.
- [ ] Update integration examples in this documentation repository.

For endpoint examples, see [Call a Quick API](/integrate/call-quick-api) or the [Quick API API reference](/api/quick-api).
