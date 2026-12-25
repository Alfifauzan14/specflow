---
name: change-spec
description: Propagates mid-project requirement changes safely across docs/specflow/01-discovery.md through 08-qa-checklist.md, reversible database migrations, tasks, and tests so locked specifications never drift from code. Do not use for initial greenfield discovery (use deep-discover), routine single-slice coding (use build-slice), or publishing releases directly.
---

# Companion — Change Spec (Anti Spec Drift)

Safely absorb mid-project requirement changes (feature removals, scope adjustments, auth/flow revisions, or data-model updates) without letting `docs/specflow/` drift behind the codebase.

## Anti-Slop Engineering Principles

- **C-1 Intentionality:** Every spec edit, migration step, and follow-up task must trace directly to the requested requirement change—zero unrelated churn.
- **C-2 Functional Completeness:** Propagate the change through every affected artifact (discovery, PRD, architecture, tasks, schema, UI, security, QA, and tests)—never patch only source code.
- **C-3 Content-Driven Composition:** Base the impact matrix strictly on existing files under `docs/specflow/` and the current codebase rather than generic assumptions.
- **C-4 Resilience:** Plan reversible database migrations (expand-and-contract) and explicit regression/cleanup tests so removing or changing a feature never corrupts live data.
- **C-5 Evidence Over Claims:** Cite exact file paths, sections updated, and follow-up slice IDs before declaring `GATE: PASS`.

## Overrides & Progressive Disclosure

1. Check for an optional repository override file at `.specflow/overrides/change-spec.md` and apply its Purpose Gate conventions without weakening Hard Gates.
2. Read `references/impact-propagation-checklist.md` before modifying any specification, migration plan, or task list.

## Prerequisites

1. Confirm `docs/specflow/01-discovery.md` exists (if not, direct the user to run `/deep-discover` first).
2. Read all existing artifacts in `docs/specflow/` plus root `AGENTS.md` to map the full blast radius of the requested change.

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Completion)
1. **Impact Audit Before Any Code Edit:** Inspect every existing artifact under `docs/specflow/` (`01-discovery.md`–`08-qa-checklist.md`) and root `AGENTS.md`, and produce a concrete Impact Matrix before editing or deleting any application code, routes, or schemas.
2. **Full Spec Synchronization (Zero Drift):** Update every affected specification in `docs/specflow/` so zero stale requirements remain. Mark any invalidated sections of `07-security-report.md` or `08-qa-checklist.md` as stale / requiring re-verification—never edit code while leaving outdated specs behind.
3. **Reversible Schema & Test Continuity:** When a requirement change alters or drops persisted tables, columns, or auth/access rules (e.g., removing a login/PIN screen or revising tax/rounding logic), document a reversible migration plan in `05-db-schema.md` (when present) and schedule explicit implementation + regression-test vertical slices in `04-tasks.md`.
4. **Explicit Spec Change Log Entry:** Append a dated `## Spec Change Log` entry (`CHG-NNN`: requested change, rationale, impacted docs, follow-up tasks) to `docs/specflow/01-discovery.md` so future sessions and teammates know why locked scope changed.
5. **Secret & Destructive Command Safety:** Never read `.env`, `.env.*`, `*.pem`, or `*.key` files, and never execute destructive shell deletes or force-pushes.

### Purpose Gates (Tunable via `.specflow/overrides/change-spec.md`)
- Keep change-control diffs tight and grouped into small, testable vertical slices in `04-tasks.md`.

## Change-Control Execution Workflow

1. **Clarify Delta:** Confirm the exact requirement being added, changed, or removed—and what must remain unchanged.
2. **Build Impact Matrix:** Walk all 8 artifacts in `references/impact-propagation-checklist.md` to classify each file as `UPDATE`, `INVALIDATED (re-run)`, or `NO IMPACT`.
3. **Synchronize Specs & Log Change:** Update every `UPDATE` artifact cleanly, append the `CHG-NNN` entry to `docs/specflow/01-discovery.md`, and record reversible migration + test tasks in `docs/specflow/04-tasks.md`.
4. **Handoff to Implementation:** Hand off the newly scheduled vertical slices to `/build-slice` (followed by `/security-audit` and `/verify-qa` whenever auth, data, or UI behavior changed).

## Verification Before Finish Gate

Confirm before reporting completion:
- Every impacted file in `docs/specflow/` is updated with zero contradictory requirements left behind.
- `docs/specflow/01-discovery.md` contains the new dated `CHG-NNN` entry under `## Spec Change Log`.
- Any schema or auth change has a reversible migration plan and concrete unchecked follow-up tasks (including tests) in `docs/specflow/04-tasks.md`.

## Semi-Automatic Handoff

Summarize the `CHG-NNN` change ID, list every updated or invalidated spec file, quote the new unchecked slice IDs added to `04-tasks.md`, and end with the deterministic Finish Gate and exact next command:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<unsynchronized spec, missing reversible migration, or unscheduled test update>)` if any Hard Gate remains unsatisfied.)*

Next command:
- Execute scheduled change slices: `/build-slice` | `$build-slice` | `@build-slice`
- Re-verify security & runtime QA after slices pass: `/security-audit` then `/verify-qa`
