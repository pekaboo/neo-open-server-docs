---
title: Authorization
description: Understand resource-specific grants, read/write/execute permissions, anonymous storage access, and least-privilege policy.
---
# Authorization

Authentication answers “which caller is this?” Authorization answers “may this caller perform this exact operation on this resource?” Neo Open Server evaluates grants after authentication and before quota-consuming execution.

## Grant dimensions

A grant has three essential parts:

```text
API App + resource + permission
```

For example:

| API App | Resource | Permission | Result |
|---|---|---|---|
| `metrics-worker` | `website-events` Quick API | read | May list and read records |
| `content-bot` | `content` Quick API | read_write | May read, create, update, and delete records |
| `checkout` | `create-order` Function | execute | May invoke only that Function |
| `asset-pipeline` | `media` storage config | write | May upload to that storage config |

The same API App can have different permissions for different resources, but there is no global wildcard grant.

## Permission meanings

| Permission | Quick API | Function | Storage |
|---|---|---|---|
| `read` | List and read records | Not applicable | List metadata and read content |
| `write` | Create, update, or delete | Not applicable | Upload or delete content |
| `read_write` | Read plus write | Not applicable | Read plus write |
| `execute` | Not applicable | Invoke the Function | Not applicable |

Function execution is deliberately separate from database access. An API App with execute permission does not automatically gain direct record access; the Function can only use bindings that were explicitly configured for it.

## Choose the narrowest useful grant

Use this decision order:

1. **Execute one Function** — best when the caller should trigger behavior without seeing records.
2. **Read one Quick API** — best for dashboards and read-only consumers.
3. **Read/write one Quick API** — necessary only when the caller must mutate records directly.
4. **Storage read** — best for a service that retrieves approved assets.
5. **Storage read/write** — necessary only for an upload or transformation pipeline.

Do not grant write access because it feels faster. Write paths can create records, delete content, consume storage quota, or trigger provider-side effects that are difficult to undo.

## High-risk confirmations

The console asks for confirmation before high-impact grants such as:

- Function execute;
- Quick API write;
- storage write;
- broad access within a resource picker.

These confirmations are not decorative. They create a deliberate pause where you can name the integration, environment, and recovery plan.

## Anonymous access

Anonymous storage behavior is configured per storage config:

| Switch | Effect |
|---|---|
| Anonymous read | Public callers may perform read operations |
| Anonymous write | Public callers may upload or delete; it implies read |

Anonymous requests are rate-limited by source IP and still consume the owning workspace’s API and storage quota. Enable anonymous write only for a public intake path with strict file limits and monitoring.

Quick API anonymous write should also be treated as a high-risk public product decision. Prefer an API App plus a validating Function when possible.

## Authorization failures

A `403` response means the credential was valid but the caller is not allowed to perform the operation. Check:

- the resource belongs to the vanity in the URL;
- the API App belongs to the same workspace;
- the grant names the exact resource;
- the grant permission matches the HTTP operation;
- the account or resource is not suspended or deleted;
- the caller is not using an OAuth token against a management-only endpoint.

Do not resolve `403` by broadly increasing grants unless you can explain why the narrower permission is insufficient.

## Rotate and revoke

When an integration changes purpose, owner, source repository, or deployment environment:

1. Create or rotate its secret.
2. Review all current grants.
3. Remove grants that no longer match the caller’s job.
4. Revoke or deactivate the old credential.
5. Watch usage for unexpected calls from the old identity.

Continue with [API Apps](/integrate/api-apps) for credential lifecycle.
