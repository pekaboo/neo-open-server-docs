---
title: Manage Quick API Records
description: Browse, search, filter, import, export, and safely mutate records in a Quick API workbench.
---
# Manage Quick API Records

The Quick API workbench is the operational surface for records. It is convenient for small corrections and validation, but public integrations should use API Apps rather than borrowing a browser session.

## Browse and find records

The data table supports:

- pagination;
- search;
- field filters;
- sorting;
- selection;
- batch delete;
- JSON and CSV import/export.

Start with the narrowest question. For example, filter by status and a date range before searching a broad string. A narrow query is easier to reproduce, reduces payload size, and helps distinguish a data issue from a contract issue.

## Inspect one record

Open a record before editing it and check:

- required fields;
- select values;
- date and datetime normalization;
- URL and email formats;
- JSON structure;
- image or file references;
- whether the field is intended to be public.

A malformed value in one field can break generated clients, Functions, and exports even when the console still renders it.

## Create records deliberately

Create the first records in this order:

1. **Minimal valid record** — only required fields.
2. **Representative record** — every meaningful field type.
3. **Boundary record** — longest reasonable text, smallest/largest number, and edge date.
4. **Invalid examples** — used only in tests, never saved to production.

This exposes missing defaults, unclear descriptions, and accidental required fields before callers depend on the schema.

## Edit and delete

Edits are immediate once accepted. Before deleting:

- check whether an API App still reads the record;
- check whether a Function uses it as a lookup value;
- preserve an export snapshot;
- prefer marking state when the product needs history;
- confirm no background job will recreate the record unexpectedly.

If true deletion is part of the product contract, document what callers should expect when a record disappears.

## Import data

JSON and CSV import are useful for initial migration, but they are not invisible file uploads. Before importing:

- validate field names against the current schema;
- normalize booleans, dates, numbers, and empty values;
- remove internal-only columns;
- de-identify customer data in non-production workspaces;
- agree on the unique-key behavior for duplicates;
- split large sets into reviewable batches;
- retain the source file outside Neo if it is operational evidence.

Import a small batch first, inspect the result, export it again, and compare the round trip before importing the full dataset.

## Export data

JSON is best for structure and reproducible fixtures. CSV is useful for spreadsheets and stakeholder review. Exports reflect the current schema and public field policy, so treat every downloaded file as potentially sensitive.

If you export production data:

- store it in an approved location;
- restrict sharing;
- delete temporary copies;
- avoid pasting rows into public issues or chat.

## Batch safety

Batch operations can be difficult to undo. Before batch delete:

- apply filters and inspect the matched page count;
- export the current match;
- verify filters did not silently reset;
- prefer smaller batches;
- confirm who owns the recovery plan;
- check whether downstream systems cache deleted values.

A filter that is too broad is more dangerous than no filter because the interface may look intentional.

## Keep test and production data separate

Use separate Quick APIs for contracts and real data when behavior is still changing. A dedicated test resource lets you try imports, destructive updates, Functions, and generated clients without making production records part of the experiment.

## See also

- [Create a Quick API](/build/quick-apis/create)
- [Call a Quick API](/integrate/call-quick-api)
- [Errors](/api/errors)
