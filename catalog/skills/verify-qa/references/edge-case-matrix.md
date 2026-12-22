# Verify QA — 1-to-1 Edge-Case Traceability Rubric

Use this rubric when authoring `docs/specflow/08-qa-checklist.md` so every product requirement and failure mode is backed by real execution evidence (`C-5`).

---

## 1. 1-to-1 Traceability Matrix Template

Extract every numbered journey and every row from the **Edge Cases & Failure Modes** table in `docs/specflow/01-discovery.md` and map each item individually:

| Discovery Item | Expected Locked Mitigation | Executed Verification (Test / Command) | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| Edge Case 1 (e.g., existing `CLAUDE.md`) | Non-destructive sentinel merge preserves custom lines | `packages/cli/tests/merger.test.ts` | 10/10 passed | `PASS` |
| Edge Case 2 (e.g., malformed `settings.json`) | Abort safely + write `.specflow-suggested.json` | `packages/cli/tests/merger.test.ts` | Original byte-identical | `PASS` |

**Rule:** Never collapse multiple edge cases into a vague "All edge cases tested" row. Every single failure mode gets its own row.

---

## 2. Non-Functional Verification Checklist

### CLI Surfaces (`packages/cli`)
- **Offline Execution:** Zero runtime network calls verified statically and in isolated temp directory runs.
- **Exit Code Contract:** `0` on success, `1` on invalid input/error/strict-doctor failure, `2` on interactive cancel.
- **Dry-Run Guarantee:** `--dry-run` creates zero files or directories in an empty workspace.
- **Path Traversal Guard:** `add ../...`, `add foo/bar`, and unknown names exit `1` with zero disk writes.
- **Strict Doctor Gate:** `doctor --strict` passes on clean initialized repo and fails (`1`) on warnings, missing guardrails, placeholders, or AI-slop specs.

### Web Surfaces (`apps/web`, when applicable)
- **Production Build:** `tsc --noEmit && vite build` exits `0` with zero TypeScript or bundler warnings.
- **Bundle Budget:** Initial non-lazy JS+CSS stays within locked gzipped budget (`< 250 KB`).
- **Responsive Zero-Overflow:** Verified at `1440px`, `820px`, and `390px` (and `375px` floor) with `scrollWidth <= innerWidth`.
- **Accessibility & Motion:** Keyboard shortcuts, `Escape` modal dismissal, `aria-pressed`/`aria-expanded`, WCAG 2.1 AA+ contrast, and `prefers-reduced-motion` respected.
- **Console Cleanliness:** Zero uncaught page errors and zero console errors on load and interaction.

---

## 3. Evidence Integrity Rules

1. **Exact Counts Only:** Record `22 passed, 0 failed, 0 skipped`—never write "tests look good".
2. **Freshness Rule:** If any source file changed after a test run, re-run the affected suite before declaring `GATE: PASS`.
3. **Honest Open Gates:** If an external manual check cannot be executed in the current environment, mark it `GAP` and emit `GATE: OPEN (<unverified item>)`.
