# DB Schema — Hard Gate Verification Checklist

Audit every DDL block in `docs/specflow/05-db-schema.md` against these concrete engineering rules before declaring `GATE: PASS`.

---

## 1. Key & Normalization Integrity
- **Primary Key Consistency:** Every table uses one uniform primary key strategy (`UUID` v7 or `BIGINT GENERATED ALWAYS AS IDENTITY`). Never mix arbitrary string slugs as primary keys unless immutable by domain contract.
- **Foreign Key Cascade Discipline:** Every `REFERENCES` clause explicitly declares `ON DELETE RESTRICT`, `ON DELETE CASCADE`, or `ON DELETE SET NULL`. Financial ledger and audit tables MUST use `ON DELETE RESTRICT`.
- **UTC Timestamps:** Store timestamps as UTC (`TIMESTAMPTZ` in PostgreSQL; ISO-8601 UTC `TEXT` or epoch `INTEGER` in SQLite). Never store naive local timestamps.

## 2. Monetary & Numeric Precision (Zero Floating Point)
- **Banned Types for Money:** `FLOAT`, `FLOAT4`, `FLOAT8`, `REAL`, `DOUBLE`, `DOUBLE PRECISION`.
- **Required Pattern:**
  ```sql
  amount_minor BIGINT NOT NULL CHECK (amount_minor >= 0),
  currency_code CHAR(3) NOT NULL CHECK (char_length(currency_code) = 3 AND currency_code = UPPER(currency_code))
  ```
- **Signed Ledger Deltas:** When negative adjustments (refunds, debits) are valid, omit `>= 0` and enforce `CHECK (amount_minor <> 0)` plus explicit `entry_type CHECK (entry_type IN ('debit', 'credit'))`.

## 3. Domain `CHECK` & `UNIQUE` Constraints
- Enum-like text columns enforce an explicit `CHECK (status IN (...))` allowlist.
- Non-empty identifiers enforce `CHECK (char_length(trim(col)) > 0)`.
- Interval columns enforce `CHECK (ends_at IS NULL OR ends_at > starts_at)`.
- Soft-deleted unique records use partial unique indexes (`WHERE deleted_at IS NULL`) when re-creation of an archived key is permitted.

## 4. Query-Aligned Composite Indexing
- **Equality-Prefix Rule:** Order composite index columns as `(equality_col_1, equality_col_2, range_or_sort_col)`.
- **Foreign Key Coverage:** Index foreign key columns on child tables whenever parent lookups or cascading deletes query them.
- **No Redundant Prefix Indexes:** Do not create `(tenant_id)` if `(tenant_id, created_at DESC)` already serves tenant-only equality predicates cleanly.
- **Cardinality Discipline:** Avoid standalone B-tree indexes on low-cardinality booleans unless paired as a partial index (`WHERE status = 'pending'`).

## 5. Idempotency & Concurrency Pattern Table

| Scenario | Required Schema Control | Behavior on Collision |
| :--- | :--- | :--- |
| Payment / Order / Webhook write | `UNIQUE (tenant_id, idempotency_key)` | Return prior persisted result safely; zero duplicate rows |
| Concurrent entity update | `version INTEGER NOT NULL DEFAULT 1` | `UPDATE ... WHERE id = $1 AND version = $2` -> `0` rows signals conflict (`409`) |
| Inventory / Balance deduction | `CHECK (balance_minor >= 0)` + `SELECT ... FOR UPDATE` | Transaction rejects overdraft atomically |

## 6. Reversible Migration & Rollback Rubric
1. **Expand Phase:** Add nullable columns or new tables first so old application instances remain compatible.
2. **Backfill Phase:** Populate new columns in bounded batches to avoid table-wide locks.
3. **Contract Phase:** Apply `NOT NULL` / drop legacy columns only after application traffic exclusively reads/writes the new shape.
4. **Rollback Contract:** Document exact reversible `DOWN` SQL (or explicit forward-fix restoration steps if destructive drops occur in a separate release).
