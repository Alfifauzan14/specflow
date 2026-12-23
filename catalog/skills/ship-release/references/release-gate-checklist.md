# Ship Release — Release Gate & Artifact Checklist

Verify every section below before declaring `GATE: PASS` in `ship-release`. Never auto-push, force-tag, or auto-publish.

---

## 1. Upstream Finish Gate Audit (Mandatory Blockers)

| Upstream Artifact | Required Evidence | Action if Missing or Failed |
| :--- | :--- | :--- |
| `docs/specflow/07-security-report.md` | `Critical = 0`, `High = 0`, terminal `GATE: PASS`, timestamp/commit aligned with current codebase | **Abort immediately:** emit `GATE: OPEN (security-audit blocker)` |
| `docs/specflow/08-qa-checklist.md` | Zero failed or skipped required tests, real executed counts recorded, terminal `GATE: PASS` | **Abort immediately:** emit `GATE: OPEN (verify-qa blocker)` |
| Local verification commands | `sync:check`, full build, and test suite all exit `0` on the exact release commit | **Abort immediately:** fix failures before preparing release |

---

## 2. Semantic Versioning & Changelog Decision Matrix

| Bump Level | When to Apply | Required `CHANGELOG.md` Sections |
| :--- | :--- | :--- |
| **PATCH (`0.1.x`)** | Bug fixes, security hardening, doc/reference sync, non-breaking hygiene updates | `Security`, `Fixed`, `Changed` |
| **MINOR (`0.x.0`)** | Backward-compatible new commands, flags, skills, references, or presets | `Added`, `Changed`, `Fixed`, `Security` |
| **MAJOR (`x.0.0`)** | Breaking CLI flags, dropped Node engine versions, incompatible config/output schema | `Changed` (breaking notes first), `Removed`, `Added`, `Security` |

### Changelog Discipline
- Use exact ISO date (`YYYY-MM-DD`) and compare link (`[X.Y.Z]: https://.../compare/vPREV...vX.Y.Z`).
- Verify version numbers match identically across `package.json`, CLI `--version` output, and E2E version tests.
- Zero unresolved placeholders and zero vague marketing copy.

---

## 3. Publishable Package Tarball Audit (`npm pack --dry-run`)

Inspect every line of `npm pack --dry-run` before approving publication:
- **Must Be Included:** Compiled `dist/` entry point with executable shebang, synced `catalog/` (skills + `references/` + bundled presets), `package.json`, `README.md`, and `LICENSE`.
- **Must Be Excluded:** Test suites (`tests/`), TypeScript source (`src/` unless explicitly shipped), `.env`, `.env.*`, `*.pem`, `*.key`, `.git/`, scratch files, and local build caches.
- **README Link Check:** Package `README.md` uses absolute repository URLs for relative repo assets so registry pages render without broken images or links.

---

## 4. Human Maintainer Manual Execution & Rollback Checklist

Present these exact manual steps for human execution (never execute push/publish autonomously):

1. Review `git diff` and `CHANGELOG.md`.
2. Commit release prep and create annotated tag: `git tag -a vX.Y.Z -m "Release vX.Y.Z"`.
3. Push main and tag: `git push origin main --follow-tags`.
4. Publish package manually with 2FA approval (`npm publish --access public`) and create the matching GitHub Release.
5. Run post-publish cold smoke test in a clean temp directory outside the repo (`npx <pkg>@latest --version` and `--dry-run`).
6. **Rollback Plan:** If a critical regression is found post-publish, immediately ship a forward-fix patch release (`vX.Y.(Z+1)`) and deprecate the faulty version (`npm deprecate <pkg>@X.Y.Z "Superseded by X.Y.(Z+1)"`) rather than force-rewriting git history.
