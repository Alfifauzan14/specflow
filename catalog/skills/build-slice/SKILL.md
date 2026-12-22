---
name: build-slice
description: Implements strictly ONE unchecked atomic vertical slice from docs/specflow/04-tasks.md with strict typing, automated tests, and build verification before checking off the task. Do not use for implementing multiple phases at once, refactoring unrelated modules, or bypassing locked specs in docs/specflow/.
---

# 05 — Build Slice

Deliver exactly **one** unchecked vertical slice from `docs/specflow/04-tasks.md` from implementation through passing tests and build verification.

## Prerequisites

1. Read root `AGENTS.md` and `docs/specflow/04-tasks.md` to locate the next unchecked (`- [ ]`) task (or the exact task ID named by the user).
2. Read every relevant section of `01-discovery.md`, `02-prd.md`, `03-architecture.md`, `05-db-schema.md`, and `06-ui-system.md` before modifying any file.

## Strict Vertical-Slice Discipline

1. **Strictly One Slice:** Implement only the single selected task. Never bundle unrelated tasks, introduce unrequested features, or refactor untouched modules outside the slice boundary.
2. **Zero Spec Drift:** Follow locked file paths, CLI flags, exit codes, schemas, error behaviors, and design tokens verbatim. If you uncover a genuine ambiguity or spec conflict, pause and ask the user instead of guessing.
3. **Production Engineering Hygiene:**
   - Enforce strict types (`strict: true`, zero `any`, explicit error handling, zero unhandled promise rejections).
   - Validate untrusted external inputs and file paths against traversal, injection, and malformed-config crashes.
   - Adhere strictly to repository language, dependency, and offline/network constraints.
4. **Automated Tests & Real Verification:**
   - Write or update unit and/or E2E tests covering both the primary happy path and failure edge cases for this slice.
   - Run the workspace sync-check, lint/typecheck, production build, and test suite yourself. Fix every error before concluding.
5. **Honest Checkbox Updates:**
   - Change `- [ ]` to `- [x]` in `docs/specflow/04-tasks.md` **only after** all required checks and tests pass with exit code `0`.

## Pre-Completion Verification Gate

- [ ] Implementation strictly matches the single selected task in `docs/specflow/04-tasks.md`
- [ ] Typecheck, sync-check (if applicable), and production build exit `0`
- [ ] All unit/integration tests pass with zero skipped assertions
- [ ] Working tree contains no stray debug files or unintended edits

## Semi-Automatic Handoff

After verifying the slice and ticking its checkbox in `docs/specflow/04-tasks.md`:
1. Summarize the completed vertical slice, list created/modified files, and report exact build and test pass results.
2. Confirm the updated tracking artifact: `docs/specflow/04-tasks.md` (and note the next unchecked task ID).
3. Prompt the user with the exact next command in the pipeline:
   - If unchecked implementation slices remain: `/build-slice` (`$build-slice` / `@build-slice`)
   - If all implementation slices are complete: `/security-audit` (`$security-audit` / `@security-audit`)
