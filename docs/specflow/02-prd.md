# 02 — Product Requirements Document (PRD)

**Product:** SpecFlow (`alfifauzan14/specflow`)\
**Package:** `@alfifauzan/specflow` (npm, bin `specflow`)\
**Version:** 1.0.0\
**Status:** Approved for Implementation

---

## 1. Executive Summary & Success Metrics

SpecFlow is an open-source, spec-driven workflow toolkit consisting of three tightly integrated surfaces:

1. **Canonical 8-Skill Catalog (`catalog/skills/`)** — Agent-agnostic Markdown skills adhering to the Agent Skills open standard (`SKILL.md` with YAML frontmatter + optional `references/`).
2. **Interactive CLI (`packages/cli`)** — Zero-config Node.js CLI (`npx @alfifauzan/specflow init | add | list | doctor`) that installs skills natively across Claude Code, OpenAI Codex CLI, and universal `AGENTS.md` tools with safe config merging and opt-in security guardrails.
3. **Interactive 3D Web Showcase (`apps/web`)** — Static React + Vite + Tailwind CSS + Three.js site deployed on Cloudflare Pages demonstrating the 3D Spec Machine, sleek light-mode 4-Step Animated Workflow Showcase (`WorkflowFlow.tsx`), and browsable skill inspector.

### v1.0 Key Performance Indicators (KPIs)

| Metric | 30-Day Target | 90-Day Target | Measurement |
| :--- | :--- | :--- | :--- |
| **CLI `init` Completion Time** | `< 20 seconds` | `< 15 seconds` | Local benchmark (cold `npx`) |
| **CLI Unit Test Coverage** | `>= 85%` | `>= 90%` | Vitest coverage report in CI |
| **npm Monthly Downloads** | `500+` | `5,000+` | npm registry stats |
| **GitHub Stars & Forks** | `100+ stars` | `500+ stars` | GitHub Insights |
| **External Contributors** | `3+ PRs` | `20+ unique contributors` | GitHub Contributors graph |
| **Web Lighthouse Performance** | `>= 90` | `>= 95` | Cloudflare Pages production URL |

---

## 2. Functional Requirements — The 8 Core Skills

Every skill in `catalog/skills/<skill-name>/SKILL.md` MUST satisfy these universal schema rules:

* Valid YAML frontmatter containing `name` (lowercase kebab-case, `< 64` chars) and `description` (`< 1024` chars).
* Explicit negative trigger sentence in `description`: `"Do not use for ..."` to prevent misfiring.
* Markdown body strictly `< 500` lines (overflow detail belongs in `references/`).
* Standardized **Semi-Automatic Handoff Footer**: summarizes the artifact written to `docs/specflow/` and instructs the user on the exact next command.

### Skill Specifications Matrix

