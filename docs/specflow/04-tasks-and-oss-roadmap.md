# 04 — Vertical-Slice Task Breakdown & 90-Day Open-Source Launch Playbook

**Project:** SpecFlow (`alfifauzan14/specflow`)\
**Execution Model:** Atomic vertical slices with verifiable acceptance criteria

---

## Phase 0 — Repository & Community Foundation (Day 1)

* \[ \] **T0.1 Create Public GitHub Repository:** Initialize `https://github.com/alfifauzan14/specflow` as Public with **MIT License**, clean Node `.gitignore`, and clear English description (`Spec-driven AI coding agent skill pipeline & interactive CLI for Claude Code, Codex CLI, and universal AGENTS.md`).
* \[ \] **T0.2 Configure Root npm Workspaces:** Create root `package.json` with `"workspaces": ["packages/*", "apps/*"]` and root scripts (`sync:catalog`, `build`, `test`, `lint`).
* \[ \] **T0.3 Add Open-Source Hygiene Files:** Create `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` (Contributor Covenant v2.1), `SECURITY.md` (vulnerability reporting instructions), `.github/ISSUE_TEMPLATE/bug_report.md`, `.github/ISSUE_TEMPLATE/skill_proposal.md`, and `.github/PULL_REQUEST_TEMPLATE.md`.
* \[ \] **T0.4 Add GitHub Actions CI:** Create `.github/workflows/ci.yml` running `sync-catalog --check`, CLI build + Vitest tests, and Web production build on every push & PR.
* \[ \] **T0.5 Place Mascot & Spec Docs:** Save the polished SpecFlow mascot to `apps/web/public/logo.png` and commit these specification docs into `docs/specflow/` (dogfooding SpecFlow from commit #1).

**Phase 0 Verification:** `git status` clean, CI workflow YAML valid, repo live on GitHub with MIT license badge.

---

## Phase 1 — Canonical 8-Skill Catalog & Sync Engine (Days 2–4)

* \[ \] **T1.1 Author `deep-discover` + `references/question-bank.md`:** Multi-round root-cause discovery interview (3–5 questions/round, recommended defaults, domain checklists for auth, data integrity, concurrency, offline/failure modes, non-goals).
* \[ \] **T1.2 Author `spec-docs`:** Converts `01-discovery.md` into `02-prd.md`, `03-architecture.md`, `04-tasks.md`, and root `AGENTS.md`.
* \[ \] **T1.3 Author `db-schema`:** Normalized schema design (`05-db-schema.md`) enforcing primary/foreign keys, indexes, `CHECK` constraints, integer-cent money fields, idempotency keys, and migrations.
* \[ \] **T1.4 Author `ui-system`:** Flat, accessible design tokens, responsive screen map, empty/loading/error states (`06-ui-system.md`).
* \[ \] **T1.5 Author `build-slice`:** Atomic single-slice implementation discipline linked to `04-tasks.md` with mandatory test run before ticking checkboxes.
* \[ \] **T1.6 Author `security-audit` (`context: fork`):** Isolated security review covering RBAC, input validation, injection vectors, secret leakage, and dependency hygiene (`07-security-report.md`).
* \[ \] **T1.7 Author `verify-qa`:** Maps discovery edge cases to automated test runs and build verification (`08-qa-checklist.md`).
* \[ \] **T1.8 Author `ship-release` (`disable-model-invocation: true`):** Manual-only release checklist and `CHANGELOG.md` generator blocking release if Critical/High security findings remain.
* \[ \] **T1.9 Build `scripts/sync-catalog.mjs`:** Validates YAML frontmatter, negative triggers, `< 500` line caps, copies skills into `packages/cli/catalog/skills/`, generates `apps/web/src/data/skills.json`, and supports `--check`.

**Phase 1 Verification:** `node scripts/sync-catalog.mjs && node scripts/sync-catalog.mjs --check` exits `0`.

---

## Phase 2 — Interactive CLI (`packages/cli`) & Test Suite (Days 5–9)

* \[ \] **T2.1 Scaffold TypeScript CLI:** Configure `packages/cli/package.json` (`"name": "@alfifauzan/specflow"`, `"bin": { "specflow": "./dist/index.js" }`, `"files": ["dist", "catalog"]`), `tsconfig.json` (`strict: true`), and `tsup` build.
* \[ \] **T2.2 Build Project Detector (`src/core/detector.ts`):** Detects repo stack and existing `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.codex/`.
* \[ \] **T2.3 Build Safe Config Merger (`src/core/merger.ts`):** Implement non-destructive Markdown sentinel merge (`<!-- specflow:start -->`), JSON `permissions.deny` union merge (with malformed-JSON fallback), and TOML `sandbox_mode` merge.
* \[ \] **T2.4 Build Agent Adapters (`claude.ts`, `codex.ts`, `universal.ts`):** Copy canonical skills and wire native triggers (`/`, `$`, `@`) cleanly.
* \[ \] **T2.5 Implement Commands (`init`, `add`, `list`, `doctor`):** Full `@clack/prompts` wizard, `--yes`, `--dry-run`, `--json`, `--strict`, and clear exit codes.
* \[ \] **T2.6 Write Vitest Unit & E2E Tests:** Test empty repo init, existing custom `CLAUDE.md` preservation, malformed `.claude/settings.json` recovery, path-traversal rejection in `add`, and all 7 `doctor` checks.

**Phase 2 Verification:** `npm --workspace=packages/cli run build && npm --workspace=packages/cli test` passes 100%; `npx . init --dry-run` works in a temp folder.

---

## Phase 3 — Interactive 3D Web Showcase (`apps/web`) & Cloudflare Deploy (Days 10–14)

* \[ \] **T3.1 Scaffold React + Vite + Tailwind + Three.js:** Configure flat Warm Linen / Sage Teal / Soft Coral tokens in `tailwind.config.js` and `index.css` (zero gradients, zero pill badges).
* \[ \] **T3.2 Create `BrandLogos.tsx`:** Authentic inline SVGs for Claude (`#D97757`), OpenAI Codex, Cursor, GitHub, npm (`#CB3837`), and Cloudflare (`#F38020`).
* \[ \] **T3.3 Build `SpecMachine3D.tsx`:** Procedural Three.js matte hardware console with mouse-tilt parallax, pulsing LED, live `CanvasTexture` OLED screen, 4 clickable 3D keys (`1–4`), rotatable coral dial (`Space`), repluggable `TubeGeometry` patch cable, `prefers-reduced-motion` support, and clean WebGL disposal.
* \[ \] **T3.4 Build `WorkflowFlow.tsx`:** OpenBot-style animated SVG signal circuit, brand-SVG adapter switcher (`Claude /`, `Codex $`, `Universal @`), uniform `grid-cols-2 sm:grid-cols-4 h-10` 8-stage keys, 3 physical guardrail switches, and live JSON config preview.
* \[ \] **T3.5 Build `BentoSection.tsx`:** Dedicated top title bar (`Clear` right-aligned), `grid-cols-2 sm:flex` preset bar, streaming animated terminal with `whitespace-pre-wrap break-words` (zero mobile clipping), and live input form.
* \[ \] **T3.6 Build `BentoSection.tsx`, `SkillsGrid.tsx`, `FaqSection.tsx`, `Footer.tsx`:** Hover-pausable marquee with authentic brand SVGs, interactive Approval Gate card, 8 clickable skill cards + `SKILL.md` modal backed by `skills.json`, and hairline FAQ.
* \[ \] **T3.7 Deploy to Cloudflare Pages:** Connect `alfifauzan14/specflow`, set build command `npm run sync:catalog && npm --workspace=apps/web run build`, output directory `apps/web/dist`.

**Phase 3 Verification:** Mobile (375px) & Desktop (1440px) visual QA passes with zero horizontal overflow; Lighthouse Performance >= 90.

---

## Phase 4 — Public v0.1.0 Release (Days 15–21)

* \[ \] **T4.1 Publish CLI to npm:** Run `npm login`, verify tarball with `npm pack --dry-run` (confirm `dist/` and `catalog/` included), and run `npm publish --access public`.
* \[ \] **T4.2 Smoke Test Public `npx`:** Run `npx @alfifauzan/specflow@latest init` in a brand-new empty directory outside the monorepo and run `npx @alfifauzan/specflow doctor`.
* \[ \] **T4.3 Record 15-Second Demo GIF:** Capture `npx @alfifauzan/specflow init` + 3D Spec Machine interaction and embed at the top of `README.md`.
* \[ \] **T4.4 Create GitHub Release `v0.1.0`:** Tag `v0.1.0` with full release notes, live Cloudflare Pages URL, and npm link.

---

## Phase 5 — 90-Day Open-Source Growth & Grant Applications (Days 22–90)

### 5.1 Community Traction & OSS Hygiene

* \[ \] Open 5–10 well-scoped `good first issue` tickets (e.g., Windsurf adapter improvements, new domain checklists in `references/`, JSON schema validation, localized README translations).
* \[ \] Ship regular, meaningful minor releases (`v0.1.1`, `v0.2.0`, `v0.3.0`) with clean `CHANGELOG.md` entries and CI green on `main`.
* \[ \] Share authentic engineering write-ups (not spam) on Hacker News (`Show HN`), Reddit (`r/ClaudeAI`, `r/OpenAI`, `r/programming`), X/Twitter, and Dev.to showing real before/after specs.
* \[ \] Enable Dependabot alerts, branch protection on `main`, and aim for OpenSSF Scorecard hygiene (`SECURITY.md`, pinned CI actions, MIT license).
* \[ \] Contribute genuinely to 2–3 related open-source developer tools (helps build public OSS track record).

### 5.2 Application Readiness Checklist

| Program | Official Application URL | Pre-Submit Verification Checklist |
| :--- | :--- | :--- |
| **Claude for Open Source** (6 months Claude Ultra) | `https://claude.com/contact-sales/claude-for-oss` | \[ \] GitHub account >= 2 years old<br>\[ \] Active public OSS commits in last 90 days<br>\[ \] MIT License detected by GitHub<br>\[ \] Clear traction evidence (npm downloads, external contributors/PRs, or strong Ecosystem Impact write-up)<br>\[ \] GitHub OAuth ready |
| **OpenAI Codex for Open Source** (6 months ChatGPT Pro + API credits + conditional Codex Security) | `https://openai.com/form/codex-for-oss/` | \[ \] Public GitHub profile & `alfifauzan14/specflow` live<br>\[ \] Listed as Primary / Core Maintainer<br>\[ \] Clear `README.md` with live web URL & `npx @alfifauzan/specflow init` demo<br>\[ \] Active commits, releases, and green CI showing real maintenance |