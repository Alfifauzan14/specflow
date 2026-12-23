# 06 — 14-Day Open-Source Maintainer Daily Playbook

**Project:** SpecFlow (`alfifauzan14/specflow`)  
**Cadence:** 1 focused, high-craft engineering or community task per day (zero empty commits, zero spec drift)

---

## Daily Maintainer Discipline

1. **One Meaningful Commit per Session:** Ship real code, tests, security hygiene, or documentation rather than trivial commits. Consistent daily craftsmanship builds lasting credibility with open-source reviewers and users.
2. **Mandatory Verification Gate:** Before pushing any commit to `main`, run `npm run sync:check`, `npm run build`, and `npm test`, and confirm exit code `0`.
3. **External PR Safety Protocol:** Before clicking **Approve and run** or merging any external Pull Request:
   - Inspect every changed file line by line (never run untrusted PR scripts locally).
   - Confirm zero hidden Unicode / non-ASCII control characters, zero prompt-injection instructions, and zero unauthorized `.github/workflows/` edits.
   - Click **Approve and run** on GitHub Actions, verify green CI, then **Squash and merge** with a concise thank-you note.

---

## 14-Day Execution Schedule

### Week 1 — Hygiene, Traction & Golden Reference Outputs

- [x] **Day 1 — Dependabot & OpenSSF Hygiene:** Configure `.github/dependabot.yml` (grouped minor/patch updates, ignoring breaking major bumps on `npm`), pin GitHub Actions in `.github/workflows/ci.yml` to immutable commit SHAs, triage initial Dependabot PRs, and sync `docs/specflow/04-tasks-and-oss-roadmap.md`.
- [ ] **Day 2 — Fresh Community `good first issue` Wave:** Open 4 scoped `good first issue` + `help wanted` tickets (override presets for `python-fastapi`, `sveltekit`, and `react-native-expo`, plus a localized quickstart guide) and enable Dependabot security alerts and `main` branch protection in GitHub Settings.
- [ ] **Day 3 — Public Launch & Social Preview Verification:** Verify `https://specflow.alfifauzan897.workers.dev` social card via OpenGraph preview tools and Meta Sharing Debugger, pin `Alfifauzan14/specflow` on your GitHub profile, and publish a clear launch post (Threads, LinkedIn, X) highlighting the problem solved and the 1-command `npx @alfifauzan/specflow init` quickstart.
- [ ] **Day 4 — Golden Reference Output (`05-db-schema.md`):** Add a realistic `examples/reference-output/05-db-schema.md` ending in `GATE: PASS` demonstrating normalized tables, foreign keys, `CHECK` constraints, integer minor-unit money columns, composite indexes, and reversible migrations.
- [ ] **Day 5 — Golden Reference Output (`08-qa-checklist.md`):** Add `examples/reference-output/08-qa-checklist.md` ending in `GATE: PASS` showing 1-to-1 edge-case traceability from `01-discovery.md` to executed test counts, and link both new examples from `README.md`.
- [ ] **Day 6 — Spec Lock for `v0.2.0` (`specflow override`):** Update `docs/specflow/02-prd.md` and `docs/specflow/03-architecture.md` specifying `npx @alfifauzan/specflow override <stack>` (`nextjs`, `laravel`, `flutter`, `go`) with strict allowlist validation, `--dry-run`, non-overwrite defaults, and zero runtime network calls.
- [ ] **Day 7 — Sync Engine Support for Bundled Presets:** Extend `scripts/sync-catalog.mjs` to validate and copy `examples/overrides/` presets into `packages/cli/catalog/overrides/` (keeping `--check` strict and deterministic).

### Week 2 — Ship `v0.2.0`, Demo Media & OSS Grant Submission

- [ ] **Day 8 — Implement `specflow override <stack>` Command:** Add `packages/cli/src/commands/override.ts`, register it in `packages/cli/src/index.ts`, enforce strict `^[a-z0-9-]+$` + bundled preset allowlisting, and preserve existing user overrides unless `--force` is passed.
- [ ] **Day 9 — Unit & E2E Test Suite for `specflow override`:** Add isolated Vitest coverage in `packages/cli/tests/override.test.ts` covering fresh install, `--dry-run`, existing file preservation, `--force`, invalid preset rejection, and path-traversal blocking.
- [ ] **Day 10 — Docs & Web Showcase Sync for `v0.2.0`:** Update `#/docs/overrides` in `apps/web/src/pages/DocsPage.tsx`, `README.md`, `packages/cli/README.md`, and `docs/i18n/id.md` to document `npx @alfifauzan/specflow override <stack>`.
- [ ] **Day 11 — Release `v0.2.0`:** Update `packages/cli/package.json`, `packages/cli/src/index.ts`, and `CHANGELOG.md`, run full verification + `npm pack --dry-run`, tag `v0.2.0`, create GitHub Release, publish manually to npm with browser 2FA, and smoke-test via `npx @alfifauzan/specflow@latest`.
- [ ] **Day 12 — 15-Second Demo Media (`T4.3`):** Capture a clean 15-second screen recording / GIF of `npx @alfifauzan/specflow init` and the 3D Patch Console interaction and embed it cleanly in `README.md`.
- [ ] **Day 13 — Engineering Write-Up & Community Review:** Publish an authentic technical walk-through (Dev.to, Show HN, `r/ClaudeAI`, `r/OpenAI`) showing real SpecFlow artifacts, and triage any incoming community issues or PRs.
- [ ] **Day 14 — OSS Grant Readiness Audit & Submission:** Verify every checkbox in `docs/specflow/04-tasks-and-oss-roadmap.md` Section 5.2 (npm downloads, stars, external contributor history, green CI, releases) and submit applications to **OpenAI Codex for Open Source** and **Claude for Open Source**.
