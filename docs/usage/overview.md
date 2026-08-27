---
title: Usage and Quotas
description: Understand workspace request quota, Function budgets, storage accounting, counters, events, rollups, alerts, and request evidence.
---
# Usage and Quotas

Usage belongs to the workspace. This prevents a caller from multiplying monthly entitlement by creating several API Apps, and it gives owners one place to interpret request volume, errors, Function budgets, and storage consumption.

## Accounting layers

| Layer | Purpose |
|---|---|
| Raw usage event | Evidence for one observable API operation |
| Usage counter | Current-period quota decision state |
| Daily rollup | Long-lived reporting and trend analysis |
| Adjustment | Reviewed operator change such as a manual credit or correction |

Raw events are evidence, not the only quota source. Counters make current-period enforcement practical, rollups support reporting, and adjustments preserve an auditable history of human changes.

## What is metered

Public API traffic can consume several dimensions:

| Dimension | Applies to |
|---|---|
| API requests | Successful public Quick API, Function, and Storage calls |
| Database host calls | Function reads through bound Quick APIs |
| Write calls | Function mutations through bound Quick APIs |
| Storage bytes | Files stored through workspace storage configs |
| Burst traffic | Short-window API App or anonymous IP behavior |

Authentication failure, authorization failure, malformed JSON, resource-not-found, method-not-allowed, sandbox busy, and certain platform initialization failures are not intended to consume billable request quota. They can still be rate-limited and logged.

## Function budgets

Function invocations combine:

- workspace request quota;
- Function call allowance;
- host-call allowance;
- write-call allowance;
- API App burst limit;
- sandbox concurrency;
- per-invocation wall timeout;
- interrupt count;
- result-size limits.

A request that is cheap for the caller may still be expensive for the platform if it performs many reads or returns a large host result. Use diagnostics to optimize the first constraint that actually fails.

## Usage dashboard

Open **Usage** to inspect:

- current period quota and consumption;
- request and error trends;
- success rate and latency;
- traffic by API App, route, and day;
- Function call budgets;
- storage consumption;
- projection risk;
- recent request evidence.

Recent evidence can correlate request ID, caller, route, method, status, duration, and resource. Use request IDs when reporting a failure; they are safer and more useful than a screenshot of a response body.

## Quota responses

When a workspace quota is exhausted, the platform returns `429` and may include quota headers. If `Retry-After` is present, clients should wait before retrying.

Function business logic can also return `429`; that response is not necessarily a platform quota failure and may not include platform quota headers. Check the error code and response context before changing a plan.

## Alerts

Workspace owners and admins can configure warning and critical thresholds. Defaults are:

| Level | Default threshold |
|---|---|
| Warning | 80% of quota |
| Critical | 90% of quota |

Backend evaluation runs hourly and deduplicates repeated notifications at the same level within a billing period. Owners can enable email and an encrypted HTTPS webhook. After a webhook URL is saved, it is not displayed again.

Test alerting before relying on it:

1. Set a threshold below current usage in a non-production workspace.
2. Run a documented maintenance or test request if safe.
3. Confirm one notification per level.
4. Fix the delivery endpoint.
5. Restore production thresholds.

## Reduce quota pressure

- return summaries instead of complete collections;
- use pagination;
- cache stable lookups outside Neo;
- avoid polling where webhooks are sufficient;
- isolate batch jobs with their own API App;
- reduce Function host calls per request;
- remove unnecessary grants so abandoned integrations are visible;
- review anonymous storage access regularly.

## Operator adjustments

Manual quota adjustments should be reviewed, scoped to one period, and connected to evidence. After an adjustment:

- preserve the reason and approval record;
- confirm counters reconcile;
- check rollup and recent activity;
- monitor whether the underlying traffic pattern recurs;
- create a product follow-up if a plan boundary is wrong.

For error interpretation, continue with [Errors](/api/errors).
