<div align="center">

<img src="https://raw.githubusercontent.com/alfifauzan14/specflow/main/apps/web/public/logo.png" alt="SpecFlow Mascot" width="112" />

<h1>SpecFlow</h1>

<p>
  <strong>Lock the spec before the agent writes code.</strong><br />
  An open-source, 8-skill engineering pipeline (+ built-in <code>/change-spec</code> companion) and offline CLI writing versioned Markdown specs to <code>docs/specflow/</code> — synced natively across Claude Code (<code>/</code>), OpenAI Codex CLI (<code>$</code>), Cursor, and Antigravity (<code>@</code>).
</p>

<p>
  <a href="#why-specflow">Why SpecFlow</a> ·
  <a href="#30-second-quickstart">Quickstart</a> ·
  <a href="#the-8-skill-pipeline">8 Skills</a> ·
  <a href="#cli-reference">CLI</a> ·
  <a href="#safety--zero-overwrite-guarantees">Safety</a> ·
  <a href="https://specflow.alfifauzan897.workers.dev">Live Showcase</a> ·
  <a href="https://specflow.alfifauzan897.workers.dev/#/docs/quickstart">Docs</a> ·
  <a href="https://github.com/alfifauzan14/specflow/blob/main/docs/i18n/id.md">Bahasa Indonesia</a>
</p>

<p>
  <a href="https://github.com/alfifauzan14/specflow/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/alfifauzan14/specflow/ci.yml?branch=main&style=flat-square&label=CI&color=2A8C6A" alt="CI Status" /></a>
  <a href="https://www.npmjs.com/package/@alfifauzan/specflow"><img src="https://img.shields.io/npm/v/%40alfifauzan%2Fspecflow?style=flat-square&color=181C20" alt="npm version" /></a>
  <a href="https://github.com/alfifauzan14/specflow/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-2A8C6A?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Node-%3E%3D%2018-181C20?style=flat-square" alt="Node >= 18" />
  <img src="https://img.shields.io/badge/Telemetry-Zero-2A8C6A?style=flat-square" alt="Zero Telemetry" />
</p>

</div>

<p align="center">
  <img src="https://raw.githubusercontent.com/alfifauzan14/specflow/main/docs/assets/pipeline-overview.svg" alt="SpecFlow 8-skill spec-driven engineering pipeline diagram" width="100%" />
  <br />
  <sub>One canonical skill catalog compiles cleanly to Claude Code, OpenAI Codex CLI, Cursor, and Antigravity with deterministic <code>GATE: PASS</code> handoffs.</sub>
</p>

---

## Why SpecFlow?

AI coding agents write code fast, but unstructured prompting breaks down as soon as context compacts, sessions switch tools, requirements change mid-sprint, or runtime browser bugs slip past unit tests. SpecFlow replaces chat-only instructions with **version-controlled specifications and verifiable stage gates**:

| Ad-Hoc Prompting | SpecFlow Pipeline |
| :--- | :--- |
| Agents code immediately on unverified assumptions | `/deep-discover` locks actors, RBAC, data invariants, failure modes, and non-goals before any code |
| Mid-sprint requirement changes leave stale specs behind | Built-in `/change-spec` propagates requirement deltas across `01`–`08`, reversible migrations, and tests |
| `.claude/` and `.agents/` instructions clutter and drift | Single-agent `--target` installs cleanly, or `CLAUDE.md` imports `@AGENTS.md` from one catalog |
| Unit tests pass while live browser runtime breaks | `/verify-qa` enforces a Live Browser Runtime Hard Gate (LAN/non-HTTPS APIs, `@media print`, race conditions) |
| Agents inspect `.env` secrets or push unverified builds | Opt-in secret deny rules, `context: fork` prod-scoped `security-audit`, and manual-only `ship-release` |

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