| \# | Skill Name | Trigger Examples | Primary Input | Required Output Artifact | Special Frontmatter / Rules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | `deep-discover` | `/deep-discover`, `$deep-discover`, `@deep-discover` | Raw user idea / prompt | `docs/specflow/01-discovery.md` | Uses `references/question-bank.md`. Asks 3–5 targeted questions per round with recommended defaults until actors, flows, data rules, failure modes, and non-goals are locked. Never writes code. |
| **02** | `spec-docs` | `/spec-docs`, `$spec-docs`, `@spec-docs` | `01-discovery.md` | `docs/specflow/02-prd.md`, `03-architecture.md`, `04-tasks.md`, root `AGENTS.md` | Converts discovery answers into formal PRD, technical architecture, atomic vertical-slice task checklist, and project rules. |
| **03** | `db-schema` | `/db-schema`, `$db-schema`, `@db-schema` | `02-prd.md`, `03-architecture.md` | `docs/specflow/05-db-schema.md` | Produces normalized tables, primary/foreign keys, composite indexes, `CHECK` constraints, integer-cent money rules, idempotency keys, and migration/rollback strategy. |
| **04** | `ui-system` | `/ui-system`, `$ui-system`, `@ui-system` | `02-prd.md`, `01-discovery.md` | `docs/specflow/06-ui-system.md` | Defines visual tokens, typography hierarchy, responsive breakpoints, screen map, component states (default, loading, empty, error), and WCAG 2.1 AA contrast rules. |
| **05** | `build-slice` | `/build-slice`, `$build-slice`, `@build-slice` | `04-tasks.md` + all prior specs | Working source code + tests + updated `04-tasks.md` | Implements strictly ONE unchecked vertical slice at a time. Checks off task only after lint + unit tests pass. Never refactors unrelated modules. |
| **06** | `security-audit` | `/security-audit`, `$security-audit`, `@security-audit` | Codebase + `05-db-schema.md` | `docs/specflow/07-security-report.md` | Declares `context: fork` for isolated review. Audits auth/RBAC, input validation, injection vectors, secret leakage, and dependency hygiene with severity ratings (Critical/High/Medium/Low). |
| **07** | `verify-qa` | `/verify-qa`, `$verify-qa`, `@verify-qa` | Codebase + `01-discovery.md` + `02-prd.md` | `docs/specflow/08-qa-checklist.md` | Maps every happy path and edge case from `01-discovery.md` to automated test runs and build checks. Reports exact pass/fail counts. |
| **08** | `ship-release` | `/ship-release` (manual only) | `07-security-report.md`, `08-qa-checklist.md` | `CHANGELOG.md` + release checklist | Declares `disable-model-invocation: true`. Verifies zero unresolved Critical/High security findings and passing QA before drafting release notes. Never auto-pushes or force-tags. |

---

## 3. Functional Requirements — CLI (`packages/cli`)

### 3.1 Command Reference

| Command | Synopsis | Behavior & Flags | Exit Codes |
| :--- | :--- | :--- | :--- |
| **`init`** | `npx @alfifauzan/specflow init [--yes] [--agents <list>] [--no-guardrails] [--dry-run]` | Launches interactive `@clack/prompts` wizard (or non-interactive with `--yes`). Detects stack, copies selected skills into target agent directories, generates/merges `AGENTS.md` & `CLAUDE.md`, and optionally applies security guardrails. `--dry-run` prints planned file diff without writing. | `0` Success, `1` Error, `2` User cancelled |
| **`add`** | `npx @alfifauzan/specflow add <skill-name> [--force]` | Installs or updates a single skill from the bundled catalog into all configured agent directories in the current repo. Prompts before overwriting modified local skills unless `--force` is passed. | `0` Success, `1` Unknown skill or IO error |
| **`list`** | `npx @alfifauzan/specflow list [--installed] [--json]` | Prints a formatted table of all 8 canonical skills showing name, installed status, native triggers (`/`, `$`, `@`), output file, and special flags (`context: fork`, `manual-only`). | `0` Success |
| **`doctor`** | `npx @alfifauzan/specflow doctor [--strict] [--json]` | Audits the workspace and reports PASS/WARN/FAIL for 8 checks: (1) valid YAML frontmatter, (2) negative triggers present, (3) `< 500` line limit, (4) `CLAUDE.md` imports `@AGENTS.md`, (5) `.claude/settings.json` secret deny rules, (6) `.codex/config.toml` sandbox mode, (7) `ship-release` manual lock, (8) `docs/specflow/` unresolved placeholder & anti-slop quality scan. | `0` All pass, `1` Any FAIL (or WARN under `--strict`) |

### 3.2 Safe Config Merging Rules (Non-Destructive Guarantee)

