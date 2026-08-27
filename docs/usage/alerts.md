---
title: Usage Alerts
description: Configure warning and critical quota thresholds, email delivery, encrypted webhooks, and safe alert verification.
---
# Usage Alerts

Usage alerts notify workspace owners before quota exhaustion becomes an outage. Alerts evaluate workspace consumption, not the traffic of one API App, so a quiet integration can still trigger an alert when the workspace as a whole crosses a threshold.

## Alert model

| Concept | Behavior |
|---|---|
| Warning threshold | Default `80%` of monthly request quota |
| Critical threshold | Default `90%` of monthly request quota |
| Evaluation | Hourly backend evaluation |
| Deduplication | One notification per level per billing period |
| Email | Optional owner email delivery |
| Webhook | Optional encrypted HTTPS webhook delivery |

A level is determined by rounding usage percentage up and comparing it with the configured threshold. Crossing warning does not repeat the same warning every hour; the next expected notification is critical.

## Configure thresholds

Workspace owners and admins can open **Usage → Alerts** and set:

- warning percentage;
- critical percentage;
- owner email notification;
- HTTPS webhook notification.

Use thresholds that leave enough time to act. If traffic arrives in a short burst, even a 50% warning may be appropriate. If traffic is steady across a month, 80% and 90% can provide enough lead time.

## Configure a webhook

The webhook URL must:

- use HTTPS;
- be publicly reachable;
- not target localhost, private network, link-local, numeric-address, or internal DNS names;
- not include a fragment.

After the URL is saved, Neo encrypts it at rest and never displays the full value again. Record it in your secret manager or webhook platform; do not store it in documentation.

Neo does not use a webhook URL to bypass provider authentication. The receiving service should require its own signed token or other authorization mechanism and should validate the request body.

## Verify alerting safely

Use a non-production workspace when possible:

1. Set warning below current usage.
2. Set critical above current usage.
3. Wait for the hourly evaluation or use a controlled maintenance run.
4. Confirm exactly one warning is recorded.
5. Raise critical below current usage.
6. Confirm exactly one critical is recorded.
7. Inspect email and webhook delivery status.
8. Restore the intended thresholds.

If you must test in production, use a temporary threshold and restore it immediately. Do not generate unnecessary billable traffic merely to trigger an alert.

## Interpret notification history

Alert history records:

- level;
- usage and quota;
- usage percentage;
- email delivery status;
- webhook delivery status;
- attempt count;
- safe error information.

`failed` delivery means Neo attempted the notification but the receiver did not accept it. Check endpoint availability, authentication, request size restrictions, and response status. `skipped` means that delivery channel was disabled for the workspace.

## Operational response

When a warning arrives:

- identify the API App and routes driving usage;
- distinguish expected growth from retries or polling;
- page large collections more conservatively;
- move batch traffic to a dedicated API App;
- reduce Function database calls;
- review whether anonymous access is still necessary;
- decide whether a plan change is warranted before critical.

When a critical alert arrives, treat quota exhaustion as an imminent customer-facing risk. Prepare a quota adjustment or plan change with approval evidence rather than silently repeating manual credits.

## See also

- [Usage and Quotas](/usage/overview)
- [Deployment](/operations/deployment)
- [Errors](/api/errors)
