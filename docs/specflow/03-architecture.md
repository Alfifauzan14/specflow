# 03 — Technical Architecture & Monorepo Specification

**Project:** SpecFlow (`alfifauzan14/specflow`)  
**Architecture Style:** Lightweight npm Workspaces Monorepo (Zero-Drift Single Source of Truth)

---

## 1. Monorepo Directory Structure

```text
specflow/
├── .github/
│   ├── dependabot.yml                  # Grouped weekly minor/patch npm + Actions updates
│   ├── FUNDING.yml
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   ├── skill_override_idea.md
│   │   └── skill_proposal.md
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       └── ci.yml                      # SHA-pinned Node 22 CI: sync:check, CLI, Web
├── catalog/
│   └── skills/                         # SINGLE SOURCE OF TRUTH for 8 core skills + companion + references/
│       ├── deep-discover/
│       │   ├── SKILL.md
│       │   └── references/question-bank.md
│       ├── spec-docs/
│       │   ├── SKILL.md
│       │   └── references/adr-and-slice-patterns.md
│       ├── db-schema/
│       │   ├── SKILL.md
│       │   └── references/schema-hard-gates.md
│       ├── ui-system/
│       │   ├── SKILL.md
│       │   └── references/{anti-slop-ui,layout-gate}.md
│       ├── build-slice/
│       │   ├── SKILL.md
│       │   └── references/slice-execution-checklist.md
│       ├── security-audit/
│       │   ├── SKILL.md
│       │   └── references/owasp-stride.md
│       ├── verify-qa/
│       │   ├── SKILL.md
│       │   └── references/edge-case-matrix.md
│       ├── ship-release/
│       │   ├── SKILL.md
│       │   └── references/release-gate-checklist.md
│       └── change-spec/                        # Built-in helper skill (shipped v0.2.0)
│           ├── SKILL.md
│           └── references/impact-propagation-checklist.md
├── examples/
│   ├── overrides/                      # Canonical community stack override presets
│   │   ├── README.md
│   │   ├── nextjs-app-router/
│   │   ├── laravel-inertia/
│   │   ├── flutter/
│   │   └── go-rest-api/
│   └── reference-output/               # Golden GATE: PASS example artifacts
│       ├── 01-discovery.md
│       ├── 05-db-schema.md
│       ├── 07-security-report.md
│       └── 08-qa-checklist.md
├── packages/
│   └── cli/                            # Published npm package: "@alfifauzan/specflow" (bin: "specflow")
│       ├── catalog/                    # Auto-generated at build time (gitignored)
│       │   ├── skills/                 # Bundled canonical skills + references/
│       │   └── overrides/              # Bundled stack presets (shipped v0.2.0)
│       ├── src/
│       │   ├── index.ts                # Commander entry point
│       │   ├── commands/
│       │   │   ├── init.ts
│       │   │   ├── add.ts
│       │   │   ├── list.ts
│       │   │   ├── doctor.ts
│       │   │   ├── status.ts           # Shipped in v0.2.0 (T5.4)
│       │   │   ├── override.ts         # Shipped in v0.2.0 (T5.9)
│       │   │   └── update.ts           # Planned v0.3.0 (diff + update)
│       │   ├── core/
│       │   │   ├── detector.ts         # Stack & existing agent config detection
│       │   │   ├── catalog.ts          # Bundled skill/override loader & frontmatter parser
│       │   │   ├── merger.ts           # Safe non-destructive JSON/TOML/MD merger
│       │   │   └── types.ts
│       │   └── adapters/
│       │       ├── shared.ts
│       │       ├── claude.ts           # .claude/skills/, CLAUDE.md, settings.json
│       │       ├── codex.ts            # .agents/skills/, .codex/config.toml
│       │       └── universal.ts        # Root AGENTS.md + .agents/skills/
│       ├── tests/
│       │   ├── merger.test.ts
│       │   ├── doctor.test.ts
│       │   └── init.e2e.test.ts
│       ├── package.json
│       └── tsconfig.json
├── apps/
│   └── web/                            # Static React + Vite + Tailwind + Three.js
│       ├── public/
│       │   ├── _headers                # Cloudflare static security headers
│       │   ├── logo.png                # Transparent tightly-cropped SpecFlow mascot (512x512)
│       │   ├── favicon.png             # 128x128 icon
│       │   └── og-preview.png          # 1200x630 Hero Open Graph card
│       ├── src/
│       │   ├── data/skills.json        # Auto-generated from catalog/skills/
│       │   ├── types/skill.ts
│       │   ├── pages/DocsPage.tsx      # 6-page #/docs/<slug> technical guide
│       │   ├── components/
│       │   │   ├── BrandLogos.tsx
│       │   │   ├── Navbar.tsx
│       │   │   ├── Hero.tsx
│       │   │   ├── SpecMachine3D.tsx
│       │   │   ├── WorkflowFlow.tsx
│       │   │   ├── BentoSection.tsx
│       │   │   ├── SkillsGrid.tsx
│       │   │   ├── FaqSection.tsx
│       │   │   └── Footer.tsx
│       │   ├── App.tsx                 # Lightweight hash router (#/ and #/docs/<slug>)
│       │   ├── main.tsx
│       │   └── index.css
│       ├── index.html
│       ├── package.json
│       ├── tailwind.config.js
│       └── vite.config.ts
├── docs/
│   ├── assets/pipeline-overview.svg
│   ├── ci-integration.md
│   ├── i18n/id.md
│   └── specflow/                       # Dogfooded SpecFlow docs for this repo itself
├── scripts/
│   └── sync-catalog.mjs                # Validates catalog/skills/ & syncs CLI + Web
├── AGENTS.md                           # Master agent rules for contributors
├── CLAUDE.md                           # Imports @AGENTS.md
├── CHANGELOG.md
├── LICENSE                             # MIT License
├── README.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
└── package.json                        # Root npm workspaces config
```