1. **`AGENTS.md`**: If absent, create with SpecFlow workflow rules. If present and missing the `<!-- specflow:start -->` marker, append the SpecFlow section cleanly at the end without touching existing lines. If marker exists, replace only the block between `<!-- specflow:start -->` and `<!-- specflow:end -->`.
2. **`CLAUDE.md`**: If absent, create containing `@AGENTS.md` plus a concise Claude Code pointer. If present and does not reference `@AGENTS.md`, prepend `@AGENTS.md` after user confirmation (or `--yes`).
3. **`.claude/settings.json`**: Parse existing JSON; deep-merge only missing `permissions.deny` entries (`Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, `Read(**/*.key)`). Never delete existing user permissions or hooks.
4. **`.codex/config.toml`**: If absent, create with `sandbox_mode = "workspace-write"`. If present and `sandbox_mode` is already defined, preserve the user's setting and print an info notice.

---

## 4. Functional Requirements — Web Showcase (`apps/web`)

The static web showcase uses lightweight client-side hash routing (zero external router libraries) split into two focused views:

1. **Minimal Visual Landing Page (`#/`):**
   * **Hero & Brand Strip:** Displays the seamless SpecFlow mascot (`public/logo.png` with `mix-blend-multiply`, zero border box), crisp 3-second headline, one-click `npx @alfifauzan/specflow init` copy button, `Read Docs` (`#/docs`) CTA, and authentic inline SVG brand logos (Claude, OpenAI Codex, Cursor, Antigravity, npm, Cloudflare). Zero uppercase eyebrow clutter.
   * **Interactive 3D Spec Machine (Three.js):** Floating matte white hardware console on `#F6F7F8` studio stage with mouse-tilt parallax, pulsing LED, live `CanvasTexture` OLED screen, 4 clickable 3D agent keys (`CLAUDE`, `CODEX`, `CURSOR`, `AGY`, mapped to keyboard `1–4` with authentic brand SVG buttons), rotatable 3D coral dial (`Space` shortcut), and repluggable 3D `TubeGeometry` patch cable switching between `SPEC PIPELINE`, `FORKED AUDIT`, and `MANUAL RELEASE`.
   * **Light-Mode 4-Step Animated Workflow (`WorkflowFlow.tsx`):** Clean `#FFFFFF` + `#F6F7F8` interactive timeline (`01 Discover` → `02 Specify` → `03 Build` → `04 Verify & Ship`) with `grid-cols-2 sm:flex` adapter & auto-play controls, animated progress bar, dashed SVG signal flow, concise 3-bullet summary, and one-click command copy.
   * **Bento Grid & 8 Skill Cards:** Hover-pausable two-row marquee, safe-by-default (`ON` / `READY`, toggleable to `BLOCKED`) Guardrails card, Single Source of Truth card, 8 clickable skill cards with complete 1-line summaries, subtle inline metadata, authentic brand SVG marks, flat `SKILL.md` Inspector Modal, and compact FAQ linking to `#/docs`.
2. **Dedicated Documentation Guide (`#/docs` — `DocsPage.tsx`):**
   * Sticky left sidebar on desktop and horizontal scrollable jump bar on mobile (`375px` / `820px`).
   * Covers Quickstart, 8-Skill Pipeline Deep Dive, Cross-Agent Usage (`/`, `$`, `@`), Safety & Non-Destructive Merge Guarantees, `.specflow/overrides/` customization, `specflow doctor --strict` CI integration, and full FAQ, with 1-click Copy buttons on every code block.

---

## 5. Non-Functional Requirements

* **Performance:** CLI cold start `< 300ms` (excluding npm download); Web bundle `< 250KB` gzipped (excluding lazy-loaded Three.js); 60fps 3D render with `devicePixelRatio` capped at `2` and `prefers-reduced-motion` respected.
* **Accessibility:** WCAG 2.1 AA contrast (`>= 4.5:1` body text, `>= 3:1` UI components), full keyboard navigation on 3D keys (`1–4`, `Space`), modal `Escape` close, and `aria-pressed` states on hardware switches.
* **Security:** Zero runtime network requests in CLI; zero `eval()` or unsafe HTML injection in Web; strict dependency minimalism (`commander`, `@clack/prompts`, `picocolors`).
* **Visual Discipline:** 100% solid flat colors (Pure White `#FFFFFF` canvas, Cool Studio Gray `#F6F7F8` stage, Crisp Hairline `#E5E7EB`, Deep Ink `#181C20`, Muted `#5A626A`, Sage Teal `#2A8C6A`, Soft Coral `#E86A4A`), zero CSS gradients, zero rounded pill badges, zero eyebrow spam, `1.5px` monochrome Lucide icons, authentic brand SVGs.