---
title: Function API Reference
description: Invoke published Neo Functions through workspace-scoped URLs with method restrictions and explicit execute grants.
---
# Function API Reference

A published Function is invoked through a workspace-scoped URL:

```text
/api/v1/u/<workspace-vanity>/functions/<function-slug>
```

A Function may also define a path suffix:

```text
/api/v1/u/<workspace-vanity>/functions/<function-slug>/<path...>
```

The suffix is passed to the active Function version as request context. It does not select a different Function.

## Authentication

All Function API calls require an API App:

```http
Authorization: Bearer <app_id>:<secret>
```

The app must have an `execute` grant for that exact Function. OAuth tokens, CodeVault tokens, console sessions, and anonymous access are not accepted for public Function invocation.

## Invocation requirements

Before the Function source runs:

1. API App credentials are authenticated.
2. API App burst limit is checked.
3. Function rollout is enabled for the workspace.
4. Function and workspace ownership match.
5. Execute permission is verified.
6. The request method is in the Function’s configured allowed methods.
7. The Function is enabled and not administratively suspended.
8. Workspace quota and Function allowances are reserved.

This order matters: authorization failures do not consume monthly request quota, while accepted invocations are metered.

## Send a request

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/functions/orders/quote' \
  --header 'Authorization: Bearer <app_id>:<secret>' \
  --header 'Content-Type: application/json' \
  --data '{ "items": [{ "sku": "neo-001", "quantity": 2 }] }'
```

Allowed methods are configured per Function. Do not assume every Function accepts `POST`; a `405` response reports the configured methods in its error details.

## Response contract

The response status and body are defined by the active Function version. A Function can deliberately return a business error such as `422`, a successful JSON document, or `204` with no body.

Neo adds:

```text
X-Request-ID: request-id
```

Quota-related failures may include `Retry-After`. Log the Function version, request ID, status, and error code; do not log credentials.

## Function context

A Function receives a context object that includes request information such as method, headers, body, path suffix, and request ID, plus the explicitly configured database host API. It cannot read Worker secrets, arbitrary D1, npm packages, or caller credentials.

A minimal response shape is:

```js
return {
  status: 200,
  body: { ok: true }
};
```

For authoring, testing, and version activation, see [Create and Publish a Function](/build/functions/create-and-publish).

## Limits

| Resource | Public invocation limit |
|---|---|
| Wall clock | 10 seconds |
| Interrupts | 50,000 |
| Database host calls | 20 |
| Write calls | 10 |
| Single host result | 1 MiB |
| Total host results | 4 MiB |
| Response body | 1 MiB |

Workspace plans may impose lower monthly Function call, host-call, or write-call allowances.

## Retry behavior

The platform does not make a mutating Function idempotent automatically. For read-only Functions, use bounded backoff after transient `429` or `503`. For writes, retry only according to the Function’s documented idempotency contract. After a timeout or `5xx`, inspect diagnostics before repeating the call.

## Diagnostics

Functions → Logs shows request ID, active version, duration, timeout, phase, interrupts, database calls, writes, result sizes, status, and safe log excerpt. This evidence is more useful than a complete request body when reporting a failure.

For implementation guidance, see [Function Bindings](/build/functions/bindings) and [Function Diagnostics](/build/functions/diagnostics). For credential setup, see [API Authentication](/api/authentication).
