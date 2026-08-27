---
title: Call a Function
description: Invoke a published Function with an API App, interpret diagnostics, and design retries around mutating requests.
---
# Call a Function

A published Function is invoked through the workspace vanity namespace. The caller needs an API App with `execute` permission for that exact Function.

## Endpoint

```text
/api/v1/u/<vanity>/functions/<function-slug>
```

A Function may support a subset of HTTP methods configured by its owner. The generated API page shows the exact contract for the active version.

## Authentication

Use an API App credential:

```http
Authorization: Bearer <app_id>:<secret>
```

The API App needs `execute` on this Function. It does not need direct access to any Quick API bound behind the Function.

## Example request

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/v1/u/demo/functions/create-order' \
  --header 'Authorization: Bearer <app_id>:<secret>' \
  --header 'Content-Type: application/json' \
  --data '{
    "title": "First order",
    "amount": 1200
  }'
```

For GET or other bodyless methods, omit the JSON body unless the Function contract explicitly documents one.

## Response

A Function controls its JSON response body and successful status. Read its OpenAPI contract or generated example for:

- success shape;
- validation errors;
- not-found behavior;
- business status codes;
- pagination fields;
- response size expectations.

The platform adds a request ID and may add quota headers. Preserve both when logging the call.

## Retry policy

| Function type | Retry after `429` or `503` | Retry after timeout or `5xx` |
|---|---|---|
| Read-only | Yes, with bounded backoff and jitter | Yes, with bounded backoff |
| Mutating | Only if documented | Do not retry until checking idempotency and evidence |

If the Function accepts an idempotency key or client request ID, send it consistently. If it does not, do not assume one is generated for you.

## Handle validation failures

For `422`:

1. Compare field names and types to the active contract.
2. Remove extra fields if the Function rejects them.
3. Correct the body.
4. Retry once.
5. Report the error code and request ID if the message is unclear.

Repeatedly retrying a validation error cannot succeed and may consume burst budget.

## Log the right evidence

In the caller, record:

- environment;
- method and route template;
- status;
- error code;
- request ID;
- attempt number;
- duration;
- retry decision.

Do not log credentials or the Authorization header. Avoid logging complete payloads when they may contain personal data.

## See also

- [Create and Publish a Function](/build/functions/create-and-publish)
- [Function API](/api/function)
- [Function Diagnostics](/build/functions/diagnostics)
