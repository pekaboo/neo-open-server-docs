---
title: Rollback
description: Separate Worker rollback from D1 schema repair, select a compatible deployment, verify recovery, and preserve incident evidence.
---
# Rollback

Rollback is an incident action, not a routine release step. Neo Open Server has two independently reversible layers: Worker code and D1 schema. Selecting an older Worker does not undo database migrations, and an incompatible combination can turn one incident into two.

## Decision model

| Trigger | Prefer |
|---|---|
| Bad Worker code, compatible schema | Roll back the Worker |
| Git-integrated bad commit with time to rebuild | Revert the commit and release forward |
| Destructive migration already ran | Stop, preserve evidence, use reviewed recovery |
| Quota exhaustion | Plan adjustment or traffic mitigation |
| Storage provider outage | Back off; check provider status |
| Function defect | Suspend/kill switch or forward fix |
| Previous Worker expects older schema | Forward-fix compatible code |

Prefer the fastest action that restores service without corrupting state. A feature kill switch or Function suspension may be safer than a full Worker rollback.

## Establish impact first

Collect:

- incident window and timezone;
- affected workspace and API App labels;
- request IDs;
- status codes and error rates;
- active Function versions;
- release commit and channel;
- migrations applied during or after the release;
- whether failures are reads, writes, or both;
- whether an upstream provider was degraded.

Do not choose a target version until you know which migrations it must tolerate.

## List candidate Worker versions

```bash
npx wrangler deployments list --name neo-open-server
```

Record the version ID, deployment time, release commit, health state, and migration IDs applied after that version. The candidate must be compatible with the current D1 schema and current provider configuration.

## Roll back through Cloudflare

Use Cloudflare Dashboard → Workers & Pages → `neo-open-server` → Deployments, select the known-good version, and choose rollback. For the guarded helper in the application repository:

```bash
ROLLBACK_REASON="Health check failing after release abc123" \
ROLLBACK_CONFIRM=ROLLBACK \
ACK_D1_NOT_ROLLED_BACK=1 \
./scripts/cloudflare-rollback.sh <worker-version-id>
```

The environment variables intentionally force the operator to acknowledge that D1 will not roll back. Do not run a Worker rollback and a database repair concurrently.

For a Git-integrated emergency, reverting the commit and allowing Cloudflare to deploy it preserves release metadata better than selecting an older deployment.

## Verify the rollback

```bash
curl --fail --silent --show-error \
  https://neo-open-server.wangyitu.tech/api/health
```

Then verify:

- the reported release commit is the selected target;
- sign-in and workspace switching work;
- a Quick API schema/list request succeeds;
- a representative Function call succeeds;
- storage list/content or doctor succeeds;
- error rate and latency recover;
- quota and rate-limit responses are expected;
- no follow-up migration is running.

Keep monitoring after the first successful request. A rollback can restore one route while an unrelated schema or provider issue remains.

## Make a D1 decision

- **Additive migration:** leave it in place if the previous Worker ignores the new objects.
- **Backfill migration:** stop the backfill, inspect partial rows, and choose forward repair or reviewed SQL.
- **Destructive migration:** stop automatic repair, snapshot current state, and restore only with an approved backup plan.
- **Constraint or index failure:** forward migration is usually safer if live rows now depend on the guarantee.

Document the decision and evidence even when the decision is “do not change D1.”

## Post-incident actions

1. Restore normal deployment controls.
2. Remove temporary kill switches after verification.
3. Link request IDs and deployment version to the incident report.
4. Add a regression check that reproduces the failure condition.
5. Review whether monitoring or health verification should detect it earlier.
6. Publish a concise external status or changelog entry if users were affected.

For deployment controls and health checks, see [Deployment](/operations/deployment). For schema review, see [Migrations](/operations/migrations).