---

## 2. Single-Source-of-Truth Build Pipeline (`scripts/sync-catalog.mjs`)

To eliminate rule drift between canonical skills, stack override presets, the published npm CLI, and the Web Showcase:

1. **Validation Phase:**
   * Scans `catalog/skills/*/SKILL.md` and `references/*.md`.
   * Parses YAML frontmatter and asserts:
     * `name` matches folder name, lowercase kebab-case, `< 64` chars.
     * `description` is non-empty, `< 1024` chars, and includes `"Do not use"`.
     * Total line count `< 500`.
     * `security-audit` contains `context: fork`.
     * `ship-release` contains `disable-model-invocation: true`.
     * Required `references/` files exist, deterministic `GATE: PASS` / `GATE: OPEN` finish gate is present, and zero unresolved placeholders appear.
   * **Planned `v0.2.0` Extension:** Validate `examples/overrides/<stack>/*.md` (stack folder matches `^[a-z0-9-]+$`, override filenames match canonical skill IDs or `README.md`, zero placeholders, zero secret-read overrides).
2. **CLI Bundling Phase:**
   * Copies `catalog/skills/` (including `references/`) into `packages/cli/catalog/skills/`.
   * **Planned `v0.2.0` Extension:** Copies validated `examples/overrides/` presets into `packages/cli/catalog/overrides/` so `specflow override` runs 100% offline.
3. **Web Data Phase:**
   * Serializes parsed metadata and raw `SKILL.md` bodies into `apps/web/src/data/skills.json`.
   * **Planned `v0.3.0` Extension:** Include structured `references: Array<{ fileName: string; content: string }>` per skill in `skills.json` so users can inspect deep reference checklists inside the Web Skill Modal.
4. **CI Enforcement (`--check` flag):**
   * `node scripts/sync-catalog.mjs --check` exits with code `1` in GitHub Actions if any skill or override fails validation or if `apps/web/src/data/skills.json` is stale.

---

## 3. CLI Internal Architecture (`packages/cli`)

### 3.1 Runtime Stack

* **Node.js:** `>= 18.0.0` (ESM, `"type": "module"`)
* **Language:** TypeScript 5 (`strict: true`, zero `any`, compiled via `tsup` into `dist/index.js` with `#!/usr/bin/env node`)
* **Dependencies (Minimal Surface):** `commander` (v13.x for Node >= 18), `@clack/prompts` (v0.10.x for Node >= 18), `picocolors`.
* **Testing:** `vitest` using isolated OS temp directories (`fs.mkdtempSync`) covering unit tests and built-binary subprocess E2E runs.

### 3.2 Cross-Agent Adapter Mapping

