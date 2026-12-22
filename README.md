# SpecFlow

**Spec-driven AI coding agent skill pipeline & interactive CLI (`npx specflow init`)** for Claude Code, OpenAI Codex CLI, Cursor, Windsurf, Google Antigravity, and universal `AGENTS.md` workflows.

SpecFlow transforms raw product ideas into persistent, version-controlled Markdown specifications inside `docs/specflow/` before a single feature slice is written—preventing premature implementation, session context drift, duplicated agent configurations, and unsafe defaults.

---

## Quick Start

Initialize SpecFlow inside any new or existing git repository:

```bash
npx specflow init
```

Run non-interactively with recommended defaults (all 8 core skills and opt-in security guardrails):

```bash
npx specflow init --yes
```

Preview planned file changes without writing to disk:

```bash
npx specflow init --dry-run
```

Audit your repository's SpecFlow installation and security guardrails:

```bash
npx specflow doctor
```

---

## The 8-Skill Spec-Driven Pipeline

All 8 skills live in one canonical catalog ([`catalog/skills/`](./catalog/skills/)) adhering to the open Agent Skills specification (`SKILL.md` with YAML frontmatter and optional `references/`).

| Stage | Skill | Primary Input | Output Artifact | Guardrail / Discipline |
| :--- | :--- | :--- | :--- | :--- |
| **01** | `deep-discover` | Raw user idea / prompt | `docs/specflow/01-discovery.md` | Multi-round root-cause interview (3–5 questions/round); never writes code |
| **02** | `spec-docs` | `docs/specflow/01-discovery.md` | `02-prd.md`, `03-architecture.md`, `04-tasks.md`, `AGENTS.md` | Converts locked discovery answers into formal specs and atomic slices |
| **03** | `db-schema` | `02-prd.md`, `03-architecture.md` | `docs/specflow/05-db-schema.md` | Normalized tables, composite indexes, `CHECK` constraints, integer-cent money, migrations |
| **04** | `ui-system` | `02-prd.md`, `01-discovery.md` | `docs/specflow/06-ui-system.md` | Flat visual tokens, typography, component states, WCAG 2.1 AA rules |
| **05** | `build-slice` | `04-tasks.md` + locked specs | Working source code + tests + updated `04-tasks.md` | Implements strictly one unchecked vertical slice at a time |
| **06** | `security-audit` | Codebase + `05-db-schema.md` | `docs/specflow/07-security-report.md` | Isolated `context: fork` review with Critical/High/Medium/Low severity ratings |
| **07** | `verify-qa` | Codebase + `01-discovery.md` + `02-prd.md` | `docs/specflow/08-qa-checklist.md` | Maps every happy path and edge case to automated test and build runs |
| **08** | `ship-release` | `07-security-report.md`, `08-qa-checklist.md` | `CHANGELOG.md` + release checklist | `disable-model-invocation: true` manual gate; never auto-pushes or force-tags |

---

## Cross-Agent Trigger & Adapter Mapping

SpecFlow deploys from a single canonical catalog into native agent conventions with zero rule drift:

| Agent / Tool | Native Trigger | Skill Directory | Project Rules File | Security Guardrail File |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `/<skill-name>` (e.g., `/deep-discover`) | `.claude/skills/<name>/SKILL.md` | `CLAUDE.md` (imports `@AGENTS.md`) | `.claude/settings.json` (`permissions.deny` for `.env`, `*.pem`, `*.key`) |
| **OpenAI Codex CLI** | `$<skill-name>` (e.g., `$db-schema`) | `.agents/skills/<name>/SKILL.md` | `AGENTS.md` | `.codex/config.toml` (`sandbox_mode = "workspace-write"`) |
| **Cursor / Windsurf / Antigravity / Universal** | `@<skill-name>` (e.g., `@security-audit`) | `.agents/skills/<name>/SKILL.md` | `AGENTS.md` | Documented in root `AGENTS.md` |

---

## CLI Commands

- `npx specflow init [--yes] [--agents <list>] [--no-guardrails] [--dry-run]` — Interactive setup wizard with non-destructive merging.
- `npx specflow add <skill-name> [--force]` — Install or update a single canonical skill into configured agent directories.
- `npx specflow list [--installed] [--json]` — List all 8 canonical skills, installation status, triggers, outputs, and flags.
- `npx specflow doctor [--strict] [--json]` — Run 8 repository hygiene, guardrail, and `docs/specflow/` quality checks (including unresolved placeholder & AI-slop detection).

---

## Golden Reference Outputs

See concrete, end-to-end SpecFlow artifacts ending in deterministic `GATE: PASS` finish gates under [`examples/reference-output/`](./examples/reference-output/):

- [`examples/reference-output/01-discovery.md`](./examples/reference-output/01-discovery.md) — Multi-round discovery brief with RBAC, integer-cent money invariants, idempotency, and non-goals.
- [`examples/reference-output/07-security-report.md`](./examples/reference-output/07-security-report.md) — Isolated (`context: fork`) STRIDE-lite security audit with exact `file:line` findings and patches.

Repositories can also customize Purpose Gates without relaxing Hard Gates by adding optional files under `.specflow/overrides/<skill-name>.md`.

---

## Non-Destructive & Offline by Design

- **Zero Runtime Network Calls:** All canonical skills are bundled into the `specflow` npm package at build time via `scripts/sync-catalog.mjs`.
- **Safe Markdown Merging:** `AGENTS.md` and `CLAUDE.md` updates are strictly scoped between `<!-- specflow:start -->` and `<!-- specflow:end -->` markers so custom team instructions remain untouched.
- **Malformed JSON Protection:** If `.claude/settings.json` contains invalid JSON, SpecFlow aborts safely without modifying it and outputs `.claude/settings.specflow-suggested.json`.

---

## Monorepo Layout

```text
specflow/
├── catalog/skills/          # Single source of truth for all 8 canonical skills
├── packages/cli/            # Published npm CLI package ("specflow")
├── apps/web/                # Static React + Vite + Tailwind + Three.js showcase
├── docs/specflow/           # Dogfooded specifications for SpecFlow itself
└── scripts/sync-catalog.mjs # Catalog validator and CLI/Web sync pipeline
```

### Local Development

```bash
npm install
npm run sync:catalog
npm run build
npm test
```

---

## Contributing & Security

- Please read the [Contributing Guide](./CONTRIBUTING.md) before opening a pull request.
- Participation in this repository is governed by our [Code of Conduct](./CODE_OF_CONDUCT.md).
- To report a security vulnerability privately, see our [Security Policy](./SECURITY.md).

## License

SpecFlow is open-source software licensed under the [MIT License](./LICENSE).
