# 04 — Vertical-Slice Task Breakdown & 90-Day Open-Source Launch Playbook

**Project:** SpecFlow (`alfifauzan14/specflow`)\
**Execution Model:** Atomic vertical slices with verifiable acceptance criteria

---

## Phase 0 — Repository & Community Foundation (Day 1)

* \[x\] **T0.1 Create Public GitHub Repository:** Initialize `https://github.com/alfifauzan14/specflow` as Public with **MIT License**, clean Node `.gitignore`, and clear English description (`Spec-driven AI coding agent skill pipeline & interactive CLI for Claude Code, Codex CLI, and universal AGENTS.md`).
* \[x\] **T0.2 Configure Root npm Workspaces:** Create root `package.json` with `"workspaces": ["packages/*", "apps/*"]` and root scripts (`sync:catalog`, `build`, `test`, `lint`).
* \[x\] **T0.3 Add Open-Source Hygiene Files:** Create `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` (Contributor Covenant v2.1), `SECURITY.md` (vulnerability reporting instructions), `.github/ISSUE_TEMPLATE/bug_report.md`, `.github/ISSUE_TEMPLATE/skill_proposal.md`, and `.github/PULL_REQUEST_TEMPLATE.md`.
* \[x\] **T0.4 Add GitHub Actions CI:** Create `.github/workflows/ci.yml` running `sync-catalog --check`, CLI build + Vitest tests, and Web production build on every push & PR.
* \[x\] **T0.5 Place Mascot & Spec Docs:** Save the polished SpecFlow mascot to `apps/web/public/logo.png` and commit these specification docs into `docs/specflow/` (dogfooding SpecFlow from commit #1).

**Phase 0 Verification:** `git status` clean, CI workflow YAML valid, repo live on GitHub with MIT license badge.

---

## Phase 1 — Canonical 8-Skill Catalog & Sync Engine (Days 2–4)

* \[x\] **T1.1 Author `deep-discover` + `references/question-bank.md`:** Multi-round root-cause discovery interview (3–5 questions/round, recommended defaults, domain checklists for auth, data integrity, concurrency, offline/failure modes, non-goals).
* \[x\] **T1.2 Author `spec-docs`:** Converts `01-discovery.md` into `02-prd.md`, `03-architecture.md`, `04-tasks.md`, and root `AGENTS.md`.
* \[x\] **T1.3 Author `db-schema`:** Normalized schema design (`05-db-schema.md`) enforcing primary/foreign keys, indexes, `CHECK` constraints, integer-cent money fields, idempotency keys, and migrations.
* \[x\] **T1.4 Author `ui-system`:** Flat, accessible design tokens, responsive screen map, empty/loading/error states (`06-ui-system.md`).
* \[x\] **T1.5 Author `build-slice`:** Atomic single-slice implementation discipline linked to `04-tasks.md` with mandatory test run before ticking checkboxes.
* \[x\] **T1.6 Author `security-audit` (`context: fork`):** Isolated security review covering RBAC, input validation, injection vectors, secret leakage, and dependency hygiene (`07-security-report.md`).
* \[x\] **T1.7 Author `verify-qa`:** Maps discovery edge cases to automated test runs and build verification (`08-qa-checklist.md`).
* \[x\] **T1.8 Author `ship-release` (`disable-model-invocation: true`):** Manual-only release checklist and `CHANGELOG.md` generator blocking release if Critical/High security findings remain.
* \[x\] **T1.9 Build `scripts/sync-catalog.mjs`:** Validates YAML frontmatter, negative triggers, `< 500` line caps, copies skills into `packages/cli/catalog/skills/`, generates `apps/web/src/data/skills.json`, and supports `--check`.

**Phase 1 Verification:** `node scripts/sync-catalog.mjs && node scripts/sync-catalog.mjs --check` exits `0`.

---

## Phase 2 — Interactive CLI (`packages/cli`) & Test Suite (Days 5–9)

* \[x\] **T2.1 Scaffold TypeScript CLI:** Configure `packages/cli/package.json` (`"name": "@alfifauzan/specflow"`, `"bin": { "specflow": "./dist/index.js" }`, `"files": ["dist", "catalog"]`), `tsconfig.json` (`strict: true`), and `tsup` build.
* \[x\] **T2.2 Build Project Detector (`src/core/detector.ts`):** Detects repo stack and existing `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.codex/`.
* \[x\] **T2.3 Build Safe Config Merger (`src/core/merger.ts`):** Implement non-destructive Markdown sentinel merge (`<!-- specflow:start -->`), JSON `permissions.deny` union merge (with malformed-JSON fallback), and TOML `sandbox_mode` merge.
* \[x\] **T2.4 Build Agent Adapters (`claude.ts`, `codex.ts`, `universal.ts`):** Copy canonical skills and wire native triggers (`/`, `$`, `@`) cleanly.
* \[x\] **T2.5 Implement Commands (`init`, `add`, `list`, `doctor`):** Full `@clack/prompts` wizard, `--yes`, `--dry-run`, `--json`, `--strict`, and clear exit codes.
* \[x\] **T2.6 Write Vitest Unit & E2E Tests:** Test empty repo init, existing custom `CLAUDE.md` preservation, malformed `.claude/settings.json` recovery, path-traversal rejection in `add`, and all 8 `doctor` checks.

**Phase 2 Verification:** `npm --workspace=packages/cli run build && npm --workspace=packages/cli test` passes 100%; `npx . init --dry-run` works in a temp folder.

---

## Phase 3 — Interactive 3D Web Showcase (`apps/web`) & Cloudflare Deploy (Days 10–14)

* \[x\] **T3.1 Scaffold React + Vite + Tailwind + Three.js:** Configure flat Studio White (`#FFFFFF` / `#F6F7F8`) / Sage Teal / Soft Coral tokens in `tailwind.config.js` and `index.css` (zero gradients, zero pill badges).
* \[x\] **T3.2 Create `BrandLogos.tsx`:** Authentic inline SVGs for Claude (`#D97757`), OpenAI Codex, Cursor, Antigravity, GitHub, npm (`#CB3837`), and Cloudflare (`#F38020`).
* \[x\] **T3.3 Build `SpecMachine3D.tsx`:** Procedural Three.js matte hardware console with mouse-tilt parallax, pulsing LED, live `CanvasTexture` OLED screen, 4 clickable 3D keys (`1–4`), rotatable coral dial (`Space`), repluggable `TubeGeometry` patch cable, `prefers-reduced-motion` support, and clean WebGL disposal.
* \[x\] **T3.4 Build `WorkflowFlow.tsx`:** Animated 4-stage pipeline with SVG flow beams, brand-SVG adapter switcher (`Claude /`, `Codex $`, `Cursor @`, `Antigravity @`), responsive desktop/mobile cards, and one-click command copy.
* \[x\] **T3.5 Build Multi-Page Documentation (`DocsPage.tsx`):** Hash-routed 6-page docs (`#/docs/quickstart` through `#/docs/doctor`) with sticky left sidebar on desktop and slide-over menu drawer on mobile.
* \[x\] **T3.6 Build `BentoSection.tsx`, `SkillsGrid.tsx`, `FaqSection.tsx`, `Footer.tsx`:** Hover-pausable marquee with authentic brand SVGs, tactile Approval Gate switches, 8 clickable skill cards with human-readable overview modal backed by `skills.json`, collapsible FAQ accordion, and clean responsive footer.
* \[x\] **T3.7 Deploy to Cloudflare:** Live static showcase deployed at `https://specflow.alfifauzan897.workers.dev` with strict `public/_headers` and `1200x630` Open Graph preview.

**Phase 3 Verification:** Mobile (375px) & Desktop (1440px) visual QA passes with zero horizontal overflow; Lighthouse Performance >= 90.

---

## Phase 4 — Public v0.1.0 & v0.1.1 Releases (Days 15–21)

* \[x\] **T4.1 Publish CLI to npm:** Verified tarball with `npm pack --dry-run` (`dist/` and `catalog/` included) and published `@alfifauzan/specflow@0.1.0` and `0.1.1`.
* \[x\] **T4.2 Smoke Test Public `npx`:** Verified `npx @alfifauzan/specflow@latest init --yes --dry-run` in a clean temp directory outside the monorepo.
* \[ \] **T4.3 Record 15-Second Demo GIF:** Capture `npx @alfifauzan/specflow init` + 3D Spec Machine interaction and embed at the top of `README.md`.
* \[x\] **T4.4 Create GitHub Releases `v0.1.0` & `v0.1.1`:** Tagged releases with full changelog notes, live Cloudflare URL, and npm package link.

---

## Phase 5 — 90-Day Open-Source Growth & Grant Applications (Days 22–90)

### 5.1 Community Traction & OSS Hygiene

See [`docs/specflow/06-daily-maintainer-playbook.md`](./06-daily-maintainer-playbook.md) for the concrete 14-day daily execution checklist.

* \[x\] Open well-scoped `good first issue` tickets (`#1`–`#6` completed and closed, including first external contributor PRs `#7`–`#10`).
* \[ \] Ship regular, meaningful minor releases (`v0.1.1` shipped; next `v0.2.0`, `v0.3.0`) with clean `CHANGELOG.md` entries and CI green on `main`.
* \[ \] Share authentic engineering write-ups (not spam) on Hacker News (`Show HN`), Reddit (`r/ClaudeAI`, `r/OpenAI`, `r/programming`), X/Twitter, and Dev.to showing real before/after specs.
* \[x\] Configure Dependabot (`.github/dependabot.yml`) and OpenSSF Scorecard hygiene (`SECURITY.md`, SHA-pinned CI actions, `permissions: contents: read`, MIT license); enable branch protection on `main` in GitHub Settings.
* \[ \] Contribute genuinely to 2–3 related open-source developer tools (helps build public OSS track record).

### 5.2 Application Readiness Checklist

| Program | Official Application URL | Pre-Submit Verification Checklist |
| :--- | :--- | :--- |
| **Claude for Open Source** (6 months Claude Ultra) | `https://claude.com/contact-sales/claude-for-oss` | \[ \] GitHub account >= 2 years old<br>\[ \] Active public OSS commits in last 90 days<br>\[ \] MIT License detected by GitHub<br>\[ \] Clear traction evidence (npm downloads, external contributors/PRs, or strong Ecosystem Impact write-up)<br>\[ \] GitHub OAuth ready |
| **OpenAI Codex for Open Source** (6 months ChatGPT Pro + API credits + conditional Codex Security) | `https://openai.com/form/codex-for-oss/` | \[ \] Public GitHub profile & `alfifauzan14/specflow` live<br>\[ \] Listed as Primary / Core Maintainer<br>\[ \] Clear `README.md` with live web URL & `npx @alfifauzan/specflow init` demo<br>\[ \] Active commits, releases, and green CI showing real maintenance |