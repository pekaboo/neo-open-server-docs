---
title: First API
description: Create a demo workspace, model a Quick API, publish a Function, issue a scoped API App credential, and inspect the call.
---
# First API

This guide follows the shortest safe path from an empty workspace to an authenticated public request with evidence. Start with the demo workspace, then replace the demo resources with your own schema.

## 1. Create the demo workspace

Sign in and open the dashboard. Choose **Create demo workspace**.

The action is idempotent. It creates or repairs:

- a `demo-launchpad` Quick API with one sample record;
- a `demo-hello` Function with a read-only database binding;
- a **Demo Launchpad** API App with execute-only permission.

When a new secret is generated, copy it immediately:

```text
<app_id>:<secret>
```

It is not displayed again. If it is lost, rotate it and use the replacement credential.

## 2. Send the prepared request

Use the API tab to copy the prepared curl command, then replace the placeholder with your one-time credential:

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/v1/u/<vanity>/functions/demo-hello' \
  --header 'Authorization: Bearer <app_id>:<secret>' \
  --header 'Content-Type: application/json' \
  --data '{"hello":"world"}'
```

A successful response proves the complete chain:

```text
API App authentication
→ Function execute grant
→ published Function version
→ sandbox execution
→ usage evidence
```

Keep the request ID from the response or Function logs. It is the safest value to share when asking for help.

## 3. Model your own Quick API

Open **Quick APIs** and create a new API. Start with only fields a real caller needs.

A simple task API might use:

| Field | Type | Public access |
|---|---|---|
| `title` | text | read and write |
| `status` | select | read and write |
| `due_at` | datetime | read and write |
| `owner_email` | email | read and write |

Use unique fields deliberately and leave anonymous write disabled unless the endpoint is intentionally public. See [Create a Quick API](/build/quick-apis/create).

## 4. Add a Function only if needed

If a plain record endpoint is sufficient, stop. If you need validation, normalization, or a stable response contract, open **Functions**:

1. Create a Function.
2. Start from the request template.
3. Bind your Quick API as read-only by default.
4. Test with representative input.
5. Validate and publish a version.
6. Review diagnostics before granting execute permission.

The sandbox budget per public invocation is:

| Budget | Limit |
|---|---|
| Wall clock | 10 seconds |
| Interrupts | 50,000 |
| Database host calls | 20 |
| Write calls | 10 |
| Single host result | 1 MiB |
| Total host results | 4 MiB |
| Function response | 1 MiB |

See [Create and Publish a Function](/build/functions/create-and-publish).

## 5. Create a production API App

Do not keep using the demo credential. Open **API Apps** and create one app per integration, such as `production-webhook`, `internal-script`, or `mobile-client`.

Grant exactly what that caller needs:

- read on one Quick API for a read-only client;
- execute on one Function when the caller should not see records directly;
- write or read-write only after confirming the operational need;
- storage access only for the specific storage config it uses.

Copy the one-time credential into your secret manager. See [API Apps](/integrate/api-apps).

## 6. Inspect evidence

After several calls:

- open **Functions → Logs** for duration, phase, database calls, result size, and errors;
- open **Usage** for request volume, errors, quota risk, and recent evidence;
- open the Quick API console to confirm records changed as expected;
- compare request IDs if you report a problem.

If a request fails, start with [Errors](/api/errors), then check grants, quota headers, request body size, and Function diagnostics.

## Definition of done

Your first production-ready API path is complete when:

1. The public schema exposes only intended fields.
2. Each integration has its own API App.
3. No secret remains in a note, repository, screenshot, or browser tab.
4. A successful and failed request both have identifiable evidence.
5. You know which quota and Function budget a burst would consume first.
