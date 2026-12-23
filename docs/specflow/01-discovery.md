# 01 — Discovery Brief & Locked Product Decisions

**Project:** SpecFlow (`alfifauzan14/specflow`)\
**Version:** 1.0 (Production Baseline)\
**Maintainer:** Alfi Fauzan (`@alfifauzan14`)\
**License:** MIT License (OSI-Approved)\
**Primary Language:** Full English (Repository, Skills, CLI, Public Web Showcase)

---

## 1. Problem Statement & Root Cause Analysis

AI coding agents (Claude Code, OpenAI Codex CLI, Cursor, Windsurf, Google Antigravity) can generate thousands of lines of code in minutes, yet real-world software built through unstructured prompting ("blind vibecoding") fails consistently for five structural reasons:

1. **Premature Implementation:** Agents jump straight from a one-sentence prompt into writing UI and API code before locking data models, edge cases, failure states, or access control rules.
2. **Session Context Drift:** Decisions made in chat are lost when sessions compact or switch between agents (e.g., planning in Claude Code, implementing in Codex CLI or Cursor).
3. **Fragmented Agent Configs:** Teams duplicate instructions across `CLAUDE.md`, `AGENTS.md`, `.claude/skills/`, and `.agents/skills/`, causing rule drift and conflicting behavior.
4. **Unsafe Defaults:** Agents frequently inspect `.env` secrets, modify production configs without confirmation, or auto-run release/push commands without human gates.
5. **No Verification Loop:** Generated code rarely gets audited in an isolated security context or verified against the original edge cases before release.

### Core Solution: SpecFlow

**SpecFlow** is an open-source, spec-driven 8-skill pipeline and interactive CLI (`npx @alfifauzan/specflow init`) that transforms any raw product idea into persistent, version-controlled Markdown specifications inside `docs/specflow/` before a single feature slice is coded—and deploys cleanly across Claude Code (`/`), OpenAI Codex CLI (`$`), and universal `AGENTS.md` / `.agents/skills/` agents (`@`) from one canonical catalog.

---

## 2. Target Audience & Personas

| Persona | Profile | Primary Pain Point | How SpecFlow Solves It |
| :--- | :--- | :--- | :--- |
| **Solo Indie Builder** | Ships SaaS, web apps, mobile apps, or tools using Claude Code / Codex / Cursor. | Wastes tokens fixing broken assumptions and missing edge cases mid-build. | Runs `/deep-discover` → `/spec-docs` → `/db-schema` before coding; every slice follows locked specs. |
| **Student & Junior Dev** | Learning full-stack architecture and building portfolio/competition projects. | Struggles to design clean database schemas, security boundaries, and QA plans. | Guided multi-round interviews with recommended defaults teach and enforce senior engineering rigor. |
| **Open-Source Maintainer** | Maintains public repos and accepts AI-assisted PRs from contributors. | Inconsistent contributor code, missing tests, leaked `.env` rules, and noisy diffs. | Commits `AGENTS.md` + `docs/specflow/` + `specflow doctor` in CI so every contributor's agent obeys repo rules. |
| **Small Engineering Team** | 2–10 devs mixing Claude Code, Codex CLI, and Cursor on the same codebase. | Duplicate `.claude/` and `.agents/` instructions drift out of sync every sprint. | Single canonical skill catalog + `CLAUDE.md` importing `@AGENTS.md` guarantees zero drift. |

---

## 3. Locked Product Decisions

| Decision Area | Locked Specification | Rationale |
| :--- | :--- | :--- |
| **Project Name & Repo** | `specflow` (`github.com/alfifauzan14/specflow`) | Short, memorable, instantly communicates spec-driven workflow. |
| **CLI Package Name** | `@alfifauzan/specflow` (`npx @alfifauzan/specflow init`, bin `specflow`) | Zero global install friction; avoids npm name similarity conflicts while preserving the `specflow` binary. |
| **Repository Language** | Full English (with optional localized quickstart guides under `docs/i18n/`) | Keeps core code, CLI output, canonical skills, and web UI consistent for global developer teams. |
| **Core Skill Pipeline** | 8 Skills: `deep-discover`, `spec-docs`, `db-schema`, `ui-system`, `build-slice`, `security-audit`, `verify-qa`, `ship-release` | Covers the complete SDLC from root-cause discovery to manual release gate. |
| **Discovery Style** | Multi-round root-cause interview (3–5 focused questions per round with recommended defaults) | Deep enough to catch every edge case without overwhelming the developer in one wall of questions. |
| **Skill Chaining** | Semi-automatic handoff: each skill saves its file to `docs/specflow/`, summarizes decisions, and prompts the exact next command. | Keeps human-in-the-loop control while making the pipeline effortless to follow. |
| **Agent Invocation** | Native triggers everywhere: `/` (Claude Code), `$` (Codex CLI), `@` (Cursor, Windsurf, Antigravity, ChatGPT). | Matches how developers invoke skills natively (e.g., `/deep-discover`, `$db-schema`, `@security-audit`). |
| **Persistent Spec Folder** | `docs/specflow/` (`01-discovery.md` through `08-qa-checklist.md`) | Plain Markdown in git—searchable, diffable, and readable by any human or AI agent. |
| **Security Guardrails** | Opt-in safe defaults in `npx @alfifauzan/specflow init`: `.claude/settings.json` secret read deny rules + `.codex/config.toml` `workspace-write` sandbox + `context: fork` on `security-audit` + `disable-model-invocation: true` on `ship-release`. | Protects developer machines and secrets without ever silently overwriting existing user configs. |
| **Web Showcase Stack** | React + Vite + Tailwind CSS + Three.js, deployed statically on Cloudflare Pages. | Zero backend cost, global edge CDN, interactive 3D hardware aesthetic inspired by `openbot.run`. |
| **Open-Source License** | MIT License | Most permissive OSI-approved license; maximizes enterprise and contributor adoption without friction. |

