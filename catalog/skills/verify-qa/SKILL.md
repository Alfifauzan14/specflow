---
name: verify-qa
description: Performs 1-to-1 QA traceability mapping every user journey, edge case, and non-functional requirement from docs/specflow/01-discovery.md and 02-prd.md to executed tests and build checks, recording real pass/fail counts in docs/specflow/08-qa-checklist.md. Do not use for implementing new features, altering locked specs, or publishing releases directly.
---

# 07 — Verify QA

Verify the implemented repository against every locked journey, edge case, and non-functional budget, writing reproducible pass/fail evidence to `docs/specflow/08-qa-checklist.md`.

## Anti-Slop Engineering Principles

- **C-1 Intentionality:** Every check in the QA report maps directly to a locked requirement or failure mode—zero vanity metrics.
- **C-2 Functional Completeness:** Cover happy paths, edge cases, failure recovery, exit codes, responsive layouts, and accessibility rules.
- **C-3 Content-Driven Composition:** Drive the traceability table directly from `docs/specflow/01-discovery.md` and `02-prd.md` so no edge case slips through untested.
- **C-4 Resilience:** Verify dry-run non-mutation, malformed-config preservation, offline execution, and graceful UI fallbacks.
- **C-5 Evidence Over Claims:** Execute every build, sync-check, and test command yourself and record exact exit codes and pass/fail counts—never claim a test passed without running it.

## Overrides & Progressive Disclosure

1. Check for an optional repository override file at `.specflow/overrides/verify-qa.md` and apply its Purpose Gate environment notes without weakening Hard Gates.
2. Read `references/edge-case-matrix.md` to structure the 1-to-1 traceability matrix and non-functional verification table.

## Prerequisites

1. Read `docs/specflow/01-discovery.md`, `docs/specflow/02-prd.md`, and `docs/specflow/04-tasks.md` in full.
2. Confirm all target implementation slices in `04-tasks.md` are checked off (or record the exact milestone under verification).

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Completion)
1. **1-to-1 Discovery Edge-Case Traceability:** Every single edge case and failure mode listed in `docs/specflow/01-discovery.md` MUST map explicitly to either an executed automated test (`file:test-name`) or a verified manual/browser check with recorded outcome.
2. **Real Executed Command Evidence:** Run the repository's catalog sync-check, typecheck, production build, and unit/E2E test commands directly. Record exact command strings, exit codes, and real `passed / failed / skipped` counts.
3. **Zero Unexplained Failures or Gaps:** Any failing test, non-zero build exit, or unverified discovery edge case MUST keep the finish gate at `GATE: OPEN`—never hide or skip failing assertions.
4. **Non-Functional Compliance Check:** Verify locked CLI constraints (offline behavior, exit codes `0`/`1`/`2`, `--dry-run`) and Web constraints (when present: `1440px`/`820px`/`390px` zero overflow, zero console errors, keyboard navigation, `prefers-reduced-motion`).
5. **Secret & Destructive Command Safety:** Never read `.env`, `.env.*`, `*.pem`, or `*.key` files, and never run destructive shell deletes or force-pushes during verification.

### Purpose Gates (Tunable via `.specflow/overrides/verify-qa.md`)
- Include reproducible commands so any maintainer or CI runner can re-verify the exact QA checklist in minutes.

## Required Output Artifact (`docs/specflow/08-qa-checklist.md`)

1. **QA Verdict Summary** (status, total checks executed, passed, failed, skipped)
2. **Automated Command Evidence Table** (Check, Exact Command, Exit Code, Exact Pass/Fail Output)
3. **1-to-1 Discovery Edge-Case Traceability Matrix** (Source Spec ID/Item, Verification Method / Test File, Observed Result, Status)
4. **Non-Functional & Responsive Verification Table**
5. **Open Defects & Blockers** (explicitly `None` when clean)

## Verification Before Finish Gate

Cross-check `docs/specflow/08-qa-checklist.md` against `references/edge-case-matrix.md`:
- Every edge case from `01-discovery.md` appears in the traceability matrix with concrete evidence.
- Every automated command recorded was actually executed in the current working tree.
- Zero `FAIL` or `GAP` entries remain if declaring `GATE: PASS`.

## Semi-Automatic Handoff

Report exact executed pass/fail counts across builds, unit/E2E tests, and 1-to-1 discovery edge cases, confirm the saved artifact path (`docs/specflow/08-qa-checklist.md`), and end with the deterministic Finish Gate and exact next command:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<list failing tests, build errors, or untested discovery edge cases>)` if any check failed.)*

Next command:
- If `GATE: OPEN`: resolve defects via `/build-slice` and re-run `/verify-qa`
- If `GATE: PASS`: invoke `/ship-release` manually when ready to prepare the release
