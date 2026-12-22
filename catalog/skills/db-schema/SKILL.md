---
name: db-schema
description: Designs a normalized, constraint-enforced database schema specification in docs/specflow/05-db-schema.md covering tables, foreign keys, CHECK constraints, integer minor-unit money columns, idempotency keys, query-aligned composite indexes, and reversible migrations. Do not use for styling UI layouts, executing ad-hoc production SQL, or bypassing 02-prd.md.
---

# 03 — DB Schema

Translate `docs/specflow/02-prd.md` and `docs/specflow/03-architecture.md` into a normalized, production-hardened database specification saved to `docs/specflow/05-db-schema.md`.

## Anti-Slop Engineering Principles

- **C-1 Intentionality:** Every table, column, and index must serve an explicit read or write path from `02-prd.md`—zero speculative columns.
- **C-2 Functional Completeness:** Enforce invariants at the database engine layer rather than relying solely on application checks.
- **C-3 Content-Driven Composition:** Align composite index column order directly to real `WHERE` / `ORDER BY` query access patterns.
- **C-4 Resilience:** Guarantee idempotent writes, optimistic/transactional concurrency safety, and zero-downtime reversible migrations.
- **C-5 Evidence Over Claims:** Justify every index, cascade rule, and constraint against documented queries and failure modes.

## Overrides & Progressive Disclosure

1. Check for an optional repository override file at `.specflow/overrides/db-schema.md` and apply its Purpose Gate preferences without relaxing Hard Gates.
2. Read `references/schema-hard-gates.md` before finalizing DDL to verify all constraint, monetary, indexing, idempotency, and migration gates.

## Prerequisites

1. Read `docs/specflow/02-prd.md` and `docs/specflow/03-architecture.md` in full.
2. Confirm the locked database engine (e.g., PostgreSQL, SQLite, MySQL).
3. If `03-architecture.md` explicitly specifies zero database (for example, a pure local CLI or static web app), document that decision concisely in `docs/specflow/05-db-schema.md` (or confirm skip) and hand off cleanly.

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Completion)
1. **Strict Normalization & Keys:** Normalize to 3NF+ unless denormalization is explicitly justified with a synchronization invariant. Define explicit primary keys (consistent UUIDv7 or monotonic `BIGINT`), foreign keys with deliberate `ON DELETE` / `ON UPDATE` semantics, and UTC `created_at` / `updated_at` timestamps.
2. **Integer Minor-Unit Money Rule:** Store all monetary values strictly as `BIGINT` integer minor units (cents) paired with `currency_code CHAR(3) NOT NULL CHECK (char_length(currency_code) = 3)`. **Never** use `FLOAT`, `REAL`, or `DOUBLE` for currency.
3. **Database-Layer `CHECK` & `UNIQUE` Constraints:** Enforce valid enum states, non-negative quantities/amounts, chronological ranges (`ends_at > starts_at`), and scoped uniqueness directly in DDL.
4. **Idempotency & Concurrency Controls:** Add scoped `UNIQUE` `idempotency_key` columns to every write-once mutation, billing, or webhook table, plus `version INTEGER NOT NULL DEFAULT 1` (or explicit row-locking rules) where concurrent edits occur.
5. **Query-Aligned Composite Indexes:** Order every composite index with equality columns first, followed by range/sort columns; document the exact query served by every index.
6. **Reversible Migration & Rollback Plan:** Every schema change must specify forward expand-and-contract steps, safe backfill behavior, and concrete rollback SQL.
7. **Secret & Production Safety:** Never inspect `.env`, `.env.*`, `*.pem`, or `*.key` credentials or run destructive shell/database commands autonomously.

### Purpose Gates (Tunable via `.specflow/overrides/db-schema.md`)
- Choose soft-delete (`deleted_at TIMESTAMPTZ`) vs. hard-delete retention policies per entity based on audit and privacy needs.
- Keep DDL dialect-authentic for the locked database engine.

## Required Output Artifact (`docs/specflow/05-db-schema.md`)

1. **Database Engine & Naming Conventions**
2. **Entity-Relationship Overview** (Mermaid `erDiagram` or normalized relation table)
3. **Table Definitions** (full DDL SQL with `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, and `CHECK` constraints)
4. **Query-to-Index Alignment Matrix** (Index Name, Table, Ordered Columns, Exact Query Pattern)
5. **Idempotency, Concurrency & Retention Contract**
6. **Reversible Migration & Rollback Playbook**

## Verification Before Finish Gate

Cross-check `docs/specflow/05-db-schema.md` against `references/schema-hard-gates.md`:
- Zero `FLOAT`/`DOUBLE` monetary columns exist anywhere in the DDL.
- Every foreign key has an explicit `ON DELETE` rule and supporting index where queried.
- Every composite index maps to a real query pattern in `02-prd.md`.
- Every migration step includes an explicit rollback procedure.

## Semi-Automatic Handoff

Summarize table count, enforced `CHECK` / integer-cent / idempotency constraints, and composite indexes, confirm the saved artifact path (`docs/specflow/05-db-schema.md`), and end with the deterministic Finish Gate and exact next command:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<list violated schema hard gates>)` if any gate remains unmet.)*

Next command:
- Claude Code: `/ui-system` (or `/build-slice` for API/headless projects)
- OpenAI Codex CLI: `$ui-system` (or `$build-slice`)
- Cursor / Universal: `@ui-system` (or `@build-slice`)
