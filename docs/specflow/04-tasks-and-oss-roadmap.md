# 04 — Vertical-Slice Engineering Task Breakdown & Release Roadmap

**Project:** SpecFlow (`alfifauzan14/specflow`)  
**Execution Model:** Atomic vertical slices with verifiable acceptance criteria (100% engineering-focused)

---

## Phase 0 — Repository & CI Foundation (Completed)

* [x] **T0.1 Create Public GitHub Repository:** Initialized `https://github.com/alfifauzan14/specflow` with **MIT License**, clean Node `.gitignore`, and clear English description.
* [x] **T0.2 Configure Root npm Workspaces:** Root `package.json` with `"workspaces": ["packages/*", "apps/*"]` and root scripts (`sync:catalog`, `sync:check`, `build`, `test`).
* [x] **T0.3 Add Repository Governance Files:** `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `.github/ISSUE_TEMPLATE/`, and `.github/PULL_REQUEST_TEMPLATE.md`.
* [x] **T0.4 Add GitHub Actions CI & Dependabot:** SHA-pinned `.github/workflows/ci.yml` (`Node 22`, `permissions: contents: read`) and grouped weekly `.github/dependabot.yml`.
* [x] **T0.5 Place Mascot & Spec Docs:** Added `apps/web/public/logo.png` and locked `docs/specflow/` dogfooding SpecFlow from commit #1.

---

## Phase 1 — Canonical 8-Skill Catalog & Sync Engine (Completed)

* [x] **T1.1–T1.8 Author All 8 Canonical Skills (`catalog/skills/`):** `deep-discover`, `spec-docs`, `db-schema`, `ui-system`, `build-slice`, `security-audit` (`context: fork`), `verify-qa`, and `ship-release` (`disable-model-invocation: true`), with explicit secret-read and destructive-command Hard Gates and deterministic `GATE: PASS` / `GATE: OPEN` handoffs.
* [x] **T1.9 Build `scripts/sync-catalog.mjs`:** Validates frontmatter, negative triggers, `< 500` line caps, required references, Finish Gates, and zero placeholders; bundles skills into `packages/cli/catalog/skills/` and generates `apps/web/src/data/skills.json`.

---

## Phase 2 — Interactive CLI (`packages/cli`) & Test Suite (Completed)

* [x] **T2.1–T2.6 Build & Test `@alfifauzan/specflow` CLI:** Implemented `detector.ts`, `catalog.ts` (strict `^[a-z0-9-]+$` allowlist), `merger.ts` (sentinel MD, union JSON + malformed fallback, TOML sandbox), 3 adapters (`claude`, `codex`, `universal`), 4 commands (`init`, `add`, `list`, `doctor` with 8 checks), and 25 isolated Vitest unit & E2E tests.

---

## Phase 3 — Interactive 3D Web Showcase & Multi-Page Docs (Completed)

* [x] **T3.1–T3.7 Build & Deploy `apps/web`:** Studio White (`#FFFFFF` / `#F6F7F8`) React + Vite + Tailwind + Three.js landing page (`#/`), 6-page hash docs (`#/docs/<slug>`), high-resolution 3D Patch Console, responsive animated 4-stage workflow, tactile guardrail toggles, human-readable 8-skill modal, collapsible FAQ accordion, `public/_headers`, and `1200x630` Hero `og-preview.png` deployed at `https://specflow.alfifauzan897.workers.dev`.

---

## Phase 4 — Public `v0.1.0` & `v0.1.1` Releases (Completed)

* [x] **T4.1 Publish CLI to npm:** Verified tarball with `npm pack --dry-run` and published `@alfifauzan/specflow@0.1.0` and `0.1.1`.
* [x] **T4.2 Smoke Test Public `npx`:** Verified `npx @alfifauzan/specflow@latest init --yes --dry-run` in a clean temp directory outside the monorepo.
* [x] **T4.3 Ship Community Override Presets & Guides:** Merged `docs/ci-integration.md`, `examples/overrides/` (`nextjs-app-router`, `laravel-inertia`, `flutter`, `go-rest-api`), and `docs/i18n/id.md`.
* [x] **T4.4 Create GitHub Releases `v0.1.0` & `v0.1.1`:** Tagged releases with full `CHANGELOG.md` notes and verified green CI on `main`.

---

## Phase 5 — `v0.2.0` Engineering Upgrade (Field-Tested Skill Hardening, `/change-spec`, `--target`, `status` & `override`, 90% Coverage)

See [`docs/specflow/06-daily-maintainer-playbook.md`](./06-daily-maintainer-playbook.md) for the day-by-day execution sequence.

