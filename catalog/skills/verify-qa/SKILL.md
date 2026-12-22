---
name: verify-qa
description: Maps every happy path, edge case, and non-functional requirement from docs/specflow/01-discovery.md and 02-prd.md to automated test runs and build checks, writing exact pass/fail evidence to docs/specflow/08-qa-checklist.md. Do not use for implementing new features, altering locked specs, or publishing releases directly.
---

# 07 — Verify QA

Verify the implemented codebase against every locked user journey, edge case, and non-functional requirement, and save reproducible evidence in `docs/specflow/08-qa-checklist.md`.

## Prerequisites

1. Read `docs/specflow/01-discovery.md`, `docs/specflow/02-prd.md`, and `docs/specflow/04-tasks.md`.
2. Verify all planned implementation tasks for the target release milestone are completed.

## Verification Execution Protocol

1. **Run Real Automated Checks:**
   - Execute the repository's catalog sync-check, typecheck, production builds, and unit/E2E test suites directly.
   - Record exact commands, exit codes, and pass/fail counts—never extrapolate or assume results.
2. **Discovery Edge-Case Traceability:**
   - Map every user journey and failure mode from `docs/specflow/01-discovery.md` to a concrete passing test or explicit verification check.
   - Mark any uncovered requirement transparently as `GAP` or `FAIL`.
3. **Non-Functional Verification:**
   - **CLI:** Verify exit codes (`0`, `1`, `2`), `--dry-run` non-mutation, offline behavior, malformed config recovery, and `doctor` checks.
   - **Web (when applicable):** Verify `375px` mobile and `1440px` desktop responsive layout with zero horizontal overflow, keyboard accessibility (`1–4`, `Space`, `Escape`), `prefers-reduced-motion` support, and visual constitution compliance (zero gradients, zero rounded pill badges).
4. **Workspace Hygiene Check:**
   - Confirm generated gitignored folders are not tracked and production builds emit zero blocking warnings or errors.

## Required Output Structure (`docs/specflow/08-qa-checklist.md`)

1. **QA Verdict Summary** (`PASS` or `FAIL`, total checks executed, passed, failed, skipped)
2. **Automated Command Evidence** (table: Check, Command, Exit Code, Exact Pass/Fail Output)
3. **Journey & Edge-Case Traceability Matrix** (Spec Source, Requirement / Edge Case, Verification Evidence, Status)
4. **Open Defects & Follow-Up Actions** (empty if clean)

## Semi-Automatic Handoff

After writing `docs/specflow/08-qa-checklist.md`:
1. Summarize exact pass/fail counts across build verification, automated test suites, and discovery edge cases.
2. Confirm the exact saved artifact path: `docs/specflow/08-qa-checklist.md`.
3. Prompt the user with the exact next command in the pipeline:
   - If any check failed: fix via `/build-slice` and re-run `/verify-qa`.
   - If all checks passed: invoke `/ship-release` manually when ready to draft release notes and prepare the release checklist.
