---
title: API Authentication
description: Choose API App, OAuth, CodeVault token, or console credentials and send Neo public endpoints the correct Authorization header.
---
# API Authentication

Neo Open Server deliberately uses different credentials for different trust boundaries. Console sessions are for the browser, API Apps are for workspace integrations, OAuth tokens expose only profile identity, and CodeVault tokens synchronize snippets.

## Base URL

```text
https://neo-open-server.wangyitu.tech
```

All examples use this base URL. Local development uses the origin printed by Wrangler, commonly `http://127.0.0.1:8787`.

## Credential selection

| Credential | Header | Use for | Scope |
|---|---|---|---|
| API App | `Authorization: Bearer <app_id>:<secret>` | Quick APIs, Functions, Storage APIs | Explicit workspace resource grants |
| OAuth access token | `Authorization: Bearer <oauth_token>` | `/api/oauth/userinfo` | `profile` only |
| CodeVault API token | `Authorization: Bearer <vault_token>` | CodeVault sync endpoints | Personal snippets |
| Console JWT | Browser-managed cookie/header context | Console APIs | Current user and workspace |

Do not reuse one credential across boundaries. A valid OAuth profile token or CodeVault token is not an API App and cannot call Quick APIs, Functions, or Storage.

## API Apps

Create one API App for each external integration. During creation or secret rotation, Neo returns a credential exactly once:

```text
Authorization: Bearer <app_id>:<secret>
```

The secret is stored only as a hash. If it is lost, rotate it and update the caller; Neo cannot recover the plaintext.

Authorization is checked before quota consumption. A valid app still needs a resource grant:

- Quick API: `read`, `write`, or `read_write`;
- Storage config: `read`, `write`, or `read_write`;
- Function: `execute`.

Use the narrowest permission. Read-only clients should never hold write permission merely because the same app also performs a less frequent admin task.

### API App rate limiting

Authentication attempts and traffic per app are rate-limited. Each app has a per-minute burst limit. A `429` from authentication means too many invalid or repetitive credential checks; a `429` after authentication means app burst, anonymous, workspace quota, or Function allowance was reached. Inspect the error context and `Retry-After`.

## OAuth access tokens

OAuth uses Authorization Code Flow with mandatory `state` and S256 PKCE. Token exchange returns:

```json
{
  "access_token": "<oauth_token>",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "profile"
}
```

Use the access token only with [OAuth API](/api/oauth) endpoints supported by that scope. Access tokens expire after one hour and can be revoked or introspected by the client that owns them.

For the complete authorization and token-exchange flow, see [OAuth Apps](/integrate/oauth).

## CodeVault API tokens

CodeVault tokens begin with `vault_`:

```text
Authorization: Bearer vault_<random-part>
```

Create one token per device. A `read` token can fetch the full snippet set; only `read_write` can submit a full sync. Revoke a token instead of sharing it with another device.

For protocol details, see [CodeVault API](/api/codevault).

## Client guidance

- Store secrets in a platform secret manager, not source control.
- Send credentials only over HTTPS to the intended environment.
- Substitute credentials through environment variables.
- Never log the full `Authorization` header.
- Rotate exposed credentials immediately.
- Revoke retired integrations and devices.
- Use separate API Apps for production, staging, batch, and interactive traffic.

A `401` means the credential was missing, malformed, invalid, expired, revoked, or inactive. A `403` means authentication succeeded but the credential lacks the required grant. For response envelopes and retry guidance, see [Errors](/api/errors).
