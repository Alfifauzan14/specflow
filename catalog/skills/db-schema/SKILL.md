---
name: db-schema
description: Designs a normalized, production-grade database schema specification in docs/specflow/05-db-schema.md covering tables, primary and foreign keys, composite indexes, CHECK constraints, integer-cent money fields, idempotency keys, and migrations. Do not use for styling UI components, running production database queries, or coding before 02-prd.md is locked.
---

# 03 — DB Schema

Translate `docs/specflow/02-prd.md` and `docs/specflow/03-architecture.md` into a normalized, constraint-enforced database specification saved to `docs/specflow/05-db-schema.md`.

## Prerequisites

1. Read `docs/specflow/02-prd.md` and `docs/specflow/03-architecture.md` in full.
2. Confirm the target database engine (for example, PostgreSQL, SQLite, or MySQL) from `03-architecture.md`.
3. If the project explicitly has no database (such as a local CLI or static site), document that confirmation cleanly and hand off to `/ui-system` or `/build-slice`.

## Schema Engineering Standards

1. **Normalization & Keys:**
   - Normalize entities to at least 3NF unless a read-heavy denormalization is explicitly justified and synchronized.
   - Define consistent primary keys (UUIDv7 or monotonic `BIGINT`) and foreign keys with deliberate `ON DELETE` / `ON UPDATE` semantics (`RESTRICT`, `CASCADE`, or `SET NULL`).
   - Include UTC timestamps (`created_at`, `updated_at`) on every mutable entity.
2. **Database-Enforced Domain Invariants:**
   - Encode invariants directly in DDL using `NOT NULL`, `UNIQUE`, and `CHECK` constraints (valid enum states, non-negative quantities, chronological date windows).
   - **Integer-Cent Money Rule:** Store all monetary values as `BIGINT` integer minor units (cents) paired with an explicit `CHAR(3)` ISO-4217 `currency_code` column (`CHECK (char_length(currency_code) = 3)`). Never use `FLOAT`, `REAL`, or `DOUBLE` for financial amounts.
3. **Query-Driven Indexing:**
   - Map every high-frequency read path from `02-prd.md` to explicit single-column or composite indexes (equality predicates first, range/sort predicates second).
   - Justify every index and avoid redundant indexes that inflate write latency.
4. **Idempotency & Concurrency Controls:**
   - Require scoped `UNIQUE` `idempotency_key` columns on write-once financial, webhook, and mutation tables.
   - Specify optimistic concurrency tokens (`version INTEGER NOT NULL DEFAULT 1`) or explicit row-locking rules where concurrent writes collide.
5. **Migration & Rollback Playbook:**
   - Define safe forward migrations (expand-and-contract for breaking changes), backfill strategy, and concrete rollback SQL or recovery steps.

## Required Output Structure (`docs/specflow/05-db-schema.md`)

1. **Database Engine & Global Conventions**
2. **Entity-Relationship Summary** (Mermaid `erDiagram` or normalized relation matrix)
3. **Table Definitions** (DDL SQL, column semantics, `CHECK` and `UNIQUE` constraints)
4. **Index Justification Matrix** (Index Name, Columns, Supported Query Pattern)
5. **Idempotency, Concurrency & Retention Rules**
6. **Migration & Rollback Strategy**

## Semi-Automatic Handoff

After writing `docs/specflow/05-db-schema.md`:
1. Summarize total tables defined, key `CHECK` / integer-cent / idempotency invariants, and primary composite indexes.
2. Confirm the exact saved artifact path: `docs/specflow/05-db-schema.md`.
3. Prompt the user with the exact next command in the pipeline:
   - Claude Code: `/ui-system` (or `/build-slice` for headless/API-only projects)
   - OpenAI Codex CLI: `$ui-system` (or `$build-slice`)
   - Cursor / Universal: `@ui-system` (or `@build-slice`)
