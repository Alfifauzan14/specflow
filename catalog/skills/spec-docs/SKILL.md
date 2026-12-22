---
name: spec-docs
description: Converts locked discovery decisions in docs/specflow/01-discovery.md into formal product requirements (02-prd.md), technical architecture (03-architecture.md), atomic vertical-slice tasks (04-tasks.md), and root AGENTS.md. Do not use for running initial discovery interviews, writing application source code, or skipping 01-discovery.md.
---

# 02 — Spec Docs

Transform `docs/specflow/01-discovery.md` into complete, traceable engineering specifications and repository-level agent rules before any implementation begins.

## Prerequisites

1. Verify `docs/specflow/01-discovery.md` exists and read it completely.
2. If `01-discovery.md` is missing, stop immediately and instruct the user to run `/deep-discover` (`$deep-discover` / `@deep-discover`) first.
3. Inspect the existing repository layout (`package.json`, directory structure, existing `AGENTS.md` or `CLAUDE.md`) so the architecture and task plan align with actual workspace state.

## Required Output Artifacts

Create or update the following four artifacts with zero speculative scope creep:

1. **`docs/specflow/02-prd.md` — Product Requirements Document**
   - Executive summary and measurable v1.0 KPIs
   - Functional requirements mapped directly to journeys and decisions in `01-discovery.md`
   - Exact command, API, or UI behavior tables, flags, and exit/status codes
   - Non-functional requirements (performance, accessibility, security, offline/error handling)
   - Explicit v1.0 out-of-scope list matching `01-discovery.md`

2. **`docs/specflow/03-architecture.md` — Technical Architecture**
   - Exact directory layout and workspace/module boundaries
   - Data flow, adapter contracts, and state/file merging algorithms
   - Build, sync, test, and deployment pipeline specification
   - Security threat model table mapping threats to concrete mitigations

3. **`docs/specflow/04-tasks.md` — Atomic Vertical-Slice Task Plan**
   - Phased task breakdown using Markdown checkboxes (`- [ ] T1.1 ...`)
   - Every task must represent one small, independently verifiable vertical slice suitable for a single `/build-slice` run
   - Every phase must end with explicit build and test verification criteria

4. **Root `AGENTS.md` (Non-Destructive Merge)**
   - Wrap SpecFlow rules inside `<!-- specflow:start -->` and `<!-- specflow:end -->` markers
   - Preserve any pre-existing custom user sections outside those markers byte-for-byte
   - Document locked stack constraints, spec reading order, verification gates, and secret/release safety rules

## Quality & Traceability Rules

- Every requirement in `02-prd.md` must trace back to `01-discovery.md`.
- Never invent unrequested frameworks, databases, or SaaS integrations.
- Keep all specifications concise, unambiguous, and immediately executable by any coding agent.

## Semi-Automatic Handoff

After writing `02-prd.md`, `03-architecture.md`, `04-tasks.md`, and `AGENTS.md`:
1. Summarize the core architecture choices, total vertical slices planned in `04-tasks.md`, and workspace rules locked in `AGENTS.md`.
2. List all saved file paths: `docs/specflow/02-prd.md`, `docs/specflow/03-architecture.md`, `docs/specflow/04-tasks.md`, and `AGENTS.md`.
3. Prompt the user with the exact next command in the pipeline:
   - If the project persists structured database tables: `/db-schema` (`$db-schema` / `@db-schema`)
   - If the project has a user interface without a database: `/ui-system` (`$ui-system` / `@ui-system`)
   - If headless CLI or library without DB or UI: `/build-slice` (`$build-slice` / `@build-slice`)
