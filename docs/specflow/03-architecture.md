# 03 — Technical Architecture & Monorepo Specification

**Project:** SpecFlow (`alfifauzan14/specflow`)\
**Architecture Style:** Lightweight npm Workspaces Monorepo (Zero-Drift Single Source of Truth)

---

## 1. Monorepo Directory Structure

```text
specflow/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── skill_proposal.md
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       └── ci.yml                      # Lint, sync-check, CLI unit tests, Web build
├── catalog/
│   └── skills/                         # SINGLE SOURCE OF TRUTH for all 8 skills
│       ├── deep-discover/
│       │   ├── SKILL.md
│       │   └── references/
│       │       └── question-bank.md
│       ├── spec-docs/SKILL.md
│       ├── db-schema/SKILL.md
│       ├── ui-system/SKILL.md
│       ├── build-slice/SKILL.md
│       ├── security-audit/SKILL.md
│       ├── verify-qa/SKILL.md
│       └── ship-release/SKILL.md
├── packages/
│   └── cli/                            # Published npm package: "@alfifauzan/specflow" (bin: "specflow")
│       ├── catalog/                    # Auto-generated at build time (gitignored)
│       ├── src/
│       │   ├── index.ts                # Commander entry point (bin/specflow.js)
│       │   ├── commands/
│       │   │   ├── init.ts
│       │   │   ├── add.ts
│       │   │   ├── list.ts
│       │   │   └── doctor.ts
│       │   ├── core/
│       │   │   ├── detector.ts         # Stack & existing agent config detection
│       │   │   ├── catalog.ts          # Bundled skill loader & frontmatter parser
│       │   │   └── merger.ts           # Safe non-destructive JSON/TOML/MD merger
│       │   └── adapters/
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
│       │   ├── logo.png                # Polished SpecFlow mascot (1:1 flat vector)
│       │   └── favicon.png
│       ├── src/
│       │   ├── data/
│       │   │   └── skills.json         # Auto-generated from catalog/skills/
│       │   ├── types/
│       │   │   └── skill.ts            # Strict TypeScript interfaces for skills.json
│       │   ├── pages/
│       │   │   └── DocsPage.tsx        # Dedicated #/docs technical guide & CI reference
│       │   ├── components/
│       │   │   ├── BrandLogos.tsx      # Authentic inline SVGs (Claude, Codex, Cursor, AGY, GitHub, npm, Cloudflare)
│       │   │   ├── Navbar.tsx          # Pure white sticky nav with #/ and #/docs hash links
│       │   │   ├── Hero.tsx            # Minimal 3-second hero + mix-blend-multiply mascot
│       │   │   ├── SpecMachine3D.tsx   # Lazy-loaded Three.js console on #F6F7F8 stage
│       │   │   ├── WorkflowFlow.tsx    # Light-mode 4-step animated SVG workflow
│       │   │   ├── BentoSection.tsx    # Marquee + safe-by-default Guardrails + SSoT card
│       │   │   ├── SkillsGrid.tsx      # 8 crisp skill cards + flat SKILL.md modal
│       │   │   ├── FaqSection.tsx      # Reusable compact (#/) & full (#/docs) FAQ accordion
│       │   │   └── Footer.tsx          # Clean stacked mobile / inline desktop footer
│       │   ├── App.tsx                 # Lightweight hash router (#/ and #/docs)
│       │   ├── main.tsx
│       │   └── index.css
│       ├── index.html
│       ├── package.json
│       ├── tailwind.config.js
│       └── vite.config.ts
├── docs/
│   └── specflow/                       # Dogfooded SpecFlow docs for this repo itself
├── scripts/
│   └── sync-catalog.mjs                # Validates catalog/skills/ & syncs CLI + Web
├── AGENTS.md                           # Master agent rules for contributors
├── CLAUDE.md                           # Imports @AGENTS.md
├── LICENSE                             # MIT License
├── README.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
└── package.json                        # Root npm workspaces config
```

---

## 2. Single-Source-of-Truth Build Pipeline (`scripts/sync-catalog.mjs`)

To eliminate rule drift between the canonical skills, the published npm CLI, and the Web Showcase:

1. **Validation Phase:**
   * Scans `catalog/skills/*/SKILL.md`.
   * Parses YAML frontmatter and asserts:
     * `name` matches folder name, lowercase kebab-case, `< 64` chars.
     * `description` is non-empty, `< 1024` chars, and includes `"Do not use"`.
     * Total line count `< 500`.
     * `security-audit` contains `context: fork`.
     * `ship-release` contains `disable-model-invocation: true`.
2. **CLI Bundling Phase:**
   * Copies `catalog/skills/` cleanly into `packages/cli/catalog/skills/` so the published npm tarball is 100% self-contained and works offline.
3. **Web Data Phase:**
   * Serializes parsed metadata + raw `SKILL.md` bodies into `apps/web/src/data/skills.json` so the web Skill Inspector Modal is always 100% in sync with the actual CLI catalog.
4. **CI Enforcement (`--check` flag):**
   * `node scripts/sync-catalog.mjs --check` exits with code `1` in GitHub Actions if any skill fails validation or if `apps/web/src/data/skills.json` is stale.

---

## 3. CLI Internal Architecture (`packages/cli`)

### 3.1 Runtime Stack

