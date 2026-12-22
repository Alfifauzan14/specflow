# Changelog

All notable changes to **SpecFlow** (`alfifauzan14/specflow`) are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.1.1] — 2026-12-22

### Security
- **Explicit Hard Gates Across All 8 Skills:** Reinforced every canonical skill in `catalog/skills/` (bundled into `packages/cli/catalog/skills/`) with explicit prohibitions against inspecting `.env`, `.env.*`, `*.pem`, or `*.key` files and running destructive auto-commands (`rm -rf`, `git push --force`).
- **Web Security Headers & Open Graph Metadata:** Hardened `apps/web/public/_headers` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and added full Open Graph and Twitter preview tags in `apps/web/index.html`.

### Changed
- **Live Cloudflare Showcase URL:** Updated `README.md` and `packages/cli/README.md` to link directly to `https://specflow.alfifauzan897.workers.dev`.

### Added
- **Node 22 GitHub Actions CI:** Added `.github/workflows/ci.yml` running `sync:check`, CLI build + Vitest suite, and `apps/web` production build on `ubuntu-latest` for every push to `main` and pull request.

## [0.1.0] — 2026-12-22

### Added
- **Canonical 8-Skill Pipeline (`catalog/skills/`):**
  - `01 deep-discover` (+ `references/question-bank.md`) — multi-round discovery interview with zero premature coding.
  - `02 spec-docs` — compiles discovery into `02-prd.md`, `03-architecture.md` (with ADR trade-off table), `04-tasks.md`, and root `AGENTS.md`.
  - `03 db-schema` (+ `references/schema-hard-gates.md`) — normalized DDL, integer minor-unit currency, composite indexes, and reversible migrations.
  - `04 ui-system` (+ `references/anti-slop-ui.md`, `references/layout-gate.md`) — flat accessible tokens, anti-slop bans, and 3-viewport layout gates.
  - `05 build-slice` — strictly one unchecked vertical slice at a time with tests before ticking checkboxes.
  - `06 security-audit` (`context: fork` + `references/owasp-stride.md`) — isolated STRIDE-lite audit with `file:line` findings and patches.
  - `07 verify-qa` (+ `references/edge-case-matrix.md`) — 1-to-1 discovery edge-case traceability with real executed counts.
  - `08 ship-release` (`disable-model-invocation: true`) — manual-only release checklist blocking on Critical/High findings without auto-pushing.
  - Progressive Disclosure, Anti-Slop Principles (`C-1`–`C-5`), Hard Gates vs. Purpose Gates, `.specflow/overrides/<skill>.md` support, and deterministic `GATE: PASS` / `GATE: OPEN` handoffs.
- **Interactive CLI (`packages/cli`, npm package `@alfifauzan/specflow`, bin `specflow`):**
  - `init` (`--yes`, `--agents`, `--no-guardrails`, `--dry-run`), `add <skill>` (`--force`), `list` (`--installed`, `--json`), and `doctor` (`--strict`, `--json`).
  - Non-destructive Markdown sentinel merging (`<!-- specflow:start -->` / `<!-- specflow:end -->`), union JSON merging with malformed-JSON `.specflow-suggested.json` fallback, and top-level TOML `workspace-write` sandbox merging.
  - 8 deterministic `specflow doctor` checks including `docs/specflow/` unresolved placeholder & AI-slop buzzword scanning.
  - 25 isolated Vitest unit and E2E tests (`packages/cli/tests/`).
- **Single-Source-of-Truth Sync Engine (`scripts/sync-catalog.mjs`):**
  - Validates frontmatter, negative triggers, `< 500` line caps, required references, Finish Gates, and zero placeholders; bundles skills into `packages/cli/catalog/` and syncs `apps/web/src/data/skills.json`.
- **Interactive 3D Web Showcase & Multi-Page Docs (`apps/web/`):**
  - Studio White (`#FFFFFF` / `#F6F7F8`) landing showcase (`#/`) with Three.js 3D Patch Console, 4-stage animated workflow, interactive safety guardrails, human-readable 8-skill overview modals, and collapsible FAQ accordion.
  - 6-page hash-routed documentation (`#/docs/quickstart` through `#/docs/doctor`) with left sticky sidebar on desktop and right-side slide-over drawer on mobile.
- **Golden Reference Outputs & OSS Governance:**
  - `examples/reference-output/01-discovery.md` and `07-security-report.md` ending in `GATE: PASS`.
  - GitHub Actions CI, issue/PR templates, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, and MIT `LICENSE`.

### Security
- Zero runtime network calls and zero telemetry in `packages/cli`.
- Strict `^[a-z0-9-]+$` + bundled-catalog allowlist blocking path-traversal attacks in `specflow add`.
- Opt-in `.claude/settings.json` secret read deny rules (`Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, `Read(**/*.key)`).
- Static Cloudflare Pages security headers (`apps/web/public/_headers`).

[0.1.1]: https://github.com/alfifauzan14/specflow/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/alfifauzan14/specflow/releases/tag/v0.1.0
