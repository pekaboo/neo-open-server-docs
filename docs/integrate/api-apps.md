---
title: API Apps
description: Create machine credentials, issue least-privilege grants, store one-time secrets safely, rotate access, and investigate calls.
---
# API Apps

An API App represents one machine integration, such as a production web app, worker, automation script, desktop tool, or backend job. It has its own credential, secret history, grants, burst settings, and usage evidence.

Use one API App per integration and environment. Do not share a production credential between a website, a local script, and a batch job.

## 1. Create the App

Open **API Apps** and create a new App. Give it a name that identifies the caller and environment:

```text
website-production
website-staging
nightly-export
mobile-api
internal-agent
```

Avoid names such as `test`, `new-app`, or `temp`. Names appear in logs and evidence, so they should make attribution obvious during an incident.

## 2. Copy the one-time credential

When a secret is created, the console shows this credential once:

```text
<app_id>:<secret>
```

Requests use it as a Bearer token:

```http
Authorization: Bearer <app_id>:<secret>
```

The platform stores only a hash. If the secret is lost, rotate it; support cannot recover it.

Store the parts or combined credential in a deployment secret manager. Suggested environment variables are:

```dotenv
NEO_OPEN_API_APP_ID=...
NEO_OPEN_API_APP_SECRET=...
NEO_OPEN_ENDPOINT=https://neo-open-server.wangyitu.tech
```

Never place the combined credential in Function source, client-side JavaScript, a public repository, a screenshot, a chat message, or an issue.

## 3. Grant one purpose

Grants are resource-specific. Start with one grant that answers a single question:

| Integration purpose | Preferred grant |
|---|---|
| Trigger one validated operation | `execute` on one Function |
| Display records read-only | `read` on one Quick API |
| Synchronize records | `read_write` on one Quick API |
| Retrieve approved assets | `read` on one storage config |
| Upload or transform assets | `write` or `read_write` on one storage config |

There is no global grant-everything action. High-risk write, storage write, and Function execute permissions require confirmation.

See [Authorization](/concepts/authorization) for exact permission semantics.

## 4. Validate before production

Before giving the credential to a production deployment:

1. Call the endpoint with a minimal request.
2. Confirm a missing credential returns `401`.
3. Confirm the wrong operation returns `403`.
4. Confirm a successful response contains the expected shape.
5. Check usage evidence attributes the call to this App.
6. Confirm a low-value failure path does not mutate data unexpectedly.

Keep a runbook entry for how to disable or rotate this caller quickly.

## 5. Rotate a secret

Rotate whenever:

- a secret may have been exposed;
- a caller changes owner or repository;
- a deployment pipeline is replaced;
- an employee or contractor with access leaves;
- a laptop with a local environment is lost;
- an integration has been inactive long enough that its access should be revalidated.

Rotation procedure:

1. Notify the integration owner before traffic is interrupted.
2. Create a new secret.
3. Copy it once into the secret manager.
4. Deploy or update the caller configuration.
5. Send one verified request.
6. Revoke or deactivate the previous secret.
7. Review recent usage for unexpected old-credential calls.

Do not delete the API App merely to rotate a secret; that removes attribution and grant history.

## 6. Revoke access

For an immediate incident, revoke or deactivate the exposed secret first, then investigate. After the caller is stopped:

- remove no-longer-needed grants;
- suspend the App if it should not authenticate at all;
- preserve logs and request IDs;
- review audit and usage evidence;
- document which grants need replacement and why.

## 7. Interpret App activity

Usage surfaces can identify the App behind a request. Use that evidence to answer:

- was this expected automated traffic;
- did a deployment start earlier than intended;
- is one caller responsible for quota pressure;
- did a new environment reuse a production credential;
- did an old secret continue working after rotation;
- which integration should be throttled or repaired?

If multiple systems share one API App, those questions become difficult. Separate identities make both security and operations easier.

## See also

- [Authentication](/concepts/authentication) — compare API Apps with OAuth and API Tokens.
- [Call a Quick API](/integrate/call-quick-api) — send a complete authenticated request.
- [Usage and Quotas](/usage/overview) — inspect caller volume, errors, and budgets.