| Adapter | Skill Directory | Project Rules File | Security Guardrail File | Native Trigger |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/<name>/SKILL.md` | `CLAUDE.md` (imports `@AGENTS.md`) | `.claude/settings.json` (`permissions.deny`) | `/<skill-name>` |
| **OpenAI Codex CLI** | `.agents/skills/<name>/SKILL.md` | `AGENTS.md` | `.codex/config.toml` (`sandbox_mode = "workspace-write"`) | `$<skill-name>` |
| **Universal / IDE Agents** | `.agents/skills/<name>/SKILL.md` | `AGENTS.md` | Documented in `AGENTS.md` | `@<skill-name>` |

### 3.3 Safe Merger & Module Contracts (`src/core/`)

* **Markdown Merger (`merger.ts`):** Replaces only content between `<!-- specflow:start -->` and `<!-- specflow:end -->`; custom sections stay untouched byte-for-byte.
* **JSON Merger (`merger.ts`):** Strict `JSON.parse`, deduplicated union on `permissions.deny`, and `.claude/settings.specflow-suggested.json` fallback on malformed JSON.
* **TOML Merger (`merger.ts`):** Preserves any existing top-level `sandbox_mode` setting.
* **Pipeline Inspector (`commands/status.ts`):** Pure read-only parser reading `docs/specflow/01-discovery.md` through `08-qa-checklist.md` (extracting the last `GATE: PASS` / `GATE: OPEN` marker and `[ ]` vs `[x]` counts in `04-tasks.md`).
* **Planned `v0.2.0` Single-Agent `--target` & Adapter-Aware `doctor`:** `init.ts` maps `--target claude|codex|cursor|antigravity|universal|all` cleanly (keeping `--agents` backward-compatible), while `doctor.ts` only audits Claude/Codex guardrails when those adapters are configured in the workspace.
* **Planned `v0.2.0` Built-In Companion Skill (`change-spec`):** Auto-included alongside the 8 core stages in `sync-catalog.mjs` and `catalog.ts` (`role: 'companion'`), leaving the 8-stage pipeline status and 3D console dial (`01–08`) intact.
* **Planned `v0.2.0` Preset Installer (`commands/override.ts`):** Loads bundled presets from `packages/cli/catalog/overrides/<stack>/`, validates `<stack>` against `^[a-z0-9-]+$` and bundled allowlist, writes to `.specflow/overrides/<skill>.md` without clobbering existing files unless `--force` is specified.
* **Planned `v0.3.0` Lifecycle Diff/Update (`commands/update.ts`):** Computes SHA-256 content digests comparing installed `.claude/skills/` / `.agents/skills/` files against bundled `packages/cli/catalog/skills/` files to safely upgrade outdated skills without clobbering local customizations.

---

## 4. Web Showcase Architecture (`apps/web`)

### 4.1 Frontend Stack & Routing

* **Framework:** React 18 + TypeScript + Vite 6 + Tailwind CSS 3.
* **Client-Side Routing:** Native `window.location.hash` routing (`#/` minimal landing + `#/docs/<slug>` 6-page docs) with `overflow-x-clip` root so sticky sidebars never break.
* **3D Engine:** Lazy-loaded Three.js (`THREE.WebGLRenderer`, `ACESFilmicToneMapping`, `SRGBColorSpace`, procedural PBR hardware console, `2048x1024` OLED texture, zero external `.glb` downloads).
* **Icons:** `lucide-react` (`strokeWidth={1.5}`) + `BrandLogos.tsx` authentic inline SVGs.

### 4.2 3D Performance & Cleanup Contract (`SpecMachine3D.tsx`)

* Cap pixel ratio: `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`.
* Dispose all geometries, materials, textures, `ResizeObserver`, and `requestAnimationFrame` on unmount.
* Respect `prefers-reduced-motion: reduce` and render a static SVG fallback if WebGL initialization throws.

---

## 5. CI/CD & Deployment Architecture

### 5.1 GitHub Actions (`.github/workflows/ci.yml`)

Runs on every push to `main` and every Pull Request on `ubuntu-latest` with `permissions: contents: read`, Node `22`, and full commit-SHA pinned actions:

1. `rm -rf package-lock.json && npm install` (clean Linux native Rollup binaries)
2. `npm run sync:check`
3. `npm run sync:catalog`
4. `npm --workspace=packages/cli run build && npm --workspace=packages/cli test`
5. `npm --workspace=apps/web run build`

### 5.2 Cloudflare Static Hosting (`apps/web`)

* **Live URL:** `https://specflow.alfifauzan897.workers.dev`
* **Build command:** `npm run sync:catalog && npm --workspace=apps/web run build`
* **Build output directory:** `apps/web/dist`
* **Edge security headers (`apps/web/public/_headers`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.

---

## 6. Security Threat Model

| Threat | Mitigation |
| :--- | :--- |
| **Path Traversal in `specflow add` / `override`** | Strictly validate IDs against `^[a-z0-9-]+$`, bundled allowlists, and resolved root prefix checks. Reject `..`, `/`, and `\`. |
| **Secret Exposure during Agent Sessions** | Opt-in `.claude/settings.json` denies `Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, `Read(**/*.key)`, reinforced explicitly in all 8 `SKILL.md` Hard Gates. |
| **Unintended Production Release** | `ship-release` enforces `disable-model-invocation: true` and forbids `git push --force` or auto-publishing. |
| **Supply Chain Tampering** | Minimal 3-package CLI dependency tree, SHA-pinned GitHub Actions, grouped weekly `.github/dependabot.yml` updates, manual browser-2FA npm publishing. |
