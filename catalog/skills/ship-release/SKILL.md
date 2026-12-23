---
name: ship-release
description: Manual-only release gate that enforces zero unresolved Critical/High security findings and passing QA, drafts CHANGELOG.md, and emits a human release checklist without auto-pushing or force-tagging. Do not use for automatic invocation during normal coding, refactoring, or unverified branches.
disable-model-invocation: true
---

# 08 — Ship Release (Manual Gate)

Prepare a deterministic, human-approved release by auditing security and QA finish gates, verifying package artifacts, drafting `CHANGELOG.md`, and outputting an explicit manual publish checklist.

## Anti-Slop Engineering Principles

- **C-1 Intentionality:** Every changelog entry summarizes a concrete user-visible change backed by real commits or specs—zero marketing fluff.
- **C-2 Functional Completeness:** Verify versioning, tarball packaging (`npm pack --dry-run`), changelog grouping, and post-release smoke commands together.
- **C-3 Content-Driven Composition:** Derive release notes strictly from verified repository changes and passing gate artifacts.
- **C-4 Resilience:** Hard-block release preparation if either `07-security-report.md` or `08-qa-checklist.md` is missing, stale, or open.
- **C-5 Evidence Over Claims:** Quote the exact `GATE: PASS` lines from both upstream reports and exact tarball file lists before presenting publish steps.

## Overrides & Manual Invocation Rule

1. This skill declares `disable-model-invocation: true` and executes **only** when explicitly invoked by a human maintainer.
2. Read `references/release-gate-checklist.md` before auditing upstream gates, drafting `CHANGELOG.md`, or verifying package tarballs.
3. Check for an optional repository override file at `.specflow/overrides/ship-release.md` for changelog formatting preferences—never allow overrides to bypass security, QA, or manual-push Hard Gates.

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Release)
1. **Security Gate Verification:** Read `docs/specflow/07-security-report.md` and confirm `Critical = 0`, `High = 0`, and terminal `GATE: PASS`. If missing or `GATE: OPEN`, **abort immediately** with `GATE: OPEN (security-audit blocker)`.
2. **QA Gate Verification:** Read `docs/specflow/08-qa-checklist.md` and confirm zero failed/skipped required tests and terminal `GATE: PASS`. If missing or `GATE: OPEN`, **abort immediately** with `GATE: OPEN (verify-qa blocker)`.
3. **Zero Auto-Push, Zero Force-Tag, Zero Auto-Publish:** **NEVER** execute `git push`, `git push --force`, `git tag -f`, or `npm publish` autonomously. Output exact copy-ready commands for the human maintainer to audit and run manually.
4. **Clean Package Verification:** For publishable packages, run `npm pack --dry-run` (or equivalent) to confirm required build outputs and bundled catalogs are included while tests, `.env`, `.env.*`, `*.pem`, `*.key`, and private files are excluded.

### Purpose Gates (Tunable via `.specflow/overrides/ship-release.md`)
- Follow Keep a Changelog sections (`Added`, `Changed`, `Fixed`, `Security`) with semantic versioning (`major.minor.patch`).

## Release Preparation Workflow

1. **Audit Upstream Finish Gates:** Inspect `docs/specflow/07-security-report.md` and `docs/specflow/08-qa-checklist.md` and verify both end with `GATE: PASS`.
2. **Verify Workspace State & Tarball:**
   - Check version alignment across `package.json` workspaces.
   - Run `npm pack --dry-run` for publishable packages and confirm clean tarball contents.
3. **Draft / Update `CHANGELOG.md`:**
   - Record concrete, verifiable user-facing entries under the target release heading and ISO date.
4. **Emit Human Release Checklist:**
   - Tag command: `git tag -a vX.Y.Z -m "Release vX.Y.Z"`
   - Push command: `git push origin main --follow-tags`
   - Publish command (when applicable): `npm publish --access public`
   - Post-release smoke test: `npx @alfifauzan/specflow@latest init --dry-run`

## Verification Before Finish Gate

Confirm before concluding:
- Both `07-security-report.md` and `08-qa-checklist.md` verified at `GATE: PASS`.
- `CHANGELOG.md` drafted cleanly with zero unresolved placeholders.
- Zero `git push`, force-tag, or `npm publish` commands were executed automatically.

## Semi-Automatic Handoff

Confirm both upstream gates passed, list the updated `CHANGELOG.md` path and exact manual release commands for maintainer review, and end with the deterministic Finish Gate:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<missing/failed security-audit or verify-qa gate>)` if any release blocker exists.)*

Next step (human maintainer only):
- Review `CHANGELOG.md` and execute the manual tag, push, and publish commands above.
- Start the next feature cycle with `/deep-discover` | `$deep-discover` | `@deep-discover`.
