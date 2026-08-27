---
title: Create and Publish a Function
description: Build a sandboxed request Function, bind a Quick API safely, test and publish a version, and diagnose public invocations.
---
# Create and Publish a Function

A Function is a versioned request handler. Use it when a public caller needs validation, normalization, aggregation, or a stable contract that should not expose database records directly. Do not add a Function when a plain Quick API already satisfies the caller.

## 1. Create the Function

Open **Functions** and create a new resource. Configure:

- name;
- slug;
- description;
- allowed HTTP methods;
- initial source.

The slug is used in the public URL:

```text
/api/v1/u/<workspace-vanity>/functions/<function-slug>
```

A Function has draft source and published versions. A public request never executes an unsaved draft; it executes the active published version.

## 2. Start from the request template

A minimal Function receives a request context and returns JSON-serializable output:

```js
async function main(ctx) {
  const input = ctx.request.body || {};

  if (!input.title) {
    return { status: 422, body: { error: 'title is required' } };
  }

  return {
    status: 200,
    body: { received: input.title }
  };
}
```

The sandbox does not expose Worker secrets, environment variables, arbitrary SQL, npm packages, or caller credentials. It can only call the explicitly bound database host API.

## 3. Bind a Quick API

Add a database binding and prefer **read-only** until the write contract is stable. A binding names which Quick API the Function may access; it does not grant public API Apps direct access to that Quick API.

For each binding, record:

- why the Function needs it;
- whether reads are sufficient;
- which write operation is allowed;
- expected calls per invocation;
- rollback or repair behavior if a write partially fails.

Write access requires explicit confirmation. Prefer one validating Function write path over giving many API Apps direct record write grants.

## 4. Test before granting access

Use **Test** with:

- an empty body;
- a minimal valid body;
- a body that uses every accepted field;
- invalid JSON;
- missing required values;
- types in the wrong shape;
- a body at the expected maximum size;
- a record-not-found path.

Test results show request ID, status, duration, database calls, writes, and result size. A write test is a real mutation; use disposable records or a dedicated test database.

## 5. Sandbox budgets

Each public invocation is bounded by:

| Resource | Limit |
|---|---|
| Wall clock | 10 seconds |
| Interrupts | 50,000 |
| Database host calls | 20 |
| Write calls | 10 |
| Single host result | 1 MiB |
| Total host results | 4 MiB |
| Response body | 1 MiB |

The workspace plan can add lower monthly Function call, host-call, or write-call allowances. Design Functions to return summaries or paginated data rather than copying a full collection into the response.

## 6. Publish a version

When the draft is valid:

1. Validate source.
2. Review bindings and expected budgets.
3. Create a version.
4. Activate that version.
5. Test the public endpoint with a non-production API App or controlled credential.
6. Grant execute permission only after behavior is verified.

A version number gives you a stable reference for logs and rollback. Avoid editing a published version’s meaning in place; publish a new version.

## 7. Grant access

Create an API App for each integration, then grant it `execute` on this Function only. This is often safer than granting direct Quick API access because:

- callers cannot bypass validation;
- response fields can be reduced;
- database shape can evolve behind the Function URL;
- all mutations flow through one monitored path.

See [API Apps](/integrate/api-apps).

## 8. Diagnose invocations

Open **Functions → Logs** and select a request. Diagnostics include:

- request ID, version, source, method, and path;
- duration and configured timeout;
- status and error code;
- interrupt count;
- last execution phase;
- database calls and writes;
- host result bytes;
- API App label;
- safe log excerpt.

If a call times out, first look for an unbounded query or loop, then review database call counts and result sizes. Do not retry a write Function blindly until you know whether the first request committed.

## 9. Release checklist

- [ ] Draft source has no placeholder behavior.
- [ ] Inputs and outputs are documented.
- [ ] Read-only bindings are used wherever possible.
- [ ] Tests cover success, validation failure, and not-found paths.
- [ ] Result size remains comfortably below 1 MiB.
- [ ] A version is active.
- [ ] Execute grant is limited to one Function and one API App.
- [ ] Logs show expected request IDs and budgets.