* **Node.js:** `>= 18.0.0` (ESM, `"type": "module"`)
* **Language:** TypeScript 5 (`strict: true`, compiled via `tsup` into a clean `dist/index.js` executable with `#!/usr/bin/env node`)
* **Dependencies (Minimal Surface):**
  * `commander` — subcommand & flag parsing
  * `@clack/prompts` — clean tactile interactive CLI wizard
  * `picocolors` — zero-dependency ANSI terminal colors
* **Testing:** `vitest` using temporary OS directories (`fs.mkdtempSync`) to test every adapter and safe-merge edge case in complete isolation.

### 3.2 Cross-Agent Adapter Mapping

| Adapter | Skill Directory | Project Rules File | Security Guardrail File | Native Trigger |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/<name>/SKILL.md` | `CLAUDE.md` (imports `@AGENTS.md`) | `.claude/settings.json` (`permissions.deny`) | `/<skill-name>` |
| **OpenAI Codex CLI** | `.agents/skills/<name>/SKILL.md` | `AGENTS.md` | `.codex/config.toml` (`sandbox_mode = "workspace-write"`) | `$<skill-name>` |
| **Universal / IDE Agents** | `.agents/skills/<name>/SKILL.md` | `AGENTS.md` | N/A (documented in `AGENTS.md`) | `@<skill-name>` |

### 3.3 Safe Merger Algorithm (`src/core/merger.ts`)

```ts
export interface MergeResult {
  filePath: string;
  action: 'created' | 'merged' | 'unchanged' | 'skipped-invalid';
  details: string;
}
```

* **Markdown Merger (`AGENTS.md`, `CLAUDE.md`):** Uses deterministic HTML comment sentinels (`<!-- specflow:start -->` ... `<!-- specflow:end -->`). Updating SpecFlow replaces only the sentinel block; user-written sections above or below are untouched byte-for-byte.
* **JSON Merger (`.claude/settings.json`):** Parses strictly via `JSON.parse`. Merges `permissions.deny` as a deduplicated union set (`Array.from(new Set([...existing, ...required]))`). If parsing fails, logs an actionable warning and writes `.claude/settings.specflow-suggested.json` instead of clobbering the user's file.
* **TOML Merger (`.codex/config.toml`):** Scans for top-level `sandbox_mode =` key. Appends `sandbox_mode = "workspace-write"` only if absent.

---

## 4. Web Showcase Architecture (`apps/web`)

### 4.1 Frontend Stack & Routing

* **Framework:** React 18 + TypeScript + Vite 6
* **Client-Side Routing:** Lightweight native `window.location.hash` routing (`#/` minimal landing overview + `#/docs` dedicated documentation guide in `src/pages/DocsPage.tsx`) with zero external router libraries.
* **Styling:** Tailwind CSS 3 (`#FFFFFF` Pure White canvas, `#F6F7F8` Cool Studio Gray stage, `#E5E7EB` hairlines, `#181C20` ink, `#5A626A` muted, `#2A8C6A` sage teal, `#E86A4A` soft coral; zero gradients, zero badge pills, zero eyebrow spam).
* **3D Engine:** Lazy-loaded Three.js (`THREE.WebGLRenderer`, `THREE.BoxGeometry`, `THREE.CylinderGeometry`, `THREE.TubeGeometry`, `THREE.CanvasTexture`, `THREE.Raycaster`) — 100% procedural matte white hardware console with zero external `.glb` or texture downloads.
* **Icons:** `lucide-react` (`strokeWidth={1.5}`) for UI chrome + dedicated `BrandLogos.tsx` containing verified inline SVGs for Claude, OpenAI Codex, Cursor, Antigravity, GitHub, npm, and Cloudflare.

### 4.2 3D Performance & Cleanup Contract (`SpecMachine3D.tsx`)

* Always cap pixel ratio: `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`.
* Dispose `geometry`, `material`, `texture`, `ResizeObserver`, and cancel `requestAnimationFrame` in React `useEffect` cleanup.
* Respect `window.matchMedia('(prefers-reduced-motion: reduce)')` by disabling idle floating oscillation when reduced motion is enabled.
* Graceful WebGL fallback: if `WebGLRenderer` throws, render a crisp static SVG hardware diagram inside the stage so the page never breaks.

---

## 5. CI/CD & Deployment Architecture

### 5.1 GitHub Actions (`.github/workflows/ci.yml`)

Runs on every push to `main` and every Pull Request:

1. `npm ci`
2. `node scripts/sync-catalog.mjs --check`
3. `npm --workspace=packages/cli run build && npm --workspace=packages/cli test`
4. `npm --workspace=apps/web run build`

### 5.2 Cloudflare Pages (`apps/web`)

* **Build command:** `npm run sync:catalog && npm --workspace=apps/web run build`
* **Build output directory:** `apps/web/dist`
* **Node version:** `20`
* **Zero-backend edge security headers (`public/_headers`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`.

---

## 6. Security Threat Model

| Threat | Mitigation |
| :--- | :--- |
| **Path Traversal in `specflow add <name>`** | Whitelist `<name>` strictly against known bundled catalog IDs (`^[a-z0-9-]+$`). Reject any `..`, `/`, or `\` characters. |
| **Secret Exposure during Agent Sessions** | Opt-in `.claude/settings.json` denies `Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, `Read(**/*.key)`. |
| **Unintended Production Release** | `ship-release` enforces `disable-model-invocation: true` and forbids `git push --force` or auto-publishing. |
| **Supply Chain Tampering** | Minimal 3-package CLI dependency tree, lockfile committed, `npm publish --provenance` via GitHub Actions OIDC. |