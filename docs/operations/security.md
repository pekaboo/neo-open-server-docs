---
title: Security Operations
description: Operate credential rotation, least-privilege grants, audit evidence, OAuth boundaries, storage safety, and incident response.
---
# Security Operations

Security in Neo Open Server is based on narrow credentials, encrypted storage, explicit authorization, rate limiting, and auditable evidence. Operators should preserve those boundaries rather than create broad shared credentials for convenience.

## Credential inventory

| Credential | Used by | Storage and lifetime |
|---|---|---|
| Console JWT | Browser session | Signed with `JWT_SECRET`, expires after 24 hours |
| API App credential | Machine client | Secret shown once, only hash stored, rotatable |
| OAuth client secret | OAuth client | Hash stored, constant-time verification |
| OAuth access token | Third-party app | Signed with `OAUTH_JWT_SECRET`, expires in one hour, revocable |
| CodeVault API token | Desktop sync client | `vault_` token shown once, hash stored, revocable |
| Storage provider key | Neo Worker | Encrypted with AES-GCM for provider calls |

Never share a console token with an integration. Use an API App for Quick API, Function, and Storage calls; use OAuth only for the profile scope; use a CodeVault token only for snippet sync.

## Grant least privilege

Review each API App for:

- one integration owner and purpose;
- only the required Quick API, Storage, or Function grants;
- read-only access unless a write is necessary;
- execute permission only on verified Functions;
- burst limit appropriate to the caller;
- rotation and revocation date;
- whether traffic still appears in usage evidence.

Avoid a shared “integration” app. Separate credentials make blast radius, throttling, and retirement clearer.

## Validate OAuth clients

OAuth supports only Authorization Code Flow with mandatory `state` and S256 PKCE. Redirect URIs must use HTTPS, except `localhost` and `127.0.0.1` development origins.

Before registering a client, verify:

- the redirect URI belongs to the applicant;
- the client can store a confidential secret securely;
- the client implements PKCE correctly;
- only the `profile` scope is requested;
- the application has a named owner.

OAuth clients are personal-account scoped in the current phase. Do not attach them to team workspaces or use `/userinfo` tokens as general workspace API credentials.

## Protect storage

Storage providers remain personal resources in the current phase. For every configuration:

- use one least-privilege provider credential;
- prefer private buckets and controlled API access;
- keep anonymous write disabled unless the endpoint is intentionally public;
- run Storage Doctor before granting an API App access;
- review public URL overrides for HTTPS and correct scope;
- avoid GitHub storage for private or secret-bearing files;
- rotate exposed provider credentials immediately.

GitHub secret protection is not bypassed. Files rejected for detected credentials must not be renamed or encoded merely to evade the check.

## Secrets and encryption

Production secrets belong in Cloudflare Workers secret storage, not Git, CI variables, or documentation. `.dev.vars` is for local use only.

Changing `JWT_SECRET` also affects encrypted storage credentials and alert webhook URLs; plan re-encryption or re-entry. Changing `OAUTH_JWT_SECRET` invalidates unexpired OAuth access tokens. Record both rotation procedures before an emergency.

## Monitor evidence

Use audit logs, usage events, storage events, and Function diagnostics to correlate:

- actor and API App label;
- action and route template;
- request ID;
- status and error code;
- IP and user agent where applicable;
- timing;
- associated resource ID.

Keep log excerpts minimal. Redact credentials, customer records, complete Authorization headers, and private object URLs.

## Incident response checklist

- [ ] Revoke or rotate the exposed credential.
- [ ] Preserve request IDs, incident window, and audit evidence.
- [ ] Disable the affected API App, OAuth client, Function, or anonymous route.
- [ ] Determine whether writes could have partially completed.
- [ ] Review provider and D1 state before repair.
- [ ] Notify affected users where required.
- [ ] Add a regression or detection check.
- [ ] Record an owner-approved remediation and follow-up.

For deployment and rollback boundaries, see [Deployment](/operations/deployment) and [Rollback](/operations/rollback).
