---
name: deep-discover
description: Conducts a structured, multi-round root-cause discovery interview to lock actors, user journeys, data rules, idempotency, failure modes, security boundaries, and explicit non-goals in docs/specflow/01-discovery.md. Do not use for writing application source code, refactoring modules, or drafting architecture and database files directly.
---

# 01 — Deep Discover

Transform any raw product idea or feature prompt into a rigorous, version-controlled discovery specification saved to `docs/specflow/01-discovery.md`.

## Non-Negotiable Rules

1. **Zero Premature Coding:** Never write application source code, boilerplate, or migrations during discovery.
2. **Multi-Round Interview Cadence:** Ask **3 to 5 focused questions per round** until all critical ambiguities are resolved. Never dump an overwhelming wall of questions in a single turn.
3. **Recommended Defaults Always:** Provide an opinionated, senior-level recommended default for every question so the user can approve quickly or override deliberately.
4. **Use the Domain Question Bank:** Read `references/question-bank.md` and select only the categories relevant to the project (auth, roles, data integrity, idempotency, offline/failure modes, security boundaries, non-goals).
5. **Lock Concrete Decisions:** Record explicit specifications, trade-offs, and failure mitigations rather than vague aspirations.

## Multi-Round Interview Protocol

### Round 1 — Problem Root Cause, Actors & Primary Journey
- Identify the structural root problem and why existing tools or workflows fail.
- Define all user personas/roles and their exact permission boundaries.
- Walk through the end-to-end happy path from entry trigger to verifiable outcome.

### Round 2 — Data Integrity, Idempotency & Failure Modes
- Lock domain invariants (uniqueness, monetary precision in integer minor units, state-machine transitions, concurrency controls, and idempotency keys).
- Identify top edge cases and failure modes (malformed configs, partial writes, duplicate submissions, offline/air-gapped execution, permission violations) with deterministic mitigations.
- Confirm runtime, latency, and security constraints.

### Round 3 — Scope Lock & Explicit Non-Goals
- Confirm locked toolchain, deployment surface, and open-source or compliance requirements.
- Explicitly list v1.0 non-goals to eliminate scope creep during implementation.
- Present a concise decision summary and ask the user to confirm before writing `docs/specflow/01-discovery.md`.

## Required Output Structure (`docs/specflow/01-discovery.md`)

1. **Problem Statement & Root Cause Analysis**
2. **Target Audience & Personas** (table: Persona, Profile, Primary Pain Point, Solution)
3. **Locked Product Decisions** (table: Decision Area, Locked Specification, Rationale)
4. **End-to-End User Journeys** (numbered concrete flows)
5. **Edge Cases & Failure Modes** (table: Edge Case, Risk, Locked Mitigation)
6. **Explicit Non-Goals (v1.0)**

## Semi-Automatic Handoff

After writing `docs/specflow/01-discovery.md`:
1. Summarize the locked product decisions, user roles, and edge-case mitigations in concise bullets.
2. Confirm the exact saved artifact path: `docs/specflow/01-discovery.md`.
3. Prompt the user with the exact next command in the pipeline:
   - Claude Code: `/spec-docs`
   - OpenAI Codex CLI: `$spec-docs`
   - Cursor / Universal: `@spec-docs`
