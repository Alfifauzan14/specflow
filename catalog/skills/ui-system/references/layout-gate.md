# UI System — 3-Viewport Responsive Layout Gate

Every UI specification and implementation must verify layout integrity across three canonical viewports before declaring `GATE: PASS`.

---

## 1. Mandatory Viewport Matrix

| Viewport | Target Device Class | Required Structural Checks |
| :--- | :--- | :--- |
| **`1440px`** | Desktop (`1440 x 900`) | Balanced max-width container (`max-w-6xl`), crisp 3-second above-the-fold hero, multi-column grids aligned on shared baseline, zero stretched unreadable prose lines (`max-w-2xl`–`max-w-3xl`). |
| **`820px`** | Tablet (`820 x 1180`) | Clean 2-column grid step-down, navigation bar fits without awkward wrapping, interactive stage controls keep uniform `h-10`/`h-12` button heights, zero clipped labels. |
| **`390px`** (and `375px` min floor) | Mobile (`390 x 844`) | **Zero horizontal overflow** (`scrollWidth <= innerWidth`), stacked single-column cards, wrapped code/terminal strings (`whitespace-pre-wrap break-words`), touch targets `>= 40px` tall, modal fits inside viewport with internal scroll. |

---

## 2. Bounded 3-Round Responsive Fix Loop

When validating a UI spec or live build against `1440px`, `820px`, and `390px`:

1. **Round 1 — Baseline Audit:** Inspect every section across all 3 viewports for overflow, button clipping, contrast failures, awkward line wraps, or broken interactive states.
2. **Round 2 — Targeted Remediation:** Fix all reported layout defects simultaneously (flex `min-w-0`, grid column stepping, responsive padding, wrapped `<code>`/`<pre>`). Re-verify all 3 viewports.
3. **Round 3 — Final Lock Check:** Re-audit any remaining edge cases (modal open state, long command copy boxes, small-screen nav bar).
   - If zero defects remain -> declare **`GATE: PASS`**.
   - If defects persist after Round 3 -> stop thrashing and declare **`GATE: OPEN (<exact viewport + failing element>)`** for human architectural input.

---

## 3. Four-State Component Contract

Every data-driven, interactive, or hardware-rendered component in `06-ui-system.md` must specify:

| State | Required Behavior |
| :--- | :--- |
| **Default** | High-contrast steady state with clear affordances and keyboard shortcuts (`aria-pressed`, `aria-expanded`). |
| **Loading** | Fixed-height flat surface placeholder matching final geometry to prevent Cumulative Layout Shift (CLS). |
| **Empty** | Plain human guidance stating why nothing is shown and the exact single command/action to populate it. |
| **Error / Fallback** | Non-crashing recovery surface (e.g., static SVG diagram if WebGL fails, actionable message on clipboard/API error). |
