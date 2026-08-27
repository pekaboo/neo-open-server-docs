---
title: Accounts and Workspaces
description: Learn how users, personal workspaces, team workspaces, roles, memberships, and resource ownership work together.
---
# Accounts and Workspaces

A **user** is a person who can sign in. A **workspace account** owns API resources and subscription entitlements. Separating those ideas allows a person to participate in multiple workspaces while keeping Quick APIs, Functions, storage configs, API Apps, quotas, and usage under one resource owner.

## Workspace types

| Type | Created | Best for | Ownership |
|---|---|---|---|
| Personal | Automatically for a user | Individual projects and experiments | The originating user |
| Team | Created explicitly | Shared products and multiple operators | The workspace account |

A personal workspace remains useful even after you join teams. Resources that belong to an individual workflow stay isolated from shared team resources.

## Workspace roles

Team workspaces use explicit memberships. Common roles are:

| Role | Console scope | API resource scope |
|---|---|---|
| Owner | Full workspace control and billing decisions | Full workspace resource control |
| Admin | Manage resources and members within policy | Manage workspace resources |
| Member | Build and manage permitted resources | Resource-specific access |
| Viewer | Inspect read-only surfaces where allowed | No implicit public API authority |

Platform administration is separate. A platform admin can operate cross-account administrative surfaces, but workspace resources still belong to the workspace and consume that workspace’s plan.

## Resource ownership

The workspace owns:

- Quick APIs and their records;
- Functions, versions, bindings, and rollout settings;
- API Apps, secret hashes, and grants;
- OAuth Apps registered by the workspace;
- storage configs, file metadata, and share links;
- subscriptions, quota counters, usage events, rollups, and adjustments.

This has two important consequences:

1. Removing a person from a team does not delete the team’s API.
2. A caller cannot escape workspace quota by creating another API App, because quota is attached to the workspace.

## Switching workspaces

The console has a workspace switcher. Switching changes the management context and current workspace claim; it does not move resources or merge quotas.

When debugging, first confirm:

- which workspace is active;
- which vanity appears in the public URL;
- which API App made the request;
- whether the resource belongs to that workspace.

Cross-workspace resource access should fail as though the resource does not exist unless an explicit administrative workflow requires more evidence.

## Members and invitations

Team invitations are tied to the invited email and a token that is stored only as a hash. Invitation links are one-time and can expire or be revoked. Accepting an invitation creates or updates membership for that user; it does not expose credentials from an existing personal workspace.

For safe team operation:

- invite named people instead of sharing one login;
- grant the lowest role that lets the person complete their job;
- review memberships after role changes;
- rotate API App secrets independently when an integration changes owner.

## Quota and plan identity

Plan entitlements and monthly usage counters belong to the workspace. This makes usage transparent to owners and prevents per-app quota fragmentation. API Apps may still have burst controls, but the monthly request allowance is evaluated for the workspace.

See [Usage and Quotas](/usage/overview) for how counters, raw events, rollups, and alerts are connected.

## Design guidance

Use a personal workspace for:

- prototypes;
- personal automations;
- APIs whose cost and access belong only to you.

Create a team workspace when:

- more than one person must manage the same resources;
- billing and quota need shared ownership;
- production and individual experiments must stay separate;
- audit evidence needs to name workspace operators.

For caller permissions, continue with [Authorization](/concepts/authorization).
