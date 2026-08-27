---
title: OAuth API Reference
description: Implement Neo Authorization Code Flow with state, S256 PKCE, token exchange, userinfo, revocation, and introspection.
---
# OAuth API Reference

Neo Open Server can act as an OAuth 2.0 Authorization Server for its own user accounts. The current implementation supports Authorization Code Flow only, requires a secure `state`, requires S256 PKCE, and issues access tokens with the `profile` scope.

OAuth clients are personal-account scoped in the current phase. OAuth access tokens are not general API App credentials.

## Flow overview

```text
Third-party app                Browser user                  Neo
──────────────                 ─────────────                 ───
Generate state + PKCE
Redirect user ───────────────► /oauth/authorize
                               Sign in and approve ───────► authorization request
                               ◄──────────────────────────── redirect with code
Exchange code + verifier ──────────────────────────────────► /api/oauth/token
Receive access token
Call profile endpoint ─────────────────────────────────────► /api/oauth/userinfo
```

## Authorization request

Direct the user to:

```text
https://neo-open-server.wangyitu.tech/oauth/authorize?client_id=<client_id>&redirect_uri=<redirect_uri>&response_type=code&scope=profile&state=<state>&code_challenge=<challenge>&code_challenge_method=S256
```

Required parameters:

| Parameter | Requirement |
|---|---|
| `client_id` | Registered OAuth client ID |
| `redirect_uri` | Exact registered HTTPS redirect URI |
| `response_type` | Must be `code` |
| `scope` | `profile` |
| `state` | Unpredictable value bound to the user session |
| `code_challenge` | Base64url SHA-256 of the code verifier |
| `code_challenge_method` | Must be `S256` |

HTTP redirect URIs are accepted only for exact `localhost` and `127.0.0.1` development origins. Fragments, credentials, and non-exact redirect URIs are rejected.

After the user approves, Neo redirects to the registered URI with the authorization `code` and original `state`. Reject the response if state is missing or does not match.

## Exchange the code

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/oauth/token' \
  --header 'Content-Type: application/json' \
  --data '{
    "grant_type": "authorization_code",
    "code": "<authorization_code>",
    "client_id": "<client_id>",
    "client_secret": "<client_secret>",
    "redirect_uri": "<redirect_uri>",
    "code_verifier": "<code_verifier>"
  }'
```

A successful response contains:

```json
{
  "access_token": "<access_token>",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "profile"
}
```

Authorization codes are short-lived and single-use. Do not exchange the same code twice.

## Get profile information

```bash
curl 'https://neo-open-server.wangyitu.tech/api/oauth/userinfo' \
  --header 'Authorization: Bearer <oauth_access_token>'
```

With `profile` scope, the response includes the user’s `sub`, email, name, personal-account vanity, and account ID. Do not treat these fields as authorization to access workspace Quick APIs, Functions, or storage.

## Revoke a token

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/oauth/revoke' \
  --header 'Content-Type: application/json' \
  --data '{
    "token": "<access_token>",
    "client_id": "<client_id>",
    "client_secret": "<client_secret>"
  }'
```

The endpoint returns `{ "revoked": true }`. Unknown and expired tokens still return a successful revocation response so callers cannot use the endpoint to probe token validity.

## Introspect a token

```bash
curl --request POST 'https://neo-open-server.wangyitu.tech/api/oauth/introspect' \
  --header 'Content-Type: application/json' \
  --data '{
    "token": "<access_token>",
    "client_id": "<client_id>",
    "client_secret": "<client_secret>"
  }'
```

An inactive token returns `{ "active": false }`. An active token returns active state, token type, scope, subject, client ID, expiration, and issuer.

## Client security checklist

- [ ] Generate at least 128 bits each for `state` and PKCE verifier.
- [ ] Store the verifier server-side or in a secure session.
- [ ] Validate `state` before using the code.
- [ ] Use an exact HTTPS redirect URI.
- [ ] Keep the client secret confidential.
- [ ] Request only `profile`.
- [ ] Handle one-hour token expiration.
- [ ] Revoke tokens when a user disconnects.
- [ ] Do not send OAuth tokens to Quick API or Function endpoints.

For a task-oriented client setup guide, see [OAuth Apps](/integrate/oauth). For credential differences, see [API Authentication](/api/authentication).
