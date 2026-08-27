---
title: Errors
description: Interpret Neo Open Server HTTP status codes, stable error envelopes, Function failures, quota throttles, and safe support evidence.
---
# Errors

Neo Open Server returns JSON errors with a consistent envelope. Preserve the status, code, message, request ID, and quota headers when debugging; do not paste credentials or full request bodies into public issues.

## Error envelope

```json
{
  "error": "Forbidden: API App is not authorized for this operation",
  "code": "request_failed",
  "message": "Forbidden: API App is not authorized for this operation"
}
```

Some validation failures include `details`. The `error` and `message` fields are human-readable; `code` is the more stable field for client logic, but always confirm a code is documented as stable before branching on it.

## Status groups

| Status | Meaning | Client action |
|---|---|---|
| `400` | Invalid request parameters, body, or provider-specific input | Fix the request; do not retry unchanged |
| `401` | Missing, malformed, expired, revoked, or invalid credential | Stop and correct authentication |
| `403` | Credential is valid but lacks the needed grant or role | Reduce scope or request the exact permission |
| `404` | Resource, route, or record not found | Check vanity, slug, ID, and workspace |
| `405` | Method is not accepted | Use a documented method |
| `413` | Request or result exceeds a size limit | Reduce payload or response size |
| `422` | Schema or semantic validation failed | Correct fields and retry once |
| `429` | Quota, burst, or throttle limit reached | Honor `Retry-After` and back off |
| `500` | Unexpected platform or sandbox failure | Preserve request ID and report |
| `503` | Dependency or sandbox temporarily unavailable | Back off before a bounded retry |

A write request that times out or returns `5xx` may have partially completed at a provider. Do not blindly retry until you inspect evidence and the Function’s intended idempotency behavior.

## Authentication failures

For `401`:

- confirm the endpoint expects an API App, not a console or OAuth credential;
- confirm the header is `Authorization: Bearer <app_id>:<secret>`;
- confirm whitespace, colon, and environment variable substitution;
- check whether the secret was rotated or revoked;
- verify the integration is still active.

For `403`, authentication succeeded. Check the exact resource and permission instead of creating a broader credential.

## Function failures

Functions can reject input with `422`, return a deliberate business status, or fail because of a sandbox or platform limit.

Inspect **Functions → Logs** for:

- request ID;
- active version;
- duration and timeout;
- last execution phase;
- interrupt count;
- database calls and writes;
- host result bytes;
- error code and safe log excerpt.

Common causes include missing validation, an unbounded loop, too many database calls, a result larger than 1 MiB, or a write operation exceeding its allowance.

## Quota failures

Platform quota and throttle responses use `429`. Check whether the failure is:

- workspace monthly request quota;
- API App burst limit;
- anonymous IP rate limit;
- Function call allowance;
- Function host-call allowance;
- Function write-call allowance.

Honor `Retry-After`, reduce polling, page through smaller results, or separate batch traffic into its own API App. Increasing a plan is not the only remedy.

## Safe evidence to share

When requesting help, include:

- environment and approximate time;
- HTTP method and route template without secrets;
- status and error code;
- platform request ID;
- relevant quota headers;
- whether the request was read-only or mutating;
- caller/API App label;
- Function version for a Function failure.

Do not share:

- API App, OAuth, or storage credentials;
- complete Authorization headers;
- customer records or personal data;
- private storage URLs;
- large request or response bodies;
- screenshots that accidentally include credentials.

## Build resilient clients

- Distinguish authentication, authorization, validation, throttle, and server errors.
- Do not retry a `400`, `403`, `404`, `405`, or `422` unchanged.
- Add bounded exponential backoff and jitter for transient `429` or `503`.
- Stop retrying non-idempotent writes after an ambiguous outcome.
- Log status, code, and request ID, not credentials.
- Make base URLs and credentials environment-specific.
- Surface quota pressure to the integration owner.

For credential setup, see [API Apps](/integrate/api-apps). For exact permissions, see [Authorization](/concepts/authorization).
