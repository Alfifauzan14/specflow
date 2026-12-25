# Change Spec — Impact Propagation & Continuity Checklist

Use this stack-agnostic checklist whenever a mid-project requirement changes so `docs/specflow/`, database migrations, and tests stay 100% synchronized.

---

## 1. 8-Artifact Impact Propagation Matrix

Inspect every existing artifact below and classify it as `UPDATE`, `INVALIDATED (re-run)`, or `NO IMPACT` before touching application code:

| Artifact | What to Check on a Requirement Change | Example Trigger |
| :--- | :--- | :--- |
| **`01-discovery.md`** | Actors/RBAC, user journeys, data invariants, edge cases, non-goals, plus new `CHG-NNN` entry in `## Spec Change Log` | Removing login/PIN flow updates Personas, Journey 1, and security boundary notes |
| **`02-prd.md`** | Functional requirements, acceptance criteria, API/CLI contracts, KPIs | Changing checkout tax rounding or removing an auth screen |
| **`03-architecture.md`** | Module boundaries, auth middleware, route map, ADR trade-offs | Dropping session middleware or adding an offline print service |
| **`04-tasks.md`** | Add concrete unchecked `[ ]` vertical slices for code changes, migrations, obsolete test cleanup, and new regression tests | `T-CHG-1`: remove PIN gate + add direct-entry browser test |
| **`05-db-schema.md`** | Tables, columns, foreign keys, `CHECK` constraints, indexes, and reversible migrations | Deprecating `pin_hash` or adding `receipt_number` column |
| **`06-ui-system.md`** | Screen hierarchy, navigation entry points, empty/loading/error states, print layouts | Default landing route changes from Login screen to Counter screen |
| **`07-security-report.md`** | Mark affected controls/findings stale (`NEEDS RE-AUDIT`) whenever auth, RBAC, input validation, or dependencies change | Removing auth requires re-verifying LAN/local access threat model |
| **`08-qa-checklist.md`** | Mark affected traceability rows stale (`NEEDS RE-VERIFY`) so obsolete checks are replaced and new flows are browser-tested | Updating Journey 1 traceability and live browser verification |
| **Root `AGENTS.md`** | Update repo-wide invariants only if stack constraints or non-negotiable rules changed | Adding a new mandatory build or lint check |

---

## 2. Reversible Data & Migration Safety Checklist

When a requirement change modifies or removes persisted data:
1. **No Silent Destructive Drops:** Never drop columns or tables with live data in one irreversible step without an explicit backup/export or expand-and-contract plan.
2. **Reversible Up/Down Scripts:** Pair every schema mutation with a tested down migration (or explicit restore procedure) in `05-db-schema.md`.
3. **Existing Rows & Defaults:** Specify exact handling for existing records (nullable transition, backfill script, or safe default) before making constraints non-null.

---

## 3. Test & QA Continuity Checklist

- **Obsolete Tests:** Explicitly list unit/integration/E2E tests that asserted removed behavior (e.g., login redirect tests) so they are cleanly deleted or rewritten in the follow-up slice rather than left skipped.
- **New Regression Coverage:** Schedule automated tests plus live browser verification (for Web/UI changes) covering the new default flow and edge cases.
- **Re-Run Upstream Gates:** Any change touching auth, permissions, data persistence, or user-facing flows requires re-running `/security-audit` and `/verify-qa` after `/build-slice` completes.

---

## 4. Spec Change Log Template (`docs/specflow/01-discovery.md`)

Append to `## Spec Change Log` in `docs/specflow/01-discovery.md`:

```markdown
### CHG-001 — <Short Change Title> (YYYY-MM-DD)
- **Requested Change:** <Exact scope added, modified, or removed>
- **Rationale:** <Why the requirement changed>
- **Impacted Specs:** `01-discovery.md`, `02-prd.md`, `04-tasks.md`, `06-ui-system.md`
- **Invalidated Reports:** `07-security-report.md` (re-audit), `08-qa-checklist.md` (re-verify)
- **Scheduled Slices:** `T-CHG-1`, `T-CHG-2`
```
