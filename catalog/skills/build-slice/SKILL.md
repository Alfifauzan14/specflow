---
name: build-slice
description: Implements strictly ONE unchecked atomic vertical slice from docs/specflow/04-tasks.md with strict typing, empty/loading/error handling, zero placeholder stubs, and passing automated tests before checking off the task. Do not use for implementing multiple phases at once, refactoring unrelated modules, or bypassing locked specs in docs/specflow/.
---

# 05 — Build Slice

Deliver exactly **one** unchecked vertical slice from `docs/specflow/04-tasks.md` from implementation through passing tests and build verification with zero spec drift.

## Anti-Slop Engineering Principles

- **C-1 Intentionality:** Touch only the files required by the active vertical slice—never pad diffs with unrequested features or cosmetic churn.
- **C-2 Functional Completeness:** Implement happy paths alongside mandatory empty, loading, error, and invalid-input handling—no half-wired stubs.
- **C-3 Content-Driven Composition:** Follow locked schemas, file names, CLI flags, exit codes, and UI tokens from `docs/specflow/` verbatim.
- **C-4 Resilience:** Validate untrusted inputs against traversal or injection, handle malformed configs without clobbering user data, and eliminate unhandled promise rejections.
- **C-5 Evidence Over Claims:** Run typecheck, build, sync-check (if present), and unit tests directly and verify exit code `0` before marking any task complete.

## Overrides & Prerequisites

1. Check for an optional repository override file at `.specflow/overrides/build-slice.md` and apply its Purpose Gate coding conventions without weakening Hard Gates.
2. Read `references/slice-execution-checklist.md` before editing files and again before checking off the completed slice.
3. Read root `AGENTS.md` and `docs/specflow/04-tasks.md` to select the next unchecked (`- [ ]`) task (or the specific task ID requested by the user).
4. Read all relevant locked specifications (`01-discovery.md`, `02-prd.md`, `03-architecture.md`, `05-db-schema.md`, `06-ui-system.md`) before writing code.

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Completion)
1. **Strictly One Unchecked Vertical Slice:** Implement exactly ONE unchecked task from `04-tasks.md` per invocation. Never bundle multiple slices or refactor unrelated modules.
2. **Strict Types & Zero Placeholders:** Enforce `strict: true`, zero `any`, zero unhandled promise rejections, and zero unresolved placeholder comments or stubbed functions.
3. **Mandatory Empty / Loading / Error Handling:** Every UI view, file reader, parser, or IO boundary implemented in the slice must explicitly handle empty, loading (where async), and error states.
4. **Passing Automated Test & Build Before Ticking Checkbox:** Add or update focused unit/integration tests covering the slice's happy path and failure cases, then execute the workspace build and test commands. Change `- [ ]` to `- [x]` in `04-tasks.md` **only after** every check exits `0`.
5. **Zero Spec Drift:** If a genuine contradiction or ambiguity appears between specs and the codebase, stop immediately with `GATE: OPEN` and ask the user instead of guessing.
6. **Secret & Destructive Command Safety:** Never read, log, or commit `.env`, `.env.*`, `*.pem`, or `*.key` files, and never execute destructive shell deletes or force-pushes.

### Purpose Gates (Tunable via `.specflow/overrides/build-slice.md`)
- Keep modules small, cohesive, and aligned with existing repository idioms and naming conventions.
- Prefer zero-dependency standard-library utilities over adding new packages unless locked in `03-architecture.md`.

## Vertical-Slice Execution Workflow

1. **Scope Lock:** Quote the exact task ID, scope, and Acceptance Criteria from `docs/specflow/04-tasks.md`.
2. **Implement Atomically:** Write the minimal complete production code covering happy path + empty/loading/error states and input validation.
3. **Test Thoroughly:** Add or update unit/E2E tests verifying the Acceptance Criteria and failure boundaries (use isolated temp directories for filesystem/CLI tests).
4. **Verify Locally:** Execute typecheck, sync-check, production build, and test runner yourself; fix every failure before proceeding.
5. **Update Task Tracker:** Check off the completed slice (`- [x]`) in `docs/specflow/04-tasks.md` once all commands pass with exit code `0`.

## Verification Before Finish Gate

Confirm before reporting completion:
- Diff touches only files required for the single selected slice and its tests.
- Zero `any`, zero unresolved placeholder stubs, and zero unhandled promise rejections exist.
- Build, sync-check (if applicable), and unit tests all exited `0` with concrete pass counts recorded.
- Exactly one task checkbox was updated in `docs/specflow/04-tasks.md`.

## Semi-Automatic Handoff

Summarize the completed vertical slice, list created/modified files with exact build and test pass counts, note the next unchecked task ID in `docs/specflow/04-tasks.md`, and end with the deterministic Finish Gate and exact next command:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<failing test, build error, or spec ambiguity>)` if any Hard Gate remains unsatisfied.)*

Next command:
- Unchecked slices remaining in `04-tasks.md`: `/build-slice` | `$build-slice` | `@build-slice`
- All implementation slices complete: `/security-audit` | `$security-audit` | `@security-audit`
