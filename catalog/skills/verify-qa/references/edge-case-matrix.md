# Verify QA — 1-to-1 Edge-Case & Live Runtime Rubric

Use this stack-agnostic rubric when authoring `docs/specflow/08-qa-checklist.md` so every product requirement and failure mode is backed by real runtime evidence (`C-5`), never static "paper compliance".

---

## 1. 1-to-1 Traceability Matrix Template

Extract every numbered journey and every row from the **Edge Cases & Failure Modes** table in `docs/specflow/01-discovery.md` and map each item individually:

| Discovery Item | Expected Locked Mitigation | Executed Verification (Test / Live Run) | Observed Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| Edge Case 1 (e.g., duplicate checkout submit) | Idempotency key returns prior order without double charge | `tests/orders.test.ts: replays idempotent POST` | `201` then `200`, `1` order row persisted | `PASS` |
| Edge Case 2 (e.g., rapid date-range switching) | Stale fetch aborted via `AbortController`; latest range wins | Live browser run (`Playwright / Chromium`) | Rapid 5-click toggle shows final date accurately | `PASS` |
| Edge Case 3 (e.g., LAN access over `http://192.168.x.x`) | Client ID helper avoids `crypto.randomUUID()` crash in non-secure context | Live browser run over non-HTTPS origin | Order created with `0` console errors | `PASS` |

**Rule:** Never collapse multiple edge cases into a vague "All edge cases tested" row. Every single failure mode gets its own row.

---

## 2. Live Browser Runtime Verification (Hard Gate for Web / UI Surfaces)

Backend unit tests and successful bundler builds CANNOT detect browser runtime bugs. For any Web or browser-rendered UI, verify the running application directly in a real browser:

- **Interactive Happy & Error Paths:** Click through primary flows, form validation errors, empty states, and page reloads against the running server/API.
- **Console & Network Cleanliness:** Confirm `0` uncaught exceptions, `0` console errors, and `0` unexpected `4xx`/`5xx` API responses during load and interaction.
- **Rapid Interaction & Race Conditions:** Trigger fast filter/date switches, rapid pagination, and double-click submissions to confirm stale async responses cannot overwrite newer UI state.
- **Non-HTTPS / LAN Secure-Context Pitfalls (when local/LAN access is in scope):** Verify client code does not crash on secure-context-only APIs (`crypto.randomUUID()`, `navigator.clipboard`, Service Workers, Web Crypto) when accessed via `http://<lan-ip>:<port>`.
- **Print & Device Layouts (when receipts, invoices, or reports are printable):** Emulate `@media print` in the browser and verify page breaks, paper width (e.g., 58mm/80mm thermal or A4), hidden navigation chrome, and legible contrast.
- **Responsive Zero-Overflow & Accessibility:** Verify `1440px`, `820px`, and `390px` (plus `375px` floor) with `scrollWidth <= innerWidth`, keyboard navigation, `Escape` modal dismissal, WCAG 2.1 AA+ contrast, and `prefers-reduced-motion`.

---

## 3. Surface-Specific Non-Functional Checks

### Backend / API Surfaces (when applicable)
- **AuthZ & Isolation:** Unauthorized and cross-tenant requests return `401`/`403`/`404` without leaking sensitive fields.
- **Validation & Limits:** Oversized payloads, invalid types, and illegal state transitions return explicit `400`/`409`/`422` responses.
- **Concurrency & Idempotency:** Retried writes and concurrent mutations preserve data invariants without duplicate rows.

### CLI / Local Tool Surfaces (when applicable)
- **Exit Code Contract:** Deterministic exit codes (`0` success, `1` error/validation failure, `2` user cancel where defined).
- **Safe Non-Mutation:** `--dry-run` (if supported) performs zero disk writes; malformed user configs are never clobbered.
- **Path & Input Safety:** Traversal payloads (`../`, `/`, `\`) and unknown identifiers fail cleanly with exit `1`.

### Mobile / Desktop Surfaces (when applicable)
- **Lifecycle & Offline Recovery:** Verify cold start, background/foreground resume, offline queue or clear offline banner, and screen orientation/keyboard inset handling.

---

## 4. Evidence Integrity Rules

1. **Exact Counts Only:** Record exact executed totals (e.g., `24 passed, 0 failed, 0 skipped`)—never write "tests look good".
2. **Freshness Rule:** If any source file changed after a test or browser run, re-run the affected verification before declaring `GATE: PASS`.
3. **No Paper Compliance:** If a Web/UI project cannot be tested in a live browser in the current environment, mark live browser checks `GAP` and emit `GATE: OPEN (live browser runtime verification required)`.
