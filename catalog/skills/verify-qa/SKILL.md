---
name: verify-qa
description: Performs 1-to-1 QA traceability mapping every user journey, edge case, and non-functional requirement from docs/specflow/01-discovery.md and 02-prd.md to executed automated tests and live browser runtime verification, recording real pass/fail counts in docs/specflow/08-qa-checklist.md. Do not use for implementing new features, altering locked specs, or publishing releases directly.
---

# 07 — Verify QA

Verify the implemented repository against every locked journey, edge case, and non-functional budget using real runtime evidence (Anti Paper Compliance), writing reproducible results to `docs/specflow/08-qa-checklist.md`.

## Anti-Slop Engineering Principles

- **C-1 Intentionality:** Every check in the QA report maps directly to a locked requirement or real failure mode—zero vanity metrics.
- **C-2 Functional Completeness:** Cover happy paths, edge cases, rapid-interaction race conditions, failure recovery, responsive layouts, print/device flows, and accessibility rules.
- **C-3 Content-Driven Composition:** Drive the traceability table directly from `docs/specflow/01-discovery.md` and `02-prd.md` so no edge case slips through untested.
- **C-4 Resilience:** Verify malformed-input handling, offline/LAN non-HTTPS runtime behavior, concurrent state transitions, and graceful error fallbacks.
- **C-5 Evidence Over Claims:** Execute builds, automated tests, and live browser checks yourself and record exact exit codes, pass/fail counts, and observed runtime behavior—never rely on static code reading alone ("paper compliance").

## Overrides & Progressive Disclosure

1. Check for an optional repository override file at `.specflow/overrides/verify-qa.md` and apply its Purpose Gate environment notes without weakening Hard Gates.
2. Read `references/edge-case-matrix.md` to structure the 1-to-1 traceability matrix, live browser verification checklist, and surface-specific non-functional checks.

## Prerequisites

1. Read `docs/specflow/01-discovery.md`, `docs/specflow/02-prd.md`, and `docs/specflow/04-tasks.md` in full.
2. Confirm all target implementation slices in `04-tasks.md` are checked off (or record the exact milestone under verification).

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Completion)
1. **1-to-1 Discovery Edge-Case Traceability:** Every single user journey and edge case listed in `docs/specflow/01-discovery.md` MUST map individually to an executed automated test (`file:test-name`) or a verified live runtime/browser check with recorded outcome.
2. **Real Executed Command Evidence:** Run the repository's typecheck, production build, and unit/integration/E2E test commands directly. Record exact command strings, exit codes, and real `passed / failed / skipped` counts.
3. **Anti Paper Compliance — Live Browser Runtime Verification (Web/UI Surfaces):** Whenever the project includes a Web or browser-rendered UI, backend unit tests and static code inspection are **NOT sufficient**. You MUST verify the running app in a real browser (Playwright, browser tool, or headless Chromium):
   - Execute core interactive user journeys end-to-end and verify `0` uncaught exceptions, `0` console errors, and `0` unexpected `4xx`/`5xx` network errors.
   - Test rapid user interactions for race conditions (e.g., rapid date/filter switching, double-submit clicks, stale async responses).
   - Verify responsive layout (`1440px`, `820px`, `390px` zero horizontal overflow), keyboard navigation, and `prefers-reduced-motion`.
   - Verify environment-specific runtime surfaces when applicable: **non-HTTPS / LAN secure-context APIs** (e.g., `crypto.randomUUID()`, Clipboard API failing on `http://192.168.x.x`) and **`@media print` layouts** (receipts, invoices, reports).
   - **No Paper-Compliance Pass:** If a Web/UI app cannot be exercised in a live browser in the current environment, mark browser checks `GAP` and emit `GATE: OPEN (live browser runtime verification required)`.
4. **Zero Unexplained Failures or Gaps:** Any failing test, non-zero build exit, console/runtime error, or unverified discovery edge case MUST keep the finish gate at `GATE: OPEN`—never hide or skip failing assertions.
5. **Secret & Destructive Command Safety:** Never read `.env`, `.env.*`, `*.pem`, or `*.key` files, and never run destructive shell deletes or force-pushes during verification.

### Purpose Gates (Tunable via `.specflow/overrides/verify-qa.md`)
- Include reproducible commands and browser steps so any maintainer or CI runner can re-verify the exact QA checklist quickly.

## Required Output Artifact (`docs/specflow/08-qa-checklist.md`)

1. **QA Verdict Summary** (status, total checks executed, passed, failed, skipped, gaps)
2. **Automated Command Evidence Table** (Check, Exact Command, Exit Code, Exact Pass/Fail Output)
3. **1-to-1 Discovery Edge-Case Traceability Matrix** (Source Spec Item, Verification Method / Test or Browser Run, Observed Result, Status)
4. **Live Browser & Non-Functional Verification Table** (Runtime checks, responsive viewports, LAN/print/device edge cases where applicable)
5. **Open Defects & Blockers** (explicitly `None` when clean)

## Verification Before Finish Gate

Cross-check `docs/specflow/08-qa-checklist.md` against `references/edge-case-matrix.md`:
- Every edge case from `01-discovery.md` appears individually in the traceability matrix with concrete evidence.
- Every Web/UI surface was verified in a real running browser (not static reading alone).
- Zero `FAIL` or `GAP` entries remain if declaring `GATE: PASS`.

## Semi-Automatic Handoff

Report exact executed pass/fail counts across builds, automated tests, live browser runtime checks, and 1-to-1 discovery edge cases, confirm the saved artifact path (`docs/specflow/08-qa-checklist.md`), and end with the deterministic Finish Gate and exact next command:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<list failing tests, build errors, missing browser checks, or untested discovery edge cases>)` if any check failed.)*

Next command:
- If `GATE: OPEN`: resolve defects via `/build-slice` and re-run `/verify-qa`
- If `GATE: PASS`: invoke `/ship-release` manually when ready to prepare the release
