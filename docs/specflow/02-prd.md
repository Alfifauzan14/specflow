# 02 — Product Requirements Document (PRD)

**Product:** SpecFlow (`alfifauzan14/specflow`)  
**Package:** `@alfifauzan/specflow` (npm, bin `specflow`)  
**Version:** 1.2 (v0.2.0 Shipped Live + v0.3.0 Roadmap Scope)  
**Status:** Active Production Spec

---

## 1. Executive Summary & Engineering Metrics

SpecFlow is an open-source workflow and offline CLI that helps developers and builders plan any project clearly before AI writes code. It consists of three tightly integrated surfaces:

1. **Canonical 8-Skill Catalog + Built-In `change-spec` Helper (`catalog/skills/`)** — Plain-English, agent-agnostic Markdown skills adhering to the Agent Skills open standard (`SKILL.md` with YAML frontmatter + structured `references/`).
2. **Interactive Offline CLI (`packages/cli`)** — Zero-config Node.js CLI (`npx @alfifauzan/specflow`) that sets up, audits, tracks, and customizes skills and framework presets cleanly across Claude Code, OpenAI Codex CLI, Cursor, Antigravity, and universal `AGENTS.md` tools.
3. **Interactive 3D Web Showcase & Multi-Page Docs (`apps/web`)** — Static React + Vite + Tailwind CSS + Three.js site deployed on Cloudflare (`https://specflow.alfifauzan897.workers.dev`) featuring the 3D Workflow Console, 4-step animated workflow, interactive skill explorer, and 6-page plain-English documentation (including full CLI command & flag reference).

### Core Engineering KPIs

| Metric | v0.1.x Baseline | v0.2.0 / v0.3.0 Target | Measurement |
| :--- | :--- | :--- | :--- |
| **CLI Cold Start (Local)** | `< 300 ms` | `< 250 ms` | Local binary execution benchmark |
| **CLI Unit & E2E Test Coverage** | `25 tests` | `>= 90% line coverage` | Vitest coverage report in CI |
| **Skill Progressive Disclosure** | `5/8` skills with `references/` | `8/8` skills with `references/` | `scripts/sync-catalog.mjs --check` |
| **Catalog Sync & Drift Rate** | `0%` drift | `0%` drift (skills + overrides) | CI `sync:check` gate |
| **CLI Runtime Network Calls** | `0` | `0` (strictly offline) | Static source audit & offline tests |
| **Web Lighthouse Performance** | `>= 90` | `>= 95` | Static production audit |

---

## 2. Functional Requirements — The 8 Core Skills

Every skill in `catalog/skills/<skill-name>/SKILL.md` MUST satisfy these universal schema rules:

* Valid YAML frontmatter containing `name` (lowercase kebab-case, `< 64` chars) and `description` (`< 1024` chars).
* Explicit negative trigger sentence in `description`: `"Do not use for ..."` to prevent misfiring.
* Markdown body strictly `< 500` lines (target `60–150` lines; deep checklists belong in `references/`).
* Explicit Hard Gates blocking `.env`/`.env.*`/`*.pem`/`*.key` secret reads and destructive commands (`rm -rf`, `git push --force`), plus optional `.specflow/overrides/<skill>.md` Purpose Gate loading.
* Deterministic Finish Gate (`GATE: PASS` or `GATE: OPEN (<blocking items>)`) followed by the exact next skill command.

### Skill Specifications Matrix (8 Core Pipeline Stages + 1 Built-In Companion)

