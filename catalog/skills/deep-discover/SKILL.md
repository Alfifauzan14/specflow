---
name: deep-discover
description: Conducts a structured, multi-round root-cause discovery interview to lock actors, RBAC, data invariants, idempotency, concurrency, offline/failure modes, and explicit non-goals in docs/specflow/01-discovery.md. Do not use for writing application source code, refactoring modules, or drafting PRD, schema, or UI specs directly.
---

# 01 — Deep Discover

Transform any raw product idea or feature prompt into a rigorous, ambiguity-free discovery specification saved to `docs/specflow/01-discovery.md`.

## Anti-Slop Engineering Principles

Apply all five invariants throughout discovery:
- **C-1 Intentionality:** Every question and locked decision must resolve a concrete structural risk—never ask filler questions.
- **C-2 Functional Completeness:** Cover every actor, primary journey, permission boundary, and error/empty/offline path before locking scope.
- **C-3 Content-Driven Composition:** Tailor questions to the actual product domain using `references/question-bank.md` instead of repeating generic checklists.
- **C-4 Resilience:** Force explicit mitigations for malformed configs, duplicate requests, partial failures, and concurrency collisions.
- **C-5 Evidence Over Claims:** Quote actual repository files or user answers when locking decisions—never invent unconfirmed assumptions.

## Overrides & Progressive Disclosure

1. Check for an optional repository override file at `.specflow/overrides/deep-discover.md`. If present, merge its Purpose Gate rules while keeping all Hard Gates non-negotiable.
2. Read `references/question-bank.md` on demand and pick only the highest-leverage categories matching the product domain.

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Completion)
1. **Zero Code Writing:** Never create, modify, or scaffold application source code, schemas, or UI components during discovery.
2. **Bounded Interactive Interview Cadence:** Ask **3 to 5 focused questions per round** with an opinionated senior recommended default for each question. Never dump a wall of 10+ questions at once.
   - **Prefer Interactive Multiple-Choice Tools:** Whenever your host environment provides an interactive question tool (e.g., `ask_question`, `AskUserQuestion`), use it with 2–4 concise choices per question and list the `(Recommended)` option first so discovery feels like a crisp wizard rather than a long essay form.
   - **Plain-Text Fallback:** When no interactive prompt tool is available, format each question with compact `A / B / C` options and mark `(Recommended)` so the user can answer quickly (e.g., `1A, 2B, 3A`).
3. **Complete Failure & Non-Goal Coverage:** Do not write `docs/specflow/01-discovery.md` until actors/RBAC, data invariants, idempotency/concurrency, failure/offline mitigations, and at least 3 explicit v1.0 non-goals are confirmed.
4. **Zero Unresolved Placeholders:** Every table cell and decision in `01-discovery.md` must contain a concrete locked choice—no deferred blanks or stubs.
5. **Secret & Command Safety:** Never inspect `.env`, `.env.*`, `*.pem`, or `*.key` files, and never execute destructive shell or git commands during discovery.

### Purpose Gates (Tunable via `.specflow/overrides/deep-discover.md`)
- Align personas and KPIs with real user workflows rather than hypothetical enterprise tiers.
- Keep `docs/specflow/01-discovery.md` concise, diffable, and readable by both humans and cross-agent tools (`CLAUDE.md`, `AGENTS.md`).

## Multi-Round Interview Protocol

### Round 1 — Root Problem, Actors & RBAC
- Clarify the structural failure mode this product eliminates and why ad-hoc workarounds fail.
- Lock every distinct user persona/role and their exact read/write/admin permission boundaries.
- Trace the primary end-to-end happy path from entry trigger to measurable terminal outcome.

### Round 2 — Data Invariants, Idempotency & Concurrency
- Lock uniqueness constraints, lifecycle state machines, and monetary/numeric precision rules (integer minor units for currency).
- Define idempotency behavior on duplicate submissions, retries, or repeated CLI runs.
- Define concurrency semantics (optimistic locking, row locking, or atomic file merges).

### Round 3 — Failure Modes, Offline Resilience & Security Boundaries
- Identify malformed-input, partial-write, offline/air-gapped, and latency failure scenarios with deterministic mitigations.
- Lock secret boundaries (`.env`, private keys, credentials) and actions requiring explicit human approval.

### Round 4 — Stack Lock & Explicit Non-Goals
- Confirm locked runtime, package manager, framework, and deployment constraints—including explicitly banned technologies.
- Lock explicit v1.0 non-goals to prevent scope drift during implementation.
- Present a compact summary of all locked decisions and obtain explicit confirmation before writing `docs/specflow/01-discovery.md`.

## Required Output Artifact (`docs/specflow/01-discovery.md`)

Write crisp Markdown containing:
1. **Problem Statement & Root Cause Analysis**
2. **Target Audience, Personas & RBAC Matrix** (Persona, Permissions, Primary Pain Point, SpecFlow Solution)
3. **Locked Product Decisions** (Decision Area, Locked Specification, Rationale)
4. **End-to-End User Journeys** (numbered deterministic steps)
5. **Data Invariants, Idempotency & Concurrency Rules**
6. **Edge Cases & Failure Modes** (Edge Case, Risk, Locked Mitigation)
7. **Explicit Non-Goals (v1.0)**

## Verification Before Finish Gate

Confirm before concluding:
- Zero application code files were written or modified.
- `docs/specflow/01-discovery.md` exists on disk with all 7 required sections populated.
- Every edge case has a concrete, testable mitigation that `verify-qa` can later trace 1-to-1.

## Semi-Automatic Handoff

Summarize the locked decisions, primary journeys, and top failure mitigations, confirm the saved path (`docs/specflow/01-discovery.md`), and end with the deterministic Finish Gate and exact next command:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<list exact unresolved questions or missing sections>)` if any Hard Gate remains unsatisfied.)*

Next command:
- Claude Code: `/spec-docs`
- OpenAI Codex CLI: `$spec-docs`
- Cursor / Universal: `@spec-docs`
