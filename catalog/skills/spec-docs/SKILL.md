---
name: spec-docs
description: Converts docs/specflow/01-discovery.md into formal product requirements (02-prd.md), technical architecture with mandatory Architecture Decision Record trade-offs (03-architecture.md), atomic vertical-slice tasks with testable acceptance criteria (04-tasks.md), and root AGENTS.md. Do not use for running discovery interviews, writing application source code, or bypassing 01-discovery.md.
---

# 02 — Spec Docs

Compile locked discovery answers from `docs/specflow/01-discovery.md` into traceable, execution-ready specifications and repository-level agent rules.

## Anti-Slop Engineering Principles

- **C-1 Intentionality:** Every functional requirement and module boundary must trace directly to `01-discovery.md`—zero speculative scope.
- **C-2 Functional Completeness:** Specify exact CLI flags, API contracts, exit/status codes, error handling, and non-functional budgets.
- **C-3 Content-Driven Composition:** Document real workspace paths, concrete interfaces, and explicit trade-offs rather than generic architecture prose.
- **C-4 Resilience:** Translate every failure mode in `01-discovery.md` into an enforceable architectural control and threat mitigation.
- **C-5 Evidence Over Claims:** Inspect actual workspace files (`package.json`, directory layout, existing `AGENTS.md`) before writing paths or scripts.

## Overrides & Prerequisites

1. Check for an optional repository override file at `.specflow/overrides/spec-docs.md` and apply its Purpose Gate customizations without weakening Hard Gates.
2. Read `references/adr-and-slice-patterns.md` before drafting ADRs, vertical slices, or Acceptance Criteria.
3. Verify `docs/specflow/01-discovery.md` exists and read it completely. If absent, stop immediately with `GATE: OPEN` and direct the user to run `deep-discover`.
4. Inspect the current workspace root to match real directory names, package managers, and existing agent configs.

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Completion)
1. **Discovery Prerequisite:** Never draft PRD, architecture, or tasks without reading `docs/specflow/01-discovery.md`.
2. **Mandatory ADR Trade-Off Table:** `docs/specflow/03-architecture.md` MUST include an Architecture Decision Record (ADR) table comparing **Decision**, **Chosen Option**, **Rejected Alternatives**, and **Trade-Offs & Rationale**.
3. **Testable Acceptance Criteria per Slice:** Every task checkbox in `docs/specflow/04-tasks.md` MUST represent one atomic vertical slice paired with concrete, verifiable Acceptance Criteria (exact command, test assertion, or observable behavior).
4. **Non-Destructive `AGENTS.md` Merge:** Preserve any existing custom rules outside `<!-- specflow:start -->` and `<!-- specflow:end -->` byte-for-byte.
5. **Zero Unresolved Placeholders & Zero Code:** Write specifications and `AGENTS.md` only—do not write feature source code or leave unresolved stubs.
6. **Secret & Command Safety:** Never read `.env`, `.env.*`, `*.pem`, or `*.key` files, and never execute destructive shell or force-push commands.

### Purpose Gates (Tunable via `.specflow/overrides/spec-docs.md`)
- Size each vertical slice in `04-tasks.md` to complete cleanly in a single `build-slice` invocation.
- Keep all four artifacts crisp, scannable, and free of filler prose.

## Required Output Artifacts

### 1. `docs/specflow/02-prd.md` — Product Requirements Document
- Executive summary and measurable v1.0 KPIs
- Functional requirements mapped 1-to-1 to user journeys in `01-discovery.md`
- Exact command/API/UI behavior tables (synopsis, flags, validation rules, exit/HTTP status codes)
- Non-functional requirements (performance ceilings, accessibility, security, offline guarantees)
- Explicit out-of-scope boundaries matching `01-discovery.md`

### 2. `docs/specflow/03-architecture.md` — Technical Architecture
- Exact directory layout and package/module boundaries
- **Architecture Decision Record (ADR) Trade-Off Table** (Decision, Chosen Option, Rejected Alternatives, Trade-Offs & Rationale)
- Data flow, adapter contracts, and safe file/state merge algorithms
- Build, catalog-sync, test, and deployment pipeline
- Security threat model table mapping threats to concrete controls

### 3. `docs/specflow/04-tasks.md` — Atomic Vertical-Slice Plan
- Ordered phases containing atomic vertical-slice checkboxes (`- [ ] T1.1 ...`)
- Each slice explicitly states **Scope**, **Target Files**, and **Acceptance Criteria**
- Every phase ends with a mandatory verification command block

### 4. Root `AGENTS.md` (Non-Destructive Merge)
- Wrap SpecFlow repository contract inside `<!-- specflow:start -->` ... `<!-- specflow:end -->`
- Document locked stack, reading order (`docs/specflow/`), verification commands, and secret/release safety rules

## Verification Before Finish Gate

Confirm all four files exist on disk:
- `02-prd.md` traces every requirement back to `01-discovery.md`.
- `03-architecture.md` contains the mandatory ADR trade-off table and threat model.
- `04-tasks.md` gives every slice concrete testable Acceptance Criteria.
- `AGENTS.md` preserves pre-existing custom sections outside sentinel markers.

## Semi-Automatic Handoff

Summarize the core ADRs, total vertical slices created, and rules locked in `AGENTS.md`, list all four saved file paths, and end with the deterministic Finish Gate and exact next command:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<missing artifact, ADR table, or acceptance criteria>)` if any Hard Gate fails.)*

Next command:
- Projects with persistent database storage: `/db-schema` | `$db-schema` | `@db-schema`
- Projects with UI and no database: `/ui-system` | `$ui-system` | `@ui-system`
- Pure headless CLI/library: `/build-slice` | `$build-slice` | `@build-slice`
