# Laravel Eloquent schema preferences

- Write reversible Laravel migrations with explicit `up()` and `down()` methods.
  Use expand-and-contract steps for live data changes and document when a
  rollback requires restoring from a backup.
- Enforce relational integrity at the database layer using `foreignId(...)->constrained()`
  with explicit `cascadeOnDelete()` or `restrictOnDelete()` rules aligned to the
  locked data invariants; do not rely solely on Eloquent model events.
- Store monetary amounts as integer minor units (`bigInteger` or
  `unsignedBigInteger`, never `float` or `double`) with matching Eloquent casts
  and database `CHECK` constraints where the engine supports them.
- Define query-aligned composite indexes and unique idempotency keys in the
  migration files. Document `DB::transaction(...)` boundaries and row-locking
  behavior (`lockForUpdate()`) for concurrent multi-table writes.
- Preserve all canonical money, idempotency, concurrency, foreign-key, and
  reversible-migration Hard Gates.
