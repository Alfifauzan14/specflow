<div align="center">

<img src="./apps/web/public/logo.png" alt="SpecFlow Mascot" width="112" />

<h1>SpecFlow</h1>

<p>
  <strong>Plan your project before AI writes code.</strong><br />
  An open-source workflow and offline CLI that turns any idea into clear, step-by-step project specs in <code>docs/specflow/</code> — ready for Claude Code (<code>/</code>), OpenAI Codex CLI (<code>$</code>), Cursor, and Antigravity (<code>@</code>).
</p>

<p>
  <a href="#why-specflow">Why SpecFlow</a> ·
  <a href="#30-second-quickstart">Quickstart</a> ·
  <a href="#the-8-skill-pipeline">8 Skills</a> ·
  <a href="#cli-reference">CLI</a> ·
  <a href="#safety--zero-overwrite-guarantees">Safety</a> ·
  <a href="https://specflow.alfifauzan897.workers.dev">Live Showcase</a> ·
  <a href="https://specflow.alfifauzan897.workers.dev/#/docs/quickstart">Docs</a> ·
  <a href="./docs/i18n/id.md">Bahasa Indonesia</a>
</p>

<p>
  <a href="https://github.com/alfifauzan14/specflow/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/alfifauzan14/specflow/ci.yml?branch=main&style=flat-square&label=CI&color=2A8C6A" alt="CI Status" /></a>
  <a href="https://www.npmjs.com/package/@alfifauzan/specflow"><img src="https://img.shields.io/npm/v/%40alfifauzan%2Fspecflow?style=flat-square&color=181C20" alt="npm version" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-2A8C6A?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Node-%3E%3D%2018-181C20?style=flat-square" alt="Node >= 18" />
  <img src="https://img.shields.io/badge/Telemetry-Zero-2A8C6A?style=flat-square" alt="Zero Telemetry" />
</p>

</div>

<p align="center">
  <img src="./docs/assets/pipeline-overview.svg" alt="SpecFlow 8-skill spec-driven workflow overview diagram" width="100%" />
  <br />
  <sub>One shared workflow that guides Claude Code, OpenAI Codex CLI, Cursor, and Antigravity step by step—from idea to verified release.</sub>
</p>

---

## Why SpecFlow?

AI coding tools write code quickly, but chatting without a plan breaks down fast: context gets forgotten, switching tools creates messy configs, mid-project changes leave outdated docs behind, and real browser bugs slip past unit tests. SpecFlow fixes this by saving your plan as **plain Markdown files in `docs/specflow/`** and checking every step along the way:

| Unstructured AI Chat | With SpecFlow |
| :--- | :--- |
| AI starts coding right away on guesswork | `/deep-discover` asks quick multiple-choice questions to clarify users, rules, edge cases, and v1 limits first |
| Mid-project changes break docs and tests | Built-in `/change-spec` updates specs `01`–`08`, database migrations, and tests together |
| Switching AI tools creates messy duplicate configs | Pick only your tool with `--target`, or share one `AGENTS.md` file across all tools |
| Unit tests pass while the real app breaks in the browser | `/verify-qa` tests web apps in a live browser (clicks, print layouts, local network, console errors) |
| AI reads `.env` secrets or pushes unverified code | Optional secret-file blocks, fresh-session security review, and manual-only release approval |

---

## 30-Second Quickstart

**Prerequisites:** Node.js `>= 18` and any Git repository (zero global install required).

### 1. Initialize SpecFlow in your repository

```bash
# Interactive setup wizard
npx @alfifauzan/specflow init

# Or clean single-agent setup (zero unused .claude/ or .codex/ folders)
npx @alfifauzan/specflow init --yes --target antigravity
```

*(Preview planned changes without writing to disk via `--dry-run`, or configure all agents non-interactively via `npx @alfifauzan/specflow init --yes`.)*

### 2. Inspect pipeline progress & verify guardrails

```bash
npx @alfifauzan/specflow status
npx @alfifauzan/specflow doctor --strict
```

To run `doctor --strict` automatically on every pull request, see the [GitHub Actions CI Guide](./docs/ci-integration.md).

### 3. Start Stage 01 Discovery in your coding agent

```text
Claude Code:         /deep-discover
OpenAI Codex CLI:    $deep-discover
Cursor / Universal:  @deep-discover
```

Each stage saves its locked artifact to `docs/specflow/`, prints `GATE: PASS` (or `GATE: OPEN` with exact blockers), and outputs the next command to invoke.

