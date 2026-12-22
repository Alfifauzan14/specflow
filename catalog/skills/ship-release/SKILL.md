---
name: ship-release
description: Manual-only release gate that validates security and QA reports, drafts CHANGELOG.md entries, and generates a human-approved release checklist without auto-pushing or force-tagging. Do not use for automatic invocation during normal coding, refactoring, or unverified branches.
disable-model-invocation: true
---

# 08 — Ship Release (Manual Gate)

Prepare a verified, human-controlled release by enforcing security and QA gates, updating `CHANGELOG.md`, and emitting an explicit manual release checklist.

## Non-Negotiable Release Guardrails

1. **Manual Invocation Only:** Declares `disable-model-invocation: true` so agents never trigger release preparation autonomously.
2. **Mandatory Security & QA Gates:**
   - Read `docs/specflow/07-security-report.md` and confirm **zero unresolved Critical or High findings**.
   - Read `docs/specflow/08-qa-checklist.md` and confirm **all required QA checks and tests pass (`PASS`)**.
   - If either artifact is missing or reports blockers, **halt release preparation immediately** and list the exact blockers.
3. **Zero Auto-Push or Auto-Publish:**
   - **Never** run `git push`, `git push --force`, `git tag -f`, or `npm publish` without explicit, separate maintainer execution or approval.
   - Output exact copy-ready commands for the human maintainer to audit and run manually.

## Release Preparation Workflow

1. **Audit Gate Evidence:** Verify `docs/specflow/07-security-report.md` and `docs/specflow/08-qa-checklist.md` both pass.
2. **Verify Versions & Tarball Packaging:**
   - Check semantic version consistency across workspace `package.json` files.
   - For publishable npm packages, run `npm pack --dry-run` to confirm built outputs and bundled catalogs are included while secrets and dev files are excluded.
3. **Draft `CHANGELOG.md`:**
   - Follow Keep a Changelog structure (`Added`, `Changed`, `Fixed`, `Security`) summarizing user-visible changes since the previous release tag.
4. **Produce Human Release Checklist:**
   - Tag creation command (`git tag -a vX.Y.Z -m "Release vX.Y.Z"`)
   - Push command (`git push origin main --follow-tags`)
   - Publish command (`npm publish --access public`)
   - Post-release smoke test (`npx specflow@latest init --dry-run`)

## Semi-Automatic Handoff

After updating `CHANGELOG.md` and printing the manual release checklist:
1. Confirm both release gates (`docs/specflow/07-security-report.md` and `docs/specflow/08-qa-checklist.md`) passed with zero blockers.
2. Confirm the updated file path (`CHANGELOG.md`) and list the exact manual commands for maintainer review.
3. Stop cleanly and hand final execution control to the human maintainer (end of SpecFlow 8-skill pipeline; start the next feature cycle with `/deep-discover`, `$deep-discover`, or `@deep-discover`).
