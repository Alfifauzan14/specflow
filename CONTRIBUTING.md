# Contributing to SpecFlow

Thank you for contributing to **SpecFlow** (`alfifauzan14/specflow`). We welcome bug reports, canonical skill improvements, CLI adapter enhancements, test additions, and documentation refinements.

## Core Engineering Rules

1. **100% English:** All source code, comments, CLI messages, `SKILL.md` files, documentation, and web UI copy must be written in clear English.
2. **Single Source of Truth:** Edit skills only in `catalog/skills/<skill-name>/SKILL.md`. Do not hand-edit generated files in `packages/cli/catalog/` or `apps/web/src/data/skills.json`.
3. **npm Workspaces Only:** Use `npm` with Node.js >= 18. Do not introduce alternative package managers or lockfiles.
4. **Strict TypeScript & Safety:** Maintain `strict: true`, zero `any`, zero unhandled promise rejections, zero path-traversal vulnerabilities, and zero runtime network calls in `packages/cli`.
5. **Visual Discipline (`apps/web`):** Follow `docs/specflow/05-design-system-and-assets.md` — solid flat colors only, zero CSS gradients, zero rounded pill badges, authentic inline SVG brand logos, and `1.5px` monochrome Lucide icons.

## Development Workflow

```bash
git clone https://github.com/alfifauzan14/specflow.git
cd specflow
npm install
npm run sync:catalog
npm run build
npm test
```

## Canonical Skill Standards

Every skill in `catalog/skills/<name>/SKILL.md` must pass `npm run sync:check`:

- Valid YAML frontmatter containing `name` (lowercase kebab-case matching folder name, `< 64` characters) and `description` (`< 1024` characters).
- Explicit negative trigger sentence in `description` containing `"Do not use"`.
- Strict `< 500` line cap per `SKILL.md` (place extended domain banks in `references/`).
- Standardized **Semi-Automatic Handoff** section stating the artifact written to `docs/specflow/` and the exact next command.
- `security-audit` must declare `context: fork`.
- `ship-release` must declare `disable-model-invocation: true`.

## Submitting a Pull Request

1. Fork the repository and create a focused feature or fix branch from `main`.
2. Keep each PR scoped to one atomic change or vertical slice.
3. Add or update Vitest tests in `packages/cli/tests/` when changing CLI behavior.
4. If you modify `catalog/skills/`, run `npm run sync:catalog` so `apps/web/src/data/skills.json` is updated in your commit.
5. Verify all checks pass before opening your PR:

```bash
npm run sync:check
npm run build
npm test
```
