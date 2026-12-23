<div align="center">

<img src="https://raw.githubusercontent.com/alfifauzan14/specflow/main/apps/web/public/logo.png" alt="SpecFlow Mascot" width="120" />

<h1>SpecFlow</h1>

<p>
  <strong>Spec-driven 8-skill engineering pipeline &amp; zero-config CLI.</strong><br />
  Lock versioned Markdown specs in <code>docs/specflow/</code> before coding — synced natively across Claude Code (<code>/</code>), OpenAI Codex CLI (<code>$</code>), and universal <code>AGENTS.md</code> agents (<code>@</code>).
</p>

<p>
  <a href="#30-second-quickstart">Quickstart</a> ·
  <a href="#the-8-skill-pipeline">8 Skills</a> ·
  <a href="#safety--zero-overwrite-guarantees">Safety</a> ·
  <a href="https://specflow.alfifauzan897.workers.dev">Live Showcase</a> ·
  <a href="https://github.com/alfifauzan14/specflow/tree/main/docs/specflow">Docs</a> ·
  <a href="https://github.com/alfifauzan14/specflow/blob/main/docs/i18n/id.md">Bahasa Indonesia</a> ·
  <a href="https://github.com/alfifauzan14/specflow/blob/main/CONTRIBUTING.md">Contributing</a>
</p>

<p>
  <a href="https://github.com/alfifauzan14/specflow/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-2A8C6A?style=flat-square" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/Node-%3E%3D%2020-181C20?style=flat-square" alt="Node >= 20" />
  <img src="https://img.shields.io/badge/Telemetry-Zero-2A8C6A?style=flat-square" alt="Zero Telemetry" />
</p>

</div>

<p align="center">
  <img src="https://raw.githubusercontent.com/alfifauzan14/specflow/main/docs/assets/pipeline-overview.svg" alt="SpecFlow 8-skill spec-driven engineering pipeline diagram" width="100%" />
  <br />
  <sub>One canonical skill catalog compiles to Claude Code, OpenAI Codex CLI, Cursor, and Antigravity with deterministic <code>GATE: PASS</code> handoffs.</sub>
</p>

---

## Safety & Zero-Overwrite Guarantees

> [!IMPORTANT]
> - **Non-destructive merging:** `CLAUDE.md` and `AGENTS.md` only update between `<!-- specflow:start -->` and `<!-- specflow:end -->` sentinels; malformed `.claude/settings.json` files are never clobbered (a `.specflow-suggested.json` preview is emitted instead).
> - **Least-privilege defaults:** Opt-in `.claude/settings.json` blocks `Read(.env)`, `Read(.env.*)`, `Read(**/*.pem)`, and `Read(**/*.key)`, while `security-audit` executes inside an isolated `context: fork` session.
> - **Manual releases & offline CLI:** `ship-release` enforces `disable-model-invocation: true` (never auto-pushes or force-tags), and the CLI bundles all skills at build time with zero runtime network calls and zero telemetry.

---

## 30-Second Quickstart

Initialize SpecFlow inside any new or existing git repository:

```bash
npx @alfifauzan/specflow init
```

Verify skill frontmatter, sandboxes, `@AGENTS.md` imports, and zero placeholders in CI:

```bash
npx @alfifauzan/specflow doctor --strict
```