---

## 4. End-to-End User Journeys

### Journey A: First-Time Setup (`npx @alfifauzan/specflow init`)

1. Developer runs `npx @alfifauzan/specflow init` in any existing or empty git repository.
2. CLI detects project stack (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, etc.) and existing agent files (`CLAUDE.md`, `AGENTS.md`, `.claude/`, `.codex/`).
3. Interactive `@clack/prompts` wizard asks:
   * Which agents to configure (`Claude Code`, `OpenAI Codex CLI`, `Cursor / Antigravity / Universal`)
   * Which skills to install (All 8 Core Skills recommended, or custom pick)
   * Whether to enable Safe Security Guardrails (recommended Yes)
4. CLI safely creates/merges files without overwriting user rules, prints a crisp summary table, and shows the exact first command (`/deep-discover` or `$deep-discover`).

### Journey B: Building a Feature from Scratch with SpecFlow

1. **Discover:** Developer runs `/deep-discover`. Agent interviews across multiple rounds until flows, roles, data constraints, failure modes, and non-goals are locked in `docs/specflow/01-discovery.md`.
2. **Specify:** Developer runs `/spec-docs`. Agent generates `02-prd.md`, `03-architecture.md`, `04-tasks.md`, and updates root `AGENTS.md`.
3. **Model:** Developer runs `/db-schema` → `05-db-schema.md` (tables, relations, indexes, CHECK constraints, migrations).
4. **Design:** Developer runs `/ui-system` → `06-ui-system.md` (color tokens, typography, screen hierarchy, empty/loading/error states).
5. **Build:** Developer runs `/build-slice` repeatedly—completing one atomic vertical slice from `04-tasks.md` at a time with tests.
6. **Audit:** Developer runs `/security-audit` (isolated `context: fork`) → `07-security-report.md`.
7. **Verify:** Developer runs `/verify-qa` → `08-qa-checklist.md` verifying happy paths and discovery edge cases.
8. **Release:** Developer manually invokes `/ship-release` → drafts `CHANGELOG.md` and release checklist without auto-pushing.

---

## 5. Edge Cases & Failure Modes (Locked Mitigations)

| Edge Case | Risk | Locked Mitigation |
| :--- | :--- | :--- |
| **Existing `CLAUDE.md` or `AGENTS.md`** | Overwriting custom team rules destroys developer trust. | Safe-merge engine detects existing files, appends a clearly delimited `<!-- specflow:start -->` block or prompts before modifying. |
| **Malformed `.claude/settings.json`** | JSON parse crash aborts `init`. | Validate JSON before merge; if invalid, abort cleanly with line hint and save a `.specflow.suggested.json` preview instead of touching the broken file. |
| **Skill Trigger Collisions** | Agent accidentally triggers `ship-release` or `security-audit` during normal coding. | Every `SKILL.md` declares explicit negative triggers (`"Do not use for..."`) and `ship-release` sets `disable-model-invocation: true`. |
| **Oversized `SKILL.md` Context Bloat** | Long skills waste context window tokens. | `specflow doctor` enforces a hard `< 500` line cap per `SKILL.md` and moves long question banks into `references/`. |
| **Offline / Air-Gapped Environment** | CLI tries to fetch remote templates and fails. | Zero runtime network calls—all 8 canonical skills are bundled directly inside the npm package at build time via `scripts/sync-catalog.mjs`. |

---

## 6. Product Evolution Philosophy (v0.1 → v1.0)

SpecFlow evolves strictly through spec-driven vertical slices (dogfooding its own pipeline):

* **Skill Depth First:** Keep every `SKILL.md` slim (`< 180` lines, hard cap `< 500`) while expanding domain-tested checklists inside `references/` across all 8 stages.
* **Offline-First CLI Ergonomics:** Every new CLI command (`status`, `override`, `diff`, `update`) must run with zero runtime network calls, strict allowlist input validation, non-destructive merge safety, and `--dry-run` support.
* **High-Signal Verification:** Maintain `>= 90%` CLI unit/E2E test coverage, SHA-pinned CI workflows, and zero-drift synchronization across `catalog/skills/`, `packages/cli/`, and `apps/web/`.

---

## 7. Explicit Non-Goals (v1.0)

* **No Hosted SaaS Backend or User Accounts:** The web showcase (`apps/web`) is 100% static on Cloudflare Pages with zero auth, database, or server costs.
* **No Bundled LLM API Keys or Paid Proxy:** SpecFlow runs strictly on the developer's own coding agent subscription.
* **No Telemetry or Tracking in CLI:** `npx @alfifauzan/specflow` never phones home or logs repository contents.
* **No Framework Lock-In:** Skills adapt cleanly to web, mobile, CLI, or backend repositories.