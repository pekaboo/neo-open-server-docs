---
title: OAuth 2.0 Integration
description: Register an OAuth App, implement Authorization Code with S256 PKCE, exchange tokens, call profile endpoints, and revoke access.
---
# OAuth 2.0 Integration

Neo Open Server can act as an OAuth 2.0 authorization server for profile-scoped sign-in. OAuth is for third-party applications acting for a signed-in user; public machine integrations should use API Apps instead.

## 1. Register an OAuth App

In the console, open **OAuth Apps** and provide:

- application name;
- exact redirect URI.

The redirect URI must use HTTPS, except `localhost` and `127.0.0.1` may use HTTP during local development. It may not contain credentials or a URL fragment.

The console returns a client ID and client secret. The secret is shown once and stored only as a hash.

## 2. Build the authorization URL

```text
/oauth/authorize
  ?client_id=<client_id>
  &redirect_uri=<redirect_uri>
  &response_type=code
  &scope=profile
  &state=<random-state>
  &code_challenge=<base64url-sha256(verifier)>
  &code_challenge_method=S256
```

Requirements:

- `response_type` must be `code`.
- `scope` must be `profile`.
- `state` must be a secure random value.
- PKCE must use S256.
- `code_verifier` stays server-side or client-side according to your application architecture; do not send it in the authorization URL.

## 3. Generate PKCE values

```js
function base64url(bytes) {
  return btoa(String.fromBytes(bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
const challenge = base64url(
  new Uint8Array(
    await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(verifier)
    )
  )
);
```

Store the verifier and state with the user’s login transaction. Reject a callback whose state is unknown, expired, or already used.

## 4. Complete consent

The user signs into Neo and approves the application. Neo redirects to your redirect URI with:

```text
?code=<authorization-code>&state=<state>
```

Authorization codes are one-time and expire quickly. Validate `state` before requesting a token.

## 5. Exchange the code

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/oauth/token' \
  --header 'Content-Type: application/json' \
  --data '{
    "grant_type": "authorization_code",
    "code": "<authorization-code>",
    "client_id": "<client_id>",
    "client_secret": "<client_secret>",
    "redirect_uri": "<redirect_uri>",
    "code_verifier": "<pkce-verifier>"
  }'
```

A successful response includes:

```json
{
  "access_token": "...",
  "token_type": "Bearer",
  "user_id": "...",
  "scope": "profile",
  "expires_in": 3600
}
```

Access tokens are short-lived and scoped to profile identity. OAuth tokens must not be used as management API credentials.

## 6. Read the user profile

```bash
curl 'https://neo-open-server.wangyitu.tech/api/oauth/userinfo' \
  --header 'Authorization: Bearer <oauth-access-token>'
```

The response includes the user’s stable subject ID, email, name, personal workspace vanity, and personal account ID.

Do not use email alone as the permanent identity key; store the `sub` and treat email as display/contact metadata.

## 7. Introspect a token

Your confidential backend may inspect a token:

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/oauth/introspect' \
  --header 'Content-Type: application/json' \
  --data '{
    "token": "<oauth-access-token>",
    "client_id": "<client_id>",
    "client_secret": "<client_secret>"
  }'
```

An inactive token returns `{ "active": false }`.

## 8. Revoke a token

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/oauth/revoke' \
  --header 'Content-Type: application/json' \
  --data '{
    "token": "<oauth-access-token>",
    "client_id": "<client_id>",
    "client_secret": "<client_secret>"
  }'
```

Revocation requires your client credentials. Unknown and expired tokens still return success, as expected for idempotent revocation.

## Security checklist

- [ ] Redirect URI is exact and HTTPS in production.
- [ ] State is random, single-use, and bound to a browser session.
- [ ] PKCE verifier is not leaked to logs.
- [ ] Client secret is stored server-side.
- [ ] Token is not sent to a browser local-storage dependency unless the threat model justifies it.
- [ ] Logout or account deletion revokes or removes stored tokens.
- [ ] Profile display uses name/email, while identity joins use `sub`.
- [ ] OAuth errors never fall back to an unauthenticated session.

For endpoint details, see [OAuth API](/api/oauth).
