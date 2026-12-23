# Build Slice — Execution & Verification Checklist

Consult this checklist before editing files and again before checking off a task in `docs/specflow/04-tasks.md`.

---

## 1. Pre-Edit Scope Lock

1. Confirm **exactly one** unchecked (`- [ ]`) task is selected from `docs/specflow/04-tasks.md`.
2. Verify all locked upstream specs (`01-discovery.md`, `02-prd.md`, `03-architecture.md`, plus `05-db-schema.md` / `06-ui-system.md` when applicable) and optional `.specflow/overrides/build-slice.md` have been read.
3. List exact target files before editing. If a needed change lies outside the selected slice, stop and report `GATE: OPEN` instead of silently refactoring unrelated modules.

---

## 2. Mandatory State & Boundary Handling Matrix

Every production boundary touched in the slice must explicitly handle all applicable states:

| Surface Type | Empty State | Loading / Async State | Invalid Input State | Failure / IO State |
| :--- | :--- | :--- | :--- | :--- |
| **CLI Command / Parser** | Print concise guidance and exit cleanly (`0` or documented code) | Deterministic synchronous or awaited async flow; zero dangling promises | Validate against strict allowlist (`^[a-z0-9-]+$`, schema); reject with actionable message and exit `1` | Catch `ENOENT` / parse errors cleanly; never clobber existing user configs |
| **API / Service Handler** | Return empty collection (`[]`) with `200`, never `null` crash | Enforce request timeouts and propagate cancellation context | Return explicit `400` / `422` validation errors without leaking stack traces | Roll back partial writes; map unexpected errors to safe `500` responses |
| **UI View / Component** | Render clear empty-state copy and primary recovery action | Show stable non-shifting skeleton or loading indicator | Display inline field error tied to input with accessible contrast | Show explicit error banner with retry path; never blank screen |

---

## 3. Code Hygiene & Security Gate

- **Strict Typing:** `strict: true`, zero `any`, zero unsafe non-null assertions without runtime guards.
- **No Unhandled Rejections:** Every `async` entry point and promise chain handles rejection paths explicitly.
- **Input Allowlisting:** Normalize and verify resolved paths stay inside the expected root directory when accepting user-supplied identifiers or filenames.
- **Zero Secrets & Zero Stubs:** Never inspect, log, or embed `.env`, `.env.*`, `*.pem`, or `*.key` values; leave zero unimplemented stubs or placeholder markers.
- **Minimal Dependencies:** Do not add new runtime packages unless locked in `docs/specflow/03-architecture.md`.

---

## 4. Test & Checkbox Sign-Off Rules

1. Add or update focused unit/integration tests covering both the **happy path** and at least one **failure / boundary case** (using isolated temp directories for filesystem/CLI tests).
2. Run the repository's full verification gate (`sync:check` if applicable, typecheck, build, unit/E2E tests) and confirm every command exits `0`.
3. Inspect `git diff --stat` to confirm only files belonging to the single slice and its tests were modified.
4. Only after all checks pass, update `- [ ]` to `- [x]` for that single task in `docs/specflow/04-tasks.md` and emit `GATE: PASS`.