<details>
<summary><strong>See what <code>npx @alfifauzan/specflow init</code> creates in your repo</strong></summary>

```text
your-repo/
├── AGENTS.md                         # Merged safely between <!-- specflow:start/end --> sentinels
├── CLAUDE.md                         # Imports @AGENTS.md (only when Claude target is selected)
├── .claude/                          # Only when Claude target is selected
│   ├── settings.json                 # Opt-in deny rules for .env, .env.*, *.pem, *.key
│   └── skills/<8 core + change-spec>/
├── .agents/                          # When Codex, Cursor, Antigravity, or Universal is selected
│   └── skills/<8 core + change-spec>/
├── .codex/                           # Only when Codex target is selected
│   └── config.toml                   # Opt-in sandbox_mode = "workspace-write"
├── .specflow/overrides/              # Optional stack overrides via `specflow override <stack>`
└── docs/specflow/                    # Created as you run stages 01 through 08
```

</details>

---

## The 8-Skill Pipeline

SpecFlow splits software development into **8 clear steps** (plus a built-in `change-spec` helper for mid-project changes). Each step saves its output to `docs/specflow/`, finishes with a clear `GATE: PASS` or `GATE: OPEN` check, and tells you the exact next command to run.

| Step | Skill | Creates | What It Does |
| :--- | :--- | :--- | :--- |
| **01** | `deep-discover` | `docs/specflow/01-discovery.md` | Asks short multiple-choice questions to clarify your app idea, users, edge cases, and v1 boundaries (no code written) |
| **02** | `spec-docs` | `02-prd.md`, `03-architecture.md`, `04-tasks.md`, `AGENTS.md` | Turns your answers into clear requirements, architecture trade-offs, a task checklist, and shared AI rules |
| **03** | `db-schema` | `docs/specflow/05-db-schema.md` | Plans clean database tables, relationships, validation rules, exact integer money fields, and safe migrations |
| **04** | `ui-system` | `docs/specflow/06-ui-system.md` | Sets accessible colors, typography, UI states (default/loading/empty/error), and desktop/tablet/mobile layouts |
| **05** | `build-slice` | `src/` + tests + updated `04-tasks.md` | Builds strictly 1 unchecked task at a time and checks it off only after build and automated tests pass |
| **06** | `security-audit` | `docs/specflow/07-security-report.md` | Reviews security in a fresh session (`context: fork`), audits production dependencies, and gives exact `file:line` fixes |
| **07** | `verify-qa` | `docs/specflow/08-qa-checklist.md` | Tests every planned user flow and verifies web apps in a live browser to catch real runtime bugs |
| **08** | `ship-release` | `CHANGELOG.md` + release checklist | Manual-only release check (`disable-model-invocation: true`) that drafts release notes and never auto-pushes |
| **`+`** | `change-spec` *(Built-in Helper)* | Updated `docs/specflow/01`–`08` + tasks | Included automatically by `init`; updates all affected specs, migrations, and tests when requirements change mid-project |

---

## Supported Agents

| Agent / Editor | Native Trigger | `--target` Value | Skill Directory & Guardrails |
| :--- | :--- | :--- | :--- |
| **Claude Code** | `/<skill>` | `claude` | `.claude/skills/` + `CLAUDE.md` (`@AGENTS.md`) + `.claude/settings.json` secret deny rules |
| **OpenAI Codex CLI** | `$<skill>` | `codex` | `.agents/skills/` + `AGENTS.md` + `.codex/config.toml` (`sandbox_mode = "workspace-write"`) |
| **Cursor / Windsurf / Antigravity** | `@<skill>` | `cursor`, `antigravity`, `universal` | Clean `.agents/skills/` + root `AGENTS.md` (zero `.claude/` or `.codex/` clutter) |

---

## CLI Reference

Global flags: `-V, --version` (print CLI version) and `-h, --help` (show help for the CLI or any subcommand via `npx @alfifauzan/specflow <command> --help`).

