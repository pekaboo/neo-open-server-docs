---
title: Function Quick API Bindings
description: Configure explicit Function-to-Quick-API access, choose read-only or read-write scope, and manage schema drift safely.
---
# Function Quick API Bindings

A Function binding is an explicit bridge between one Function and one Quick API. It does not give the caller direct record access and it does not expose D1 to Function source. It is the only database host surface available inside the sandbox.

## Binding model

```text
Function
└── Binding
    ├── Quick API resource
    ├── permission: read or read_write
    └── confirmed schema identity
```

Prefer one read-only binding. Add read-write only when the Function is intentionally responsible for a validated mutation.

## Choose read-only

Read-only is appropriate for:

- looking up one record;
- filtering a collection;
- aggregating values;
- validating a reference;
- returning a projection;
- enriching a response.

Read-only cannot mutate records, but it can still consume host-call budget and return too much data. Keep queries bounded and summarize results in the Function response.

## Choose read-write

Read-write is appropriate when a Function is the controlled write path for:

- creating a validated record;
- updating a state machine;
- recording an event;
- transforming an external payload before storage;
- implementing an idempotent mutation.

Before enabling write access, document:

- request idempotency behavior;
- required input;
- forbidden input;
- what happens when a write partially times out;
- who repairs duplicate or missing records;
- expected writes per invocation;
- rollback or compensation path.

## Confirm schema drift

Functions observe the Quick API schema when a binding is established. If the schema later changes, binding safety checks can require explicit confirmation.

Do not confirm blindly. Compare:

- renamed fields;
- type changes;
- new required fields;
- removed fields;
- changed choices;
- unique keys;
- public access changes.

A Function that references an old field can otherwise compile or validate while returning runtime failures.

## Keep calls bounded

Each public invocation allows at most 20 database host calls and 10 write calls. A binding permission does not create a separate call allowance.

Patterns that commonly exceed budgets include:

- querying once per array item;
- recursive graph traversal;
- reading every page;
- retrying failed writes in a loop;
- calling the database inside a long validation loop;
- copying all records into the response.

Use one query when possible, return a summary, and move batch workflows outside the request path.

## Validate before binding

Before granting a Function write access, test:

- valid body;
- missing required field;
- wrong type;
- empty collection;
- unique-key conflict;
- record not found;
- storage limit or provider failure where relevant;
- result near 1 MiB.

Confirm a failure does not leave an unintended partial mutation unless that behavior is explicitly documented.

## Binding review checklist

- [ ] The Function explains why direct API access is insufficient.
- [ ] Read-only is used unless a mutation is required.
- [ ] Only one Quick API is bound.
- [ ] The schema identity is current.
- [ ] Expected host calls are measured.
- [ ] Expected writes are measured.
- [ ] A timeout or ambiguous write plan exists.
- [ ] A versioned test record is available.
- [ ] Execute access remains limited to one API App.

Continue with [Function Diagnostics](/build/functions/diagnostics).