| # | Skill Name | Trigger Examples | Primary Input | Required Output Artifact | Reference Pack & Special Rules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | `deep-discover` | `/deep-discover`, `$deep-discover`, `@deep-discover` | Raw user idea / prompt | `docs/specflow/01-discovery.md` | `references/question-bank.md`. Multi-round interview preferring interactive multiple-choice prompts (fallback `A/B/C (Recommended)`) locking actors, RBAC, data invariants, idempotency, offline/failure modes, and non-goals. Zero code written. |
| **02** | `spec-docs` | `/spec-docs`, `$spec-docs`, `@spec-docs` | `01-discovery.md` | `docs/specflow/02-prd.md`, `03-architecture.md`, `04-tasks.md`, root `AGENTS.md` | `references/adr-and-slice-patterns.md`. Mandatory ADR trade-off table and testable vertical-slice acceptance criteria. |
| **03** | `db-schema` | `/db-schema`, `$db-schema`, `@db-schema` | `02-prd.md`, `03-architecture.md` | `docs/specflow/05-db-schema.md` | `references/schema-hard-gates.md`. Normalized tables, foreign keys, composite indexes, `CHECK` constraints, integer minor-unit currency, idempotency keys, reversible migrations. |
| **04** | `ui-system` | `/ui-system`, `$ui-system`, `@ui-system` | `02-prd.md`, `01-discovery.md` | `docs/specflow/06-ui-system.md` | `references/anti-slop-ui.md` & `references/layout-gate.md` (100% stack-agnostic). Flat WCAG 2.1 AA+ tokens, component states (default, loading, empty, error), `1440px` / `820px` / `390px` layout gate. |
| **05** | `build-slice` | `/build-slice`, `$build-slice`, `@build-slice` | `04-tasks.md` + prior specs | Working source code + tests + updated `04-tasks.md` | `references/slice-execution-checklist.md`. Strictly ONE unchecked vertical slice per run; build and tests pass before ticking. |
| **06** | `security-audit` | `/security-audit`, `$security-audit`, `@security-audit` | Codebase + `05-db-schema.md` | `docs/specflow/07-security-report.md` | `context: fork` + `references/owasp-stride.md` (agnostic). Isolated STRIDE-lite audit with `file:line`, production-scoped dependency audit (`npm audit --omit=dev`), and Compatibility Gate before suggesting major upgrades. |
| **07** | `verify-qa` | `/verify-qa`, `$verify-qa`, `@verify-qa` | Codebase + `01-discovery.md` + `02-prd.md` | `docs/specflow/08-qa-checklist.md` | `references/edge-case-matrix.md` (agnostic). 1-to-1 discovery edge-case traceability + Anti Paper Compliance Hard Gate requiring live browser runtime verification (LAN/non-HTTPS APIs, `@media print`, rapid interactions, `0` console/network errors) for Web/UI projects. |
| **08** | `ship-release` | `/ship-release` (manual only) | `07-security-report.md`, `08-qa-checklist.md` | `CHANGELOG.md` + release checklist | `disable-model-invocation: true` + `references/release-gate-checklist.md`. Blocks on unresolved Critical/High findings; never auto-pushes. |
| **`+`** | `change-spec` *(Built-in Companion)* | `/change-spec`, `$change-spec`, `@change-spec` | Mid-project requirement change + `docs/specflow/` | Synchronized `docs/specflow/01`–`08` + change log + migration/test tasks | Auto-included by `specflow init` alongside the 8 core stages (`references/impact-propagation-checklist.md`). Eliminates mid-sprint spec drift by propagating requirement changes across specs, DB migrations, tasks, and tests before closing with `GATE: PASS`. |

---

## 3. Functional Requirements — CLI (`packages/cli`)

### 3.1 Baseline Commands (Shipped in `v0.1.x`)