| Command | Flags | Purpose | Exit Codes |
| :--- | :--- | :--- | :--- |
| `npx @alfifauzan/specflow init` | `-y, --yes`, `-t, --target <list>`, `--agents <list>`, `--no-guardrails`, `--dry-run` | Initialize 8 core skills + `/change-spec`, merged rules, and opt-in guardrails | `0` OK, `1` Error, `2` Cancelled |
| `npx @alfifauzan/specflow add <skill>` | `-f, --force` | Install or update one allowlisted skill into configured agent directories | `0` OK, `1` Invalid ID / conflict |
| `npx @alfifauzan/specflow list` | `--installed`, `--json` | Inspect all 8 core skills + companion, installation state, triggers, and flags | `0` OK |
| `npx @alfifauzan/specflow doctor` | `--strict`, `--json` | Run 8 deterministic, adapter-aware hygiene, guardrail, and spec-quality checks | `0` Pass, `1` Fail (or Warn under `--strict`) |
| `npx @alfifauzan/specflow status` | `--json` | Inspect `docs/specflow/01`–`08` Finish Gates, open tasks, and next recommended command | `0` OK |
| `npx @alfifauzan/specflow override [stack]` | `-l, --list`, `--dry-run`, `-f, --force`, `--json` | Install a validated stack override preset into `.specflow/overrides/` offline | `0` OK, `1` Invalid ID / conflict |

<details>
<summary><strong>Detailed flag reference &amp; examples for every command</strong></summary>

#### 1. `init` — Initialize SpecFlow in a repository
- `-y, --yes`: Run non-interactively using recommended defaults.
- `-t, --target <list>`: Comma-separated target agents (`claude`, `codex`, `cursor`, `antigravity`, `windsurf`, `universal`, `all`).
- `--agents <list>`: Legacy agent list (`claude`, `codex`, `universal`). Cannot be combined with `--target`.
- `--no-guardrails`: Skip generating `.claude/settings.json` and `.codex/config.toml`.
- `--dry-run`: Print planned file creations and merges without writing to disk.

```bash
npx @alfifauzan/specflow init
npx @alfifauzan/specflow init --yes --target antigravity
npx @alfifauzan/specflow init --yes --target claude,codex --dry-run
```

#### 2. `add <skill-name>` — Install or update one canonical skill
Valid `<skill-name>` values: `deep-discover`, `spec-docs`, `db-schema`, `ui-system`, `build-slice`, `security-audit`, `verify-qa`, `ship-release`, `change-spec`.
- `-f, --force`: Overwrite locally modified skill files without prompting.

```bash
npx @alfifauzan/specflow add security-audit
npx @alfifauzan/specflow add verify-qa --force
```

#### 3. `list` — Display skill catalog and workspace installation state
- `--installed`: Show only skills installed in the current workspace.
- `--json`: Output structured JSON for scripts and automation.

```bash
npx @alfifauzan/specflow list
npx @alfifauzan/specflow list --installed --json
```

#### 4. `doctor` — Audit workspace configuration and spec hygiene
- `--strict`: Treat warnings as failures (exit code `1` — recommended in CI).
- `--json`: Output audit check results as structured JSON.

```bash
npx @alfifauzan/specflow doctor
npx @alfifauzan/specflow doctor --strict
```

#### 5. `status` — Inspect pipeline Finish Gates and next recommended command
- `--json`: Output `docs/specflow/01`–`08` gate states, `[x]`/`[ ]` task counts, and next recommended command as JSON.

```bash
npx @alfifauzan/specflow status
npx @alfifauzan/specflow status --json
```

#### 6. `override [stack]` — Install a bundled stack preset into `.specflow/overrides/`
Bundled `<stack>` presets: `nextjs-app-router`, `laravel-inertia`, `flutter`, `go-rest-api`.
- `-l, --list`: List all bundled stack override presets.
- `--dry-run`: Preview planned `.specflow/overrides/` changes without writing to disk.
- `-f, --force`: Overwrite locally modified override files in `.specflow/overrides/`.
- `--json`: Output structured JSON (used with `--list`).

```bash
npx @alfifauzan/specflow override --list
npx @alfifauzan/specflow override nextjs-app-router
npx @alfifauzan/specflow override laravel-inertia --dry-run
```

</details>

<details>
<summary><strong>All 8 deterministic <code>specflow doctor</code> checks</strong></summary>

