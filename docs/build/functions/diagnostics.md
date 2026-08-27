---
title: Function Diagnostics
description: Read invocation logs, isolate timeout and quota causes, collect safe evidence, and decide when to retry a Function request.
---
# Function Diagnostics

Function diagnostics connect a public request to its active version, execution phase, resource budgets, and safe log excerpt. Use them before changing code, grants, or plans.

## Open an invocation

Open **Functions → Logs**, then select a request or search by request ID. The invocation record shows:

- request ID;
- Function version;
- source and API App label;
- method, path, and time;
- HTTP status or error code;
- duration and timeout;
- execution phase;
- interrupt count;
- database calls and writes;
- host result bytes;
- response size;
- safe log excerpt.

The request ID is the primary reference for support and cross-repo investigation.

## Identify the failing layer

| Observation | Likely cause |
|---|---|
| `401` before invocation | Credential missing or invalid |
| `403` before invocation | Missing execute grant |
| `404` | Wrong vanity, slug, route, or suspended resource |
| `422` from Function | Input validation |
| Timeout near 10 seconds | Long query, loop, external wait, or unbounded work |
| Interrupt count at 50,000 | CPU-intensive loop |
| Database calls at 20 | Too many host reads |
| Writes at 10 | Too many mutations |
| Host result near 1 MiB | One result too large |
| Total host results near 4 MiB | Too much data read |
| Response near 1 MiB | Response needs pagination or projection |
| `429` | Workspace quota, App burst, or Function allowance |
| `503 sandbox_busy` | Admission control or sandbox capacity |

## Diagnose a timeout

Look at phase, database calls, writes, and host result bytes together.

1. If database calls are high, reduce N+1 queries.
2. If host bytes are high, query fewer fields or fewer records.
3. If interrupts are high, optimize the loop or computation.
4. If duration is high but calls are low, inspect waiting or repeated retries.
5. If writes are involved, determine whether the request may already have committed.

Do not automatically retry an ambiguous write. First inspect the bound Quick API and caller evidence.

## Diagnose validation failures

For `422`:

- inspect the exact request body shape;
- compare field names and types to the current schema;
- check required fields;
- check select choices and formats;
- confirm the active Function version;
- reproduce with the smallest body;
- make the error response more specific before publishing again.

A broad `400`/`422` message is a product bug because it forces callers to guess.

## Diagnose quota and throttle failures

Determine which limit was reached:

- workspace monthly requests;
- API App burst limit;
- Function call allowance;
- host-call allowance;
- write-call allowance;
- anonymous IP rate limit.

Read the quota headers and `Retry-After` where present. If traffic is valid but too frequent, redesign polling or pagination. If traffic is unexpected, identify the API App and source before increasing any plan.

## Collect safe evidence

Include:

- request ID;
- time and environment;
- route template;
- status and error code;
- active version;
- duration, phase, interrupts, calls, writes, and result sizes;
- API App label;
- relevant quota headers.

Do not include Authorization headers, credentials, full customer records, private file URLs, or large request bodies.

## Escalation template

```text
Environment: production
Time: 2026-08-27T10:00:00Z
Request ID: <request-id>
Function: <slug>
Version: v3
Method/path: POST /api/v1/u/<vanity>/functions/<slug>
Status/error: 422 validation_failed
Duration / phase: 92ms / executing
Calls/writes: 2 / 1
Expected behavior: ...
Actual behavior: ...
Safe body shape: {"title": string}
```

## See also

- [Create and Publish a Function](/build/functions/create-and-publish)
- [Function bindings](/build/functions/bindings)
- [Errors](/api/errors)
