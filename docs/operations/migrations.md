---
title: D1 Migrations
description: Apply Cloudflare D1 migrations safely with append-only files, review gates, production backups, and post-release queries.
---
# D1 Migrations

Neo Open Server stores identity, product resources, usage accounting, OAuth state, and storage metadata in Cloudflare D1. Database migrations are release-critical operations: Worker rollback does not undo a D1 schema change.

## Migration model

Migrations live in the application repository under `migrations/` and use ascending names:

```text
0001_baseline.sql
0002_storage_config_slugs.sql
0003_storage_file_insights.sql
...
```

Rules:

- migrations are append-only after release;
- never edit or reorder a migration that production has recorded;
- add a new migration instead of changing history;
- keep one logical schema change per migration where practical;
- avoid depending on an unapplied later migration.

Cloudflare records applied migration IDs in D1. Local and remote state can differ, so always inspect the target environment before applying changes.

## Local migration flow

For local development:

```bash
npm run db:migrate
```

This applies migrations to the local D1 database configured in Wrangler. If the local database is disposable, recreating it and applying all migrations from the beginning is often safer than hand-editing SQLite state.

## Remote migration flow

Production migrations are normally applied by the application repository’s release script:

```bash
./scripts/cloudflare-release.sh
```

The script applies remote migrations, deploys the Worker with release metadata, and checks the production health endpoint. GitHub Actions is a quality gate and must not run remote migrations or hold a deployment token.

A manual `npm run db:migrate:remote` command exists for recovery, but it should not replace the reviewed release process. If used during an incident, record who ran it, when, from which commit, and what the post-condition check returned.

## Review a migration before release

For every schema change, record:

- migration ID and purpose;
- tables and indexes touched;
- approximate row counts;
- expected lock or scan duration;
- whether existing rows receive defaults or require a backfill;
- whether data is renamed, transformed, or destroyed;
- rollback or forward-repair plan;
- verification query and expected result;
- approver.

Prefer additive changes:

- add nullable columns first;
- deploy compatible code before making a column required;
- backfill in bounded batches;
- create indexes with provider guidance;
- preserve old and new paths during rollout;
- remove obsolete columns only after a later, reviewed cleanup.

## Verify after applying

After migration and deployment:

```bash
curl --fail --silent --show-error \
  https://neo-open-server.wangyitu.tech/api/health
```

Then run environment-appropriate checks:

- console sign-in and workspace switching;
- one Quick API schema and list request;
- one Function invocation;
- storage list or doctor check;
- usage snapshot and alert preferences;
- relevant application end-to-end tests;
- the migration’s targeted verification query.

Do not treat a successful migration command alone as release verification.

## Incident handling

If a migration fails partway:

1. stop repeat attempts;
2. preserve the Cloudflare command output;
3. inspect D1 migration state and affected table definitions;
4. determine whether the transaction completed;
5. choose a forward-fix or reviewed repair;
6. re-run the release check only after the target state is understood.

Never automatically roll back a destructive migration. Restore data only with an owner-approved backup plan.

## Release checklist

- [ ] Migration file is new and append-only.
- [ ] Production row counts and data ownership were reviewed.
- [ ] Old and new application versions are compatible where possible.
- [ ] Backfill and cleanup are separated from the structural change.
- [ ] Rollback decision is documented.
- [ ] Backup or recovery evidence exists.
- [ ] Targeted verification query has a documented expected result.
- [ ] Release owner is named.

Continue with [Rollback](/operations/rollback).