1. Valid YAML frontmatter (`name` kebab-case `< 64` chars, `description` `< 1024` chars) across installed skills.
2. Explicit negative triggers (`"Do not use..."`) present in every skill description.
3. Strict `< 500` line cap on every installed `SKILL.md`.
4. Root `CLAUDE.md` imports `@AGENTS.md` cleanly *(adapter-aware on single-agent non-Claude setups)*.
5. `.claude/settings.json` denies `Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, and `Read(**/*.key)` *(adapter-aware when Claude is configured)*.
6. `.codex/config.toml` enforces safe `sandbox_mode` *(adapter-aware when Codex is configured)*.
7. `ship-release` declares `disable-model-invocation: true`.
8. `docs/specflow/*.md` contains zero unresolved placeholders (`TODO`, `TBD`, `FIXME`, `Lorem ipsum`) and zero AI-slop buzzwords.

</details>

---

## Safety & Zero-Overwrite Guarantees

> [!IMPORTANT]
> - **Safe updates to existing rules:** `CLAUDE.md` and `AGENTS.md` only update between `<!-- specflow:start -->` and `<!-- specflow:end -->` markers. If `.claude/settings.json` has broken JSON, SpecFlow leaves it untouched and writes a preview file at `.claude/settings.specflow-suggested.json`.
> - **Built-in secret & path protection:** Optional rules block reading `.env`, `.env.*`, `*.pem`, and `*.key`; all skills forbid reading secrets or running destructive git commands; `specflow add` and `specflow override` accept only official names and protect local edits unless `--force` is passed.
> - **Independent checks & manual shipping:** `security-audit` runs in a clean session (`context: fork`), `ship-release` requires manual invocation, and the CLI works **100% offline with zero telemetry**.

---

## Stack Overrides & Golden Reference Outputs

### Bundled Offline Stack Presets (`.specflow/overrides/`)

`specflow init` stays framework-neutral while automatically detecting Next.js, Laravel, Flutter, and Go repositories to recommend matching presets. Install any validated preset offline without weakening Hard Gates:

```bash
npx @alfifauzan/specflow override --list
npx @alfifauzan/specflow override nextjs-app-router --dry-run
npx @alfifauzan/specflow override nextjs-app-router
```

- **Next.js App Router:** [`examples/overrides/nextjs-app-router/`](./examples/overrides/nextjs-app-router/) (`ui-system.md`, `build-slice.md`)
- **Laravel + Blade/Inertia:** [`examples/overrides/laravel-inertia/`](./examples/overrides/laravel-inertia/) (`db-schema.md`, `build-slice.md`)
- **Flutter:** [`examples/overrides/flutter/`](./examples/overrides/flutter/) (`ui-system.md`, `verify-qa.md`)
- **Go REST API:** [`examples/overrides/go-rest-api/`](./examples/overrides/go-rest-api/) (`db-schema.md`, `build-slice.md`)

### Golden Reference Outputs (`invoice-ledger`)

Inspect a complete, coherent end-to-end SpecFlow trace for a multi-tenant PostgreSQL 16 invoice & webhook API — every artifact ending in deterministic `GATE: PASS`:

- [`01-discovery.md`](./examples/reference-output/01-discovery.md) — Actors, RBAC, money precision, idempotency, failure modes, and non-goals
- [`05-db-schema.md`](./examples/reference-output/05-db-schema.md) — Normalized DDL, `BIGINT` minor-unit currency, composite indexes, and reversible migrations
- [`07-security-report.md`](./examples/reference-output/07-security-report.md) — Isolated `context: fork` STRIDE-lite audit with `file:line` patches
- [`08-qa-checklist.md`](./examples/reference-output/08-qa-checklist.md) — 1-to-1 discovery edge-case traceability with executed pass/fail counts

---

## Local Monorepo Development

<details>
<summary><strong>Clone, sync canonical skills & overrides, typecheck, test, and build</strong></summary>

```bash
git clone https://github.com/alfifauzan14/specflow.git
cd specflow
npm install

# Validate catalog/skills/ + examples/overrides/ and sync CLI + Web
npm run sync:catalog
npm run sync:check

# Full verification gate (including >= 90% V8 CLI coverage)
npm run typecheck
npm test
npm --workspace=packages/cli run test:coverage
npm run build
```

Edit canonical skills **only** under `catalog/skills/<name>/SKILL.md` (and `references/`), then run `npm run sync:catalog`. See the active engineering roadmap in [`docs/specflow/04-tasks-and-oss-roadmap.md`](./docs/specflow/04-tasks-and-oss-roadmap.md).

</details>

---

## Contributing, Security & License

- [Interactive Web Showcase & Docs](https://specflow.alfifauzan897.workers.dev)
- [GitHub Actions CI Guide](./docs/ci-integration.md) · [Panduan Cepat Bahasa Indonesia](./docs/i18n/id.md)
- [Contributing Guide](./CONTRIBUTING.md) · [Code of Conduct](./CODE_OF_CONDUCT.md) · [Security Policy](./SECURITY.md) · [Changelog](./CHANGELOG.md)
- [MIT License](./LICENSE) — Copyright © 2026 Alfi Fauzan (`@alfifauzan14`)