* [x] **T5.1 Complete Skill Reference Pack (8/8 Skills):** Add `references/adr-and-slice-patterns.md` (`spec-docs`), `references/slice-execution-checklist.md` (`build-slice`), and `references/release-gate-checklist.md` (`ship-release`), and update `scripts/sync-catalog.mjs` to enforce all 8 skills' required references.
* [x] **T5.2 Deepen Existing Skill References:** Expand `deep-discover/references/question-bank.md` (multi-tenancy, rate limiting, PII retention, background retries, API versioning) and `security-audit/references/owasp-stride.md` (prompt injection, SSRF, mass assignment, supply-chain lockfiles).
* [x] **T5.3 Add Golden Reference Artifacts:** Author `examples/reference-output/05-db-schema.md` and `examples/reference-output/08-qa-checklist.md` (both ending in `GATE: PASS`) and link them from `README.md`.
* [x] **T5.4 Implement `specflow status [--json]`:** Add `packages/cli/src/commands/status.ts` parsing `docs/specflow/01`–`08` artifacts, Finish Gates (`GATE: PASS` / `GATE: OPEN` / `MISSING`), remaining unchecked tasks in `04-tasks.md`, and recommended next skill command — with full Vitest coverage.
* [x] **T5.5 Field-Tested Skill Hardening & Agnostic References (P0/P1):** Upgrade `verify-qa` with an Anti Paper Compliance Live Browser Runtime Hard Gate (non-HTTPS/LAN APIs such as `crypto.randomUUID()`, `@media print`, rapid state transitions, `0` console/network errors); upgrade `security-audit` with `npm audit --omit=dev` (prod vs. dev separation) and a Compatibility Gate before suggesting major upgrades; upgrade `deep-discover` to prefer interactive multiple-choice prompts with `A/B/C (Recommended)` fallback; and scrub internal SpecFlow repo references from `edge-case-matrix.md`, `owasp-stride.md`, and `anti-slop-ui.md`.
* [x] **T5.6 Add Built-In Companion Skill `/change-spec` (P0 Anti Spec Drift):** Author `catalog/skills/change-spec/SKILL.md` + `references/impact-propagation-checklist.md` as an auto-included companion skill alongside the 8 core pipeline stages (`01`–`08`); synchronize across `scripts/sync-catalog.mjs`, `packages/cli` (`init`, `add`, `list`, `doctor`), Vitest suites, and a flat companion strip in `apps/web/src/components/SkillsGrid.tsx`.
* [ ] **T5.7 Add Clean `--target` Flag & Adapter-Aware `doctor` (P1):** Add `--target <claude|codex|cursor|antigravity|universal|all>` to `packages/cli/src/commands/init.ts` (keeping `--agents` backward-compatible) and update `packages/cli/src/commands/doctor.ts` so Checks 4–6 pass cleanly under `--strict` on single-agent repositories, with full Vitest coverage.
* [ ] **T5.8 Bundle Stack Overrides in Sync Engine:** Extend `scripts/sync-catalog.mjs` to validate `examples/overrides/<stack>/*.md` (strict folder/filename allowlist, zero placeholders, zero secret-read overrides) and bundle them into `packages/cli/catalog/overrides/`.
* [ ] **T5.9 Implement `specflow override <stack>` + Smart Stack Detection:** Add `packages/cli/src/commands/override.ts` (`--list`, `--dry-run`, `--force`, strict `^[a-z0-9-]+$` + allowlist path-traversal blocking) and upgrade `src/core/detector.ts` to suggest matching stack presets after `specflow init`.
* [ ] **T5.10 Expand CLI Test Suite (`>= 90%` Coverage):** Add dedicated Vitest suites for `detector.ts`, `list.ts`, `add.ts`, `status.ts`, `override.ts`, and `--target` / adapter-aware `doctor` covering happy paths, malformed files, `--dry-run`, and path-traversal rejection.
* [ ] **T5.11 Sync Docs & Ship `v0.2.0`:** Update `#/docs/quickstart`, `#/docs/skills`, `#/docs/agents`, `#/docs/overrides`, `README.md`, `packages/cli/README.md`, `docs/i18n/id.md`, and `CHANGELOG.md`; verify `sync:check`, full build, tests, and `npm pack --dry-run`; tag and release `v0.2.0`.

**Phase 5 Verification:** `npm run sync:check`, `npm run typecheck`, `npm run build`, `npm test` (all suites passing, `>= 90%` CLI coverage), and clean `npm --workspace=packages/cli pack --dry-run`.

---

## Phase 6 — `v0.3.0` Engineering Upgrade (Skill Lifecycle, Doctor Checks 9–10, Web Reference Inspector)

* [ ] **T6.1 Implement `specflow diff [--json]` & `specflow update [--dry-run] [--force]`:** Add SHA-256 content-digest comparison between installed `.claude/skills/` / `.agents/skills/` and bundled canonical skills so users can safely upgrade skills without clobbering local customizations or `.specflow/overrides/`.
* [ ] **T6.2 Extend `specflow doctor` to 10 Deterministic Checks:** Add Check 9 (validate `.specflow/overrides/*.md` filenames, placeholders, and unsafe secret-read directives) and Check 10 (verify installed skills include all required `references/` files).
* [ ] **T6.3 Expose Skill `references/` in `apps/web` Modal:** Serialize bundled `references/` arrays into `apps/web/src/data/skills.json` and add a clean flat `References` tab inside the `SkillsGrid.tsx` Skill Overview Modal (preserving zero gradients, zero pill badges, and responsive `375px` / `820px` / `1440px` layouts).
* [ ] **T6.4 Add New Stack Presets (`examples/overrides/`):** Add `python-fastapi`, `sveltekit`, and `react-native-expo` presets and register them in the bundled override catalog.
* [ ] **T6.5 Verify & Ship `v0.3.0`:** Run full verification gate (`sync:check`, `build`, `test`, mobile/desktop visual QA), update `CHANGELOG.md`, tag `v0.3.0`, and publish cleanly.
