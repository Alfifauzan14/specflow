## Summary
Describe what this pull request changes and why.

## Related Issue
Reference any related issue number (for example, `Fixes #12`) or state that this is a standalone change.

## Verification Checklist
- [ ] `npm run sync:check` exits `0`
- [ ] `npm run build` succeeds for both `packages/cli` and `apps/web`
- [ ] `npm test` passes all Vitest suites
- [ ] TypeScript compiles cleanly with `strict: true` and zero `any`
- [ ] All code, comments, CLI output, skills, docs, and web copy are 100% English
- [ ] No generated files in `packages/cli/catalog/` are committed
- [ ] Any `apps/web` changes follow `docs/specflow/05-design-system-and-assets.md` (zero gradients, zero rounded pill badges)