| Command | Synopsis | Behavior & Flags | Exit Codes |
| :--- | :--- | :--- | :--- |
| **`init`** | `npx @alfifauzan/specflow init [--yes] [--agents <list>] [--no-guardrails] [--dry-run]` | Interactive `@clack/prompts` wizard (or non-interactive `--yes`). Detects stack, installs skills into selected agent directories, safely merges `AGENTS.md` & `CLAUDE.md`, and configures opt-in security guardrails. | `0` Success, `1` Error, `2` User cancelled |
| **`add`** | `npx @alfifauzan/specflow add <skill-name> [--force]` | Installs or updates a single allowlisted skill from the bundled catalog into configured agent directories without overwriting modified local files unless `--force` is set. | `0` Success, `1` Unknown skill or IO error |
| **`list`** | `npx @alfifauzan/specflow list [--installed] [--json]` | Prints all 8 canonical skills with installation status, native triggers (`/`, `$`, `@`), output artifact, and special flags. | `0` Success |
| **`doctor`** | `npx @alfifauzan/specflow doctor [--strict] [--json]` | Runs 8 deterministic checks: (1) valid YAML frontmatter, (2) negative triggers, (3) `< 500` line limit, (4) `CLAUDE.md` imports `@AGENTS.md`, (5) `.claude/settings.json` secret deny rules, (6) `.codex/config.toml` sandbox mode, (7) `ship-release` manual lock, (8) `docs/specflow/` unresolved placeholder and anti-slop quality scan. | `0` All pass, `1` Any FAIL (or WARN under `--strict`) |

### 3.2 Planned CLI Expansion (`v0.2.0` & `v0.3.0` Locked Scope)

| Milestone | Command | Synopsis | Specification & Safety Constraints |
| :--- | :--- | :--- | :--- |
| **`v0.2.0`** | **`status`** *(Shipped)* | `npx @alfifauzan/specflow status [--json]` | Inspects `docs/specflow/` offline and prints stage-by-stage completion (`01`–`08`), parsed Finish Gate (`GATE: PASS` / `GATE: OPEN` / `MISSING`), remaining unchecked tasks in `04-tasks.md`, and the exact next skill command to run. |
| **`v0.2.0`** | **`init --target`** *(Shipped)* | `npx @alfifauzan/specflow init --target <claude\|codex\|cursor\|antigravity\|windsurf\|universal\|all>` | Clean single-agent or multi-agent installation without cluttering the repo root with unused `.claude/` or `.codex/` folders (preserves `--agents` as a backward-compatible alias). Pairs with adapter-aware `specflow doctor --strict` so single-agent setups pass cleanly with zero false warnings. |
| **`v0.2.0`** | **`override`** *(Shipped)* | `npx @alfifauzan/specflow override <stack> [--list] [--dry-run] [--force] [--json]` | Copies validated bundled stack override presets (`nextjs-app-router`, `laravel-inertia`, `flutter`, `go-rest-api`, etc.) into `.specflow/overrides/` using strict `^[a-z0-9-]+$` + bundled allowlist checks. Never overwrites existing user overrides unless `--force` is passed. `detector.ts` suggests matching presets during `init`. |
| **`v0.3.0`** | **`diff`** | `npx @alfifauzan/specflow diff [--json]` | Compares installed skills (`.claude/skills/`, `.agents/skills/`) against bundled canonical skills and classifies each as `CURRENT`, `OUTDATED`, `MISSING`, or `MODIFIED`. |
| **`v0.3.0`** | **`update`** | `npx @alfifauzan/specflow update [--dry-run] [--force]` | Safely upgrades `OUTDATED` installed skills (plus `references/`) from the bundled catalog while preserving `MODIFIED` local skills unless `--force` is passed and leaving `.specflow/overrides/` untouched. |
| **`v0.3.0`** | **`doctor` (Checks 9–10)** | `npx @alfifauzan/specflow doctor [--strict] [--json]` | Adds Check 9 (validates `.specflow/overrides/*.md` filenames against valid skill IDs and scans for unresolved placeholders or unsafe secret-read directives) and Check 10 (verifies required `references/` files exist for installed skills). |

### 3.3 Safe Config Merging Rules (Non-Destructive Guarantee)

