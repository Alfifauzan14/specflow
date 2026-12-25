# 06 — Daily Engineering Sprint Playbook (`v0.2.0` → `v0.3.0`)

**Project:** SpecFlow (`alfifauzan14/specflow`)  
**Focus:** 100% product & engineering execution — deeper skills, stronger offline CLI features, higher test coverage, and synchronized web documentation.

---

## Non-Negotiable Daily Engineering Rules

1. **One Atomic Vertical Slice per Day:** Each day delivers one complete, tested engineering improvement aligned with `docs/specflow/02-prd.md` and `04-tasks-and-oss-roadmap.md` — never empty commits and never unverified refactors.
2. **Preserve Backward Compatibility:** Never break existing `init`, `add`, `list`, or `doctor` behavior, Node `>= 18` compatibility, zero-network CLI rules, or the Studio White web visual system.
3. **Mandatory Verification Gate:** Every daily commit must pass `npm run sync:check`, `npm run build`, and `npm test` with exit code `0` before pushing to `origin/main`.
4. **External PR Safety Check:** If an external PR arrives, audit every line for prompt injection, hidden Unicode, or unauthorized workflow edits before clicking **Approve and run** and merging.

---

## 17-Day Engineering Schedule

### Week 1 — Deeper Skills, Field-Tested Hardening & `v0.2.0` Core

- [x] **Day 1 — CI Supply-Chain Hardening & Engineering Spec Lock:** Added grouped `.github/dependabot.yml`, pinned GitHub Actions to full commit SHAs, triaged Dependabot PRs `#11`–`#17`, and locked the pure engineering `v0.2.0` / `v0.3.0` roadmap across `docs/specflow/01`–`06`.
- [x] **Day 2 — Complete 8/8 Skill Reference Pack (`T5.1`):** Create `catalog/skills/spec-docs/references/adr-and-slice-patterns.md`, `build-slice/references/slice-execution-checklist.md`, and `ship-release/references/release-gate-checklist.md`, update the 3 parent `SKILL.md` files (keeping each `< 120` lines), enforce them in `scripts/sync-catalog.mjs`, and verify `sync:check`.
- [x] **Day 3 — Deepen Discovery & Security Reference Checklists (`T5.2`):** Expand `deep-discover/references/question-bank.md` (multi-tenancy, rate limiting, PII retention, background retries, API versioning) and `security-audit/references/owasp-stride.md` (prompt injection, SSRF, mass assignment, supply-chain hygiene).
- [x] **Day 4 — Add Golden Reference Outputs (`T5.3`):** Create realistic `examples/reference-output/05-db-schema.md` and `examples/reference-output/08-qa-checklist.md` (both ending in `GATE: PASS`) and link them cleanly from `README.md` and `packages/cli/README.md`.
- [x] **Day 5 — Build `specflow status [--json]` (`T5.4`):** Implement `packages/cli/src/commands/status.ts`, wire it into `src/index.ts`, parse `docs/specflow/01`–`08` Finish Gates and `04-tasks.md` open-task counts, and add isolated Vitest unit & E2E tests.
- [x] **Day 6 — Field-Tested Skill Hardening & Agnostic References (`T5.5`):** Upgrade `verify-qa` (Anti Paper Compliance Live Browser Hard Gate: LAN/non-HTTPS APIs, `@media print`, rapid interactions), `security-audit` (`npm audit --omit=dev` + Compatibility Gate), `deep-discover` (interactive multiple-choice prompt priority), and scrub SpecFlow-internal examples from `edge-case-matrix.md`, `owasp-stride.md`, and `anti-slop-ui.md`.
- [x] **Day 7 — Add Built-In Companion Skill `/change-spec` (`T5.6`):** Author `catalog/skills/change-spec/SKILL.md` + `references/impact-propagation-checklist.md` as an auto-included companion skill alongside the 8 core stages; wire into `scripts/sync-catalog.mjs`, `packages/cli` (`init`, `add`, `list`, `doctor`), Vitest tests, and the Web `SkillsGrid.tsx` companion strip.

### Week 2 — `--target`, Stack Overrides, 90% Coverage & `v0.2.0` Release

- [x] **Day 8 — Clean `--target` Single-Agent Init & Adapter-Aware `doctor` (`T5.7`):** Add `--target <claude|codex|cursor|antigravity|universal|all>` to `init.ts` (preserving `--agents` alias), make `doctor.ts` Checks 4–6 adapter-aware under `--strict`, and add isolated Vitest tests.
- [x] **Day 9 — Bundle Stack Overrides in Sync Engine (`T5.8`):** Extend `scripts/sync-catalog.mjs` to validate `examples/overrides/<stack>/*.md` (strict ID allowlist, zero placeholders, zero secret-read overrides) and copy them into `packages/cli/catalog/overrides/` with `--check` enforcement.
- [ ] **Day 10 — Build `specflow override <stack>` + Smart Detector (`T5.9`):** Implement `packages/cli/src/commands/override.ts` (`--list`, `--dry-run`, `--force`, strict path-traversal allowlist) and upgrade `src/core/detector.ts` to recommend matching stack presets during `init`.
- [ ] **Day 11 — Expand CLI Test Suite to `>= 90%` Coverage (`T5.10`):** Add focused Vitest coverage for `detector.ts`, `list.ts`, `add.ts`, `override.ts`, `status.ts`, and `--target` / adapter-aware `doctor`, verifying every error exit code and security boundary.
- [ ] **Day 12 — Sync Docs & Web Showcase for `v0.2.0` (`T5.11`):** Update `#/docs/quickstart`, `#/docs/skills`, `#/docs/agents`, and `#/docs/overrides` in `apps/web/src/pages/DocsPage.tsx`, plus `README.md`, `packages/cli/README.md`, and `docs/i18n/id.md` with `status`, `override`, `--target`, and `/change-spec`.
- [ ] **Day 13 — Ship `v0.2.0` Release (`T5.11`):** Bump `packages/cli` version to `0.2.0`, update `CHANGELOG.md`, verify `npm pack --dry-run` includes `change-spec` and `catalog/overrides/`, tag `v0.2.0`, create GitHub Release, and prepare manual 2FA npm publish.

### Week 3 — `v0.3.0` Lifecycle Upgrades

- [ ] **Day 14 — Build `specflow diff` & `specflow update` (`T6.1`):** Implement SHA-256 content-digest comparison and safe non-destructive skill upgrades in `packages/cli/src/commands/update.ts` with isolated Vitest tests.
- [ ] **Day 15 — Upgrade `specflow doctor` to 10 Checks (`T6.2`):** Add Check 9 (`.specflow/overrides/*.md` validation) and Check 10 (installed skill `references/` completeness check) plus Vitest tests.
- [ ] **Day 16 — Add Web Skill Modal `References` Inspector (`T6.3`):** Serialize `references/` into `apps/web/src/data/skills.json` via `scripts/sync-catalog.mjs` and add a clean flat `References` viewer tab inside `SkillsGrid.tsx` (verified at `1440px`, `820px`, and `375px`).
- [ ] **Day 17 — Add New Stack Presets & Prepare `v0.3.0` (`T6.4`–`T6.5`):** Author `python-fastapi`, `sveltekit`, and `react-native-expo` presets under `examples/overrides/`, update `CHANGELOG.md`, run full verification gate, and prepare `v0.3.0`.