For a pull-request workflow, see the [GitHub Actions guide](https://github.com/alfifauzan14/specflow/blob/main/docs/ci-integration.md).

Start Stage 01 discovery using your agent's native trigger:

```text
Claude Code:        /deep-discover
OpenAI Codex CLI:   $deep-discover
Cursor / Universal: @deep-discover
```

*(Preview planned file changes without touching disk via `npx @alfifauzan/specflow init --dry-run`, or run non-interactively with `npx @alfifauzan/specflow init --yes`.)*

---

## The 8-Skill Pipeline

| Stage | Skill | Output Artifact | Hard Gate |
| :--- | :--- | :--- | :--- |
| **01** | `deep-discover` | `docs/specflow/01-discovery.md` | Multi-round interview; zero application code written |
| **02** | `spec-docs` | `02-prd.md`, `03-architecture.md`, `04-tasks.md`, `AGENTS.md` | Mandatory ADR trade-off table & testable slice acceptance criteria |
| **03** | `db-schema` | `docs/specflow/05-db-schema.md` | Normalized DDL, `CHECK` constraints, integer minor-unit money (never `FLOAT`) |
| **04** | `ui-system` | `docs/specflow/06-ui-system.md` | Flat WCAG AA+ tokens, anti-slop bans, `1440px` / `820px` / `390px` layout gate |
| **05** | `build-slice` | `src/` + tests + updated `04-tasks.md` | Strictly 1 unchecked vertical slice; build & unit tests pass before ticking |
| **06** | `security-audit` | `docs/specflow/07-security-report.md` | Isolated `context: fork` STRIDE-lite audit with `file:line` & concrete patches |
| **07** | `verify-qa` | `docs/specflow/08-qa-checklist.md` | 1-to-1 discovery edge-case traceability with real executed pass/fail counts |
| **08** | `ship-release` | `CHANGELOG.md` + release checklist | `disable-model-invocation: true`; blocks on Critical/High issues; never auto-push |

---

## Supported Agents

| Agent / Editor | Native Trigger | Skill Directory | Rules & Guardrails |
| :--- | :--- | :--- | :--- |
| **Claude Code** | `/<skill>` | `.claude/skills/<name>/` | `CLAUDE.md` (`@AGENTS.md`) + `.claude/settings.json` secret deny rules |
| **OpenAI Codex CLI** | `$<skill>` | `.agents/skills/<name>/` | `AGENTS.md` + `.codex/config.toml` (`sandbox_mode = "workspace-write"`) |
| **Cursor / Windsurf / Antigravity** | `@<skill>` | `.agents/skills/<name>/` | Universal root `AGENTS.md` + `.agents/skills/` |

### Overrides & Golden Reference Outputs

- **Repository Overrides (`.specflow/overrides/`):** Create optional `.specflow/overrides/<skill-name>.md` files to tune Purpose Gates per repository without forking canonical skills or weakening Hard Gates. Browse ready-to-copy stack presets in [`examples/overrides/`](https://github.com/alfifauzan14/specflow/blob/main/examples/overrides/README.md) (Next.js App Router, Laravel + Blade/Inertia, Flutter, Go REST API).
- **Golden Reference Outputs ([`examples/reference-output/`](https://github.com/alfifauzan14/specflow/tree/main/examples/reference-output)):** Inspect real end-to-end `invoice-ledger` SpecFlow artifacts ([`01-discovery.md`](https://github.com/alfifauzan14/specflow/blob/main/examples/reference-output/01-discovery.md), [`05-db-schema.md`](https://github.com/alfifauzan14/specflow/blob/main/examples/reference-output/05-db-schema.md), [`07-security-report.md`](https://github.com/alfifauzan14/specflow/blob/main/examples/reference-output/07-security-report.md), and [`08-qa-checklist.md`](https://github.com/alfifauzan14/specflow/blob/main/examples/reference-output/08-qa-checklist.md)) ending in deterministic `GATE: PASS` finish gates.

---

## Contributing, Security & License

- [Contributing Guide](https://github.com/alfifauzan14/specflow/blob/main/CONTRIBUTING.md)
- [Security Policy](https://github.com/alfifauzan14/specflow/blob/main/SECURITY.md)
- [Changelog](https://github.com/alfifauzan14/specflow/blob/main/CHANGELOG.md)
- [MIT License](https://github.com/alfifauzan14/specflow/blob/main/LICENSE) — Copyright © 2026 Alfi Fauzan (`@alfifauzan14`)
