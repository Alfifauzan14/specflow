# PostgreSQL schema preferences

- Write versioned PostgreSQL migrations with explicit forward and rollback
  steps. Plan expand-and-contract changes and backfills for existing data;
  document when rollback requires restoring data from a backup.
- Use PostgreSQL constraints and query-aligned indexes to enforce the locked
  schema invariants. Preserve the canonical money, idempotency, concurrency,
  foreign-key, and migration Hard Gates.
- Define queries in SQL for `sqlc` generation when the project uses `sqlc`.
  Bind values as parameters instead of interpolating untrusted input.
- Document transaction boundaries for multi-step writes, including the
  idempotency record, the business mutation, and any durable event record when
  applicable. Specify rollback on failure and how concurrent retries behave.
