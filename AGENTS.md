# AGENTS.md — SpecFlow Repository Contract

<!-- specflow:start -->
## SpecFlow Engineering Rules

This repository dogfoods **SpecFlow**. Read the locked specifications in `docs/specflow/` before writing or modifying code:

- `docs/specflow/01-discovery.md`
- `docs/specflow/02-prd.md`
- `docs/specflow/03-architecture.md`
- `docs/specflow/04-tasks-and-oss-roadmap.md`
- `docs/specflow/05-design-system-and-assets.md`

### Non-Negotiable Constraints

1. **Zero Spec Drift:** Never invent unrequested features or deviate from locked specifications.
2. **100% English:** Keep all source code, comments, CLI output, `SKILL.md` files, README, governance docs, and web UI copy in clear English.
3. **Locked Toolchain:** Use npm workspaces (`packages/*`, `apps/*`) on Node.js >= 18. Do not introduce Bun, Next.js, shadcn/ui, Vercel, Supabase, or any backend server.
4. **Strict TypeScript & Security Hygiene:** Enforce `strict: true`, zero `any`, zero unhandled promise rejections, strict input whitelisting against path traversal, and zero runtime network calls in `packages/cli`.
5. **Single Source of Truth for Skills:** Edit canonical skills only under `catalog/skills/<skill-name>/SKILL.md` and run `npm run sync:catalog` to sync `packages/cli/catalog/` and `apps/web/src/data/skills.json`.
6. **Flat Visual Discipline (`apps/web`):** Use only solid flat colors (`#FFFFFF`, `#F6F7F8`, `#E5E7EB`, `#181C20`, `#5A626A`, `#2A8C6A`, `#E86A4A`), zero CSS gradients, zero rounded pill badges, zero eyebrow spam, authentic inline SVG brand logos, and `1.5px` monochrome Lucide icons.
7. **Verification Gate:** Run `npm run sync:check`, `npm run build`, and `npm test` after every phase and resolve every failure before reporting completion.
8. **Secret & Release Safety:** Never inspect `.env`, `.env.*`, `*.pem`, or `*.key` files. Never run `git push --force`, force-tag, or auto-publish releases without explicit human approval.
<!-- specflow:end -->
