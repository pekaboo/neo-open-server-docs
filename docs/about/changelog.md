---
title: Changelog
description: Follow documented Neo Open Server product releases, documentation launches, and behavior changes that affect users.
---
# Changelog

This page summarizes user-visible changes that are already represented in public documentation. It is not a substitute for commit history or an incident record. When application behavior changes, documentation and changelog updates should be reviewed before or with the release.

## Documentation site — 2026-08-27

The public documentation repository launched as an independent VitePress site. It now covers:

- Getting Started and core product concepts;
- Quick API records, OpenAPI output, Functions, bindings, and diagnostics;
- API Apps, OAuth, Function calls, and CodeVault sync;
- S3-compatible, Cloudinary, and GitHub storage providers;
- usage accounting and quota alerts;
- deployment, configuration, migrations, rollback, and security operations;
- stable public API reference pages and error guidance.

The documentation repository is deployed independently from the Worker so a documentation recovery does not alter API traffic or D1.

## v0.6.0 — 2026-08-24

Added team workspaces and member governance:

- team creation, workspace listing, and workspace switching;
- `owner`, `admin`, `member`, and `viewer` roles;
- invitation, role update, removal, and revocation workflows;
- real-time role validation so stale tokens lose unauthorized access;
- workspace-scoped Quick API, API App, usage, and quota resources.

Object Storage and API Tokens remain personal-account scoped in this phase.

## v0.5.0 — 2026-08-24

Expanded account onboarding, storage operations, OAuth lifecycle, and usage analysis:

- public landing page and guided activation checklist;
- email verification and password recovery flows;
- public plan catalog;
- storage file statistics, filters, upload, details, events, expiry, review, restore, and deletion;
- signed storage share links with expiry and download limits;
- OAuth `userinfo`, revoke, and introspect endpoints;
- usage analytics and alerting foundations.

## v0.4.0 — 2026-08-23

Hardened the platform workflow:

- self-contained end-to-end test suite;
- audit records for Quick API and API App management;
- structured request logs and request IDs;
- Quick API starter templates, field defaults, and select choices;
- record search, filtering, sorting, batch delete, import, and export;
- request console and OpenAPI 3.1 export.

## v0.3.0 — 2026-08-23

Introduced Quick APIs and usage foundations:

- accounts with public vanity routes;
- Quick API schema management and public REST endpoints;
- API Apps with explicit grants and rotatable credentials;
- subscription quotas, metering, rollups, and adjustments;
- usage dashboard and hourly maintenance.

## v0.2.0 — 2026-08-23

Moved object storage to a user-owned resource model and restricted the scaffold Items API to administrators.

## v0.1.0 — 2026-08-23

Initial tagged release with the platform foundation, rich field resources, multi-provider storage, OAuth Authorization Code Flow, API Tokens, and CodeVault full-set synchronization.

## Release policy

- Public behavior changes require a documentation update.
- Breaking API changes must include migration guidance.
- Security-sensitive details are published only after remediation is available.
- Dates use the release timezone recorded by the application repository.
