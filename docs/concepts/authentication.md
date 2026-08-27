---
title: Authentication
description: Choose the correct Neo Open Server credential for console sessions, public API calls, OAuth integration, and CodeVault sync.
---
# Authentication

Neo Open Server uses different credential types for different trust boundaries. Choosing the wrong one usually causes unexpected authorization failures or gives an integration more access than it needs.

## Credential model

| Credential | Primary caller | Format | Lifetime | Best for |
|---|---|---|---|---|
| Console JWT | Browser | `Authorization: Bearer <jwt>` | Session-bound | Signed-in console operations |
| API App | Machine integration | `Bearer <app_id>:<secret>` | Secret is rotatable | Public Quick API, Function, and Storage calls |
| OAuth access token | Third-party web app | OAuth 2.0 bearer token | Short-lived | “Sign in with Neo” profile integration |
| API Token | Trusted personal client | Bearer token | Revocable long-lived token | CodeVault snippet sync and legacy storage API |

API App credentials are the default choice for calling public API products. OAuth tokens are for user identity delegation, and console JWTs are not meant to be copied into external services.

## Console sessions

Console authentication uses HS256 JWT sessions signed by the Worker. Passwords are hashed with PBKDF2-SHA256 using a random salt and constant-time verification. Password reset rotates the user’s password epoch so old session tokens and dependent long-lived tokens stop working as designed.

Email verification and password reset tokens are one-time, time-limited, and stored only as hashes. Production email delivery uses the configured transactional email provider; local development can expose a safe local link for testing.

## API Apps

An API App authenticates with an app ID and a secret:

```http
Authorization: Bearer <app_id>:<secret>
```

Only a hash of the secret is persisted. The full secret is shown once at creation or rotation. If it is lost, rotate it; it cannot be recovered.

Store each credential in a real secret manager or deployment environment, never in Function source code, client-side JavaScript, screenshots, tickets, or documentation examples.

## OAuth tokens

Neo Open Server can act as an OAuth 2.0 authorization server for profile-scoped sign-in flows. Authorization Code flow requires `state` and S256 PKCE. Access tokens are short-lived and intentionally scoped to profile identity rather than console or resource management APIs.

OAuth client secrets and authorization codes are also stored only as hashes. Token revocation and introspection endpoints let an integration remove or inspect token state.

## API Tokens

API Tokens support personal trusted clients such as CodeVault. They can be read-only or read-write and can be revoked. They are not a substitute for resource-specific API Apps when multiple machine integrations must be isolated.

## Request authentication checklist

When a request returns `401`:

1. Confirm the credential family matches the endpoint.
2. For API Apps, confirm the header includes both app ID and secret with a colon.
3. Confirm the secret has not been rotated or revoked.
4. Confirm the account or workspace is active.
5. Check whether the endpoint explicitly rejects OAuth identity.
6. Preserve the platform request ID and error code for support.

When a request returns `403`, authentication succeeded but authorization failed. Continue with [Authorization](/concepts/authorization).

## Security practices

- Use one API App per integration and environment.
- Rotate secrets when an integration owner, host, repository, or deployment pipeline changes.
- Do not log Authorization headers.
- Prefer execute-only Function access when a caller does not need direct record access.
- Keep production, staging, and local credentials separate.
- Treat every pasted credential as exposed and rotate it.

For exact public request examples, see [Call a Quick API](/integrate/call-quick-api).