To run `doctor --strict` automatically on every pull request, see the [GitHub Actions CI Guide](https://github.com/alfifauzan14/specflow/blob/main/docs/ci-integration.md).

### 3. Start Stage 01 Discovery in your coding agent

```text
Claude Code:         /deep-discover
OpenAI Codex CLI:    $deep-discover
Cursor / Universal:  @deep-discover
```

Each stage saves its locked artifact to `docs/specflow/`, prints `GATE: PASS` (or `GATE: OPEN` with exact blockers), and outputs the next command to invoke.

---

## The 8-Skill Pipeline

Every canonical skill keeps its `SKILL.md` slim (`< 100` lines, strictly `< 500`) using Progressive Disclosure into stack-agnostic `references/` checklists, embeds explicit negative triggers (`"Do not use for..."`), and ends in a deterministic `GATE: PASS` or `GATE: OPEN` verdict.

| Stage | Skill | Output Artifact | Reference Pack | Key Hard Gate |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `deep-discover` | `docs/specflow/01-discovery.md` | `question-bank.md` | Interactive multiple-choice interview; zero application code written |
| **02** | `spec-docs` | `02-prd.md`, `03-architecture.md`, `04-tasks.md`, `AGENTS.md` | `adr-and-slice-patterns.md` | Mandatory ADR trade-off table & testable Acceptance Criteria |
| **03** | `db-schema` | `docs/specflow/05-db-schema.md` | `schema-hard-gates.md` | Normalized DDL, `CHECK` constraints, integer minor-unit money (never `FLOAT`) |
| **04** | `ui-system` | `docs/specflow/06-ui-system.md` | `anti-slop-ui.md`, `layout-gate.md` | Flat WCAG AA+ tokens, anti-slop bans, `1440px` / `820px` / `390px` layout gate |
| **05** | `build-slice` | `src/` + tests + updated `04-tasks.md` | `slice-execution-checklist.md` | Strictly 1 unchecked vertical slice; build & unit tests pass before ticking |
| **06** | `security-audit` | `docs/specflow/07-security-report.md` | `owasp-stride.md` | Isolated `context: fork`; prod-scoped `npm audit --omit=dev` + Compatibility Gate + `file:line` patches |
| **07** | `verify-qa` | `docs/specflow/08-qa-checklist.md` | `edge-case-matrix.md` | 1-to-1 discovery traceability + Anti Paper Compliance Live Browser Runtime Hard Gate |
| **08** | `ship-release` | `CHANGELOG.md` + release checklist | `release-gate-checklist.md` | `disable-model-invocation: true`; blocks on Critical/High issues; never auto-push |
| **`+`** | `change-spec` *(Built-in Companion)* | Synced `docs/specflow/01`–`08` + Change Log + tasks | `impact-propagation-checklist.md` | Auto-included by `init`; audits & syncs mid-project requirement changes, reversible migrations & tests |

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

### Flag Details & Examples

- **`init`**: `-y, --yes` (non-interactive defaults) · `-t, --target <list>` (`claude`, `codex`, `cursor`, `antigravity`, `windsurf`, `universal`, `all`) · `--agents <list>` (legacy `claude,codex,universal`, mutually exclusive with `--target`) · `--no-guardrails` (skip `.claude/settings.json` & `.codex/config.toml`) · `--dry-run` (preview without writing).
- **`add <skill-name>`**: Valid skills: `deep-discover`, `spec-docs`, `db-schema`, `ui-system`, `build-slice`, `security-audit`, `verify-qa`, `ship-release`, `change-spec` · `-f, --force` (overwrite locally modified skill files).
- **`list`**: `--installed` (workspace-installed skills only) · `--json` (structured JSON output).
- **`doctor`**: `--strict` (treat warnings as exit code `1` for CI) · `--json` (structured JSON output).
- **`status`**: `--json` (structured Finish Gate verdicts, `[x]`/`[ ]` counts, and next command).
- **`override [stack]`**: Bundled stacks: `nextjs-app-router`, `laravel-inertia`, `flutter`, `go-rest-api` · `-l, --list` (list presets) · `--dry-run` (preview) · `-f, --force` (overwrite local overrides) · `--json` (with `--list`).

```bash
npx @alfifauzan/specflow init --yes --target antigravity
npx @alfifauzan/specflow add security-audit --force
npx @alfifauzan/specflow list --installed --json
npx @alfifauzan/specflow doctor --strict
npx @alfifauzan/specflow status --json
npx @alfifauzan/specflow override nextjs-app-router --dry-run
```

---

## Safety & Zero-Overwrite Guarantees

- **Non-destructive config merging:** `CLAUDE.md` and `AGENTS.md` only update between `<!-- specflow:start -->` and `<!-- specflow:end -->` markers. Malformed `.claude/settings.json` files are never clobbered — SpecFlow leaves the original intact and writes `.claude/settings.specflow-suggested.json`.
- **Strict secret, traversal & conflict boundaries:** Opt-in `.claude/settings.json` blocks reading `.env`, `.env.*`, `*.pem`, and `*.key`; all skills forbid secret reads and destructive commands; `specflow add` and `specflow override` validate IDs strictly against `^[a-z0-9-]+$` and bundled allowlists, with atomic pre-flight conflict protection.
- **Isolated audits & manual releases:** `security-audit` executes in `context: fork`, `ship-release` locks `disable-model-invocation: true`, and the CLI bundles all skills and stack overrides at build time with **zero runtime network calls** and **zero telemetry**.

---

## Stack Overrides & Golden Reference Outputs

- **Bundled Offline Stack Presets ([`examples/overrides/`](https://github.com/alfifauzan14/specflow/blob/main/examples/overrides/README.md)):** `specflow init` stays framework-neutral while detecting Next.js, Laravel, Flutter, and Go repositories to suggest matching presets. Install offline with `npx @alfifauzan/specflow override --list` and `npx @alfifauzan/specflow override <stack>` for [Next.js App Router](https://github.com/alfifauzan14/specflow/tree/main/examples/overrides/nextjs-app-router), [Laravel + Blade/Inertia](https://github.com/alfifauzan14/specflow/tree/main/examples/overrides/laravel-inertia), [Flutter](https://github.com/alfifauzan14/specflow/tree/main/examples/overrides/flutter), or [Go REST API](https://github.com/alfifauzan14/specflow/tree/main/examples/overrides/go-rest-api).
- **Golden Reference Outputs ([`examples/reference-output/`](https://github.com/alfifauzan14/specflow/tree/main/examples/reference-output)):** Inspect real end-to-end `invoice-ledger` artifacts ([`01-discovery.md`](https://github.com/alfifauzan14/specflow/blob/main/examples/reference-output/01-discovery.md), [`05-db-schema.md`](https://github.com/alfifauzan14/specflow/blob/main/examples/reference-output/05-db-schema.md), [`07-security-report.md`](https://github.com/alfifauzan14/specflow/blob/main/examples/reference-output/07-security-report.md), and [`08-qa-checklist.md`](https://github.com/alfifauzan14/specflow/blob/main/examples/reference-output/08-qa-checklist.md)) ending in `GATE: PASS`.

---

## Links & License

- [GitHub Repository](https://github.com/alfifauzan14/specflow) · [Interactive Web Showcase & Docs](https://specflow.alfifauzan897.workers.dev)
- [Contributing Guide](https://github.com/alfifauzan14/specflow/blob/main/CONTRIBUTING.md) · [Security Policy](https://github.com/alfifauzan14/specflow/blob/main/SECURITY.md) · [Changelog](https://github.com/alfifauzan14/specflow/blob/main/CHANGELOG.md)
- [MIT License](https://github.com/alfifauzan14/specflow/blob/main/LICENSE) — Copyright © 2026 Alfi Fauzan (`@alfifauzan14`)