1. **`AGENTS.md`**: Create if absent; if present without sentinels, append cleanly; if `<!-- specflow:start -->` / `<!-- specflow:end -->` exist, replace only the bounded block.
2. **`CLAUDE.md`**: Create importing `@AGENTS.md`; if present without `@AGENTS.md`, prepend cleanly without deleting custom sections.
3. **`.claude/settings.json`**: Strict `JSON.parse`; union-merge missing `permissions.deny` rules (`Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, `Read(**/*.key)`). On malformed JSON, preserve the file untouched and emit `.claude/settings.specflow-suggested.json`.
4. **`.codex/config.toml`**: Create with `sandbox_mode = "workspace-write"` if absent; preserve existing top-level `sandbox_mode` values.

---

## 4. Functional Requirements — Web Showcase & Docs (`apps/web`)

The static web showcase uses lightweight client-side hash routing (zero external router libraries):

1. **Minimal Visual Landing Page (`#/`):**
   * **Hero & Brand Strip:** Seamless `public/logo.png` (`mix-blend-multiply`, zero border box), crisp headline, one-click `npx @alfifauzan/specflow init` copy bar, `Read Docs` (`#/docs/quickstart`) CTA, and authentic inline brand SVGs (Claude, OpenAI Codex, Cursor, Antigravity, npm, Cloudflare).
   * **Interactive 3D Patch Console (`SpecMachine3D.tsx`):** High-resolution Three.js matte hardware console on `#F6F7F8` stage (`ACESFilmicToneMapping`, `SRGBColorSpace`, 3-point lighting, `2048x1024` OLED texture), 4 clickable 3D keys (`1–4`: `CLAUDE`, `CODEX`, `CURSOR`, `AGY`), rotatable soft coral dial (`Space`) with dedicated non-overlapping deck gutter, and repluggable `TubeGeometry` patch cable.
   * **Animated 4-Stage Workflow (`WorkflowFlow.tsx`):** Responsive 3-card pipeline (horizontal on desktop, full-width vertical stack on mobile) with animated SVG flow beams, 4-agent switcher, auto-play/pause toggle, and one-click command copy.
   * **Safety Guardrails, 8 Skill Cards & FAQ:** Tactile `role="switch"` guardrail toggles defaulted to `ON` (`READY`), Stripe/Linear-style 4-row architecture card, 8 skill cards opening a human-readable Skill Overview Modal (with optional `View raw SKILL.md` toggle and planned `v0.3.0` `References` tab), and a collapsible FAQ accordion living exclusively on `#/`.
2. **Multi-Page Technical Documentation (`#/docs/<slug>` — `DocsPage.tsx`):**
   * 6 hash-routed pages (`quickstart`, `skills`, `agents`, `safety`, `overrides`, `doctor` — expandable cleanly for `v0.2.0`/`v0.3.0` CLI commands).
   * Left sticky sidebar on desktop (`overflow-x-clip` root), sticky sub-header + right-side slide-over Menu drawer on mobile (`375px–390px`), minimal `← Prev` / `Next →` text links, and 1-click Copy on every code block.

---

## 5. Non-Functional Requirements

* **Performance:** CLI cold start `< 300ms` (excluding npm download); Web bundle `< 250KB` gzipped (excluding lazy-loaded Three.js); 60fps 3D render with `devicePixelRatio` capped at `2` and `prefers-reduced-motion` respected.
* **Accessibility:** WCAG 2.1 AA contrast (`>= 4.5:1` body text, `>= 3:1` UI components), full keyboard navigation on 3D keys (`1–4`, `Space`), modal `Escape` close, and `aria-checked` / `aria-expanded` interactive states.
* **Security:** Zero runtime network requests and zero telemetry in CLI; strict `^[a-z0-9-]+$` allowlist validation on every user-supplied skill or preset ID; zero `eval()` or unsafe HTML injection in Web; static `_headers` security policy; minimal 3-package CLI dependency tree (`commander`, `@clack/prompts`, `picocolors`).
* **Visual Discipline:** 100% solid flat colors (`#FFFFFF`, `#F6F7F8`, `#E5E7EB`, `#181C20`, `#5A626A`, `#2A8C6A`, `#E86A4A`), zero CSS gradients, zero rounded pill badges, zero eyebrow spam, `1.5px` monochrome Lucide icons, authentic brand SVGs.
