---
name: ui-system
description: Produces a concrete, accessible UI design system and screen specification in docs/specflow/06-ui-system.md covering color tokens, typography scale, responsive breakpoints, component states, and WCAG 2.1 AA contrast rules. Do not use for designing database tables, writing backend endpoints, or coding screens before visual tokens are locked.
---

# 04 — UI System

Translate `docs/specflow/01-discovery.md` and `docs/specflow/02-prd.md` into an unambiguous visual system, component contract, and responsive layout specification saved to `docs/specflow/06-ui-system.md`.

## Prerequisites

1. Read `docs/specflow/01-discovery.md`, `docs/specflow/02-prd.md`, and any existing design brief under `docs/specflow/`.
2. Respect every locked aesthetic and stack constraint (CSS framework, icon library, flat-color rules, forbidden visual patterns).

## UI Architecture & Accessibility Rules

1. **Semantic Color Tokens & WCAG 2.1 AA+ Contrast:**
   - Define exact CSS custom properties (`--bg-*`, `--border`, `--text-*`, `--accent-*`, semantic status colors) with hex codes and verified contrast ratios (`>= 4.5:1` for normal body copy, `>= 3:1` for large headings and interactive UI controls).
   - Enforce visual restraint consistent with the discovery brief (avoid unrequested gradients, glow effects, or decorative badge clutter).
2. **Typography, Spacing & Interactive Rhythm:**
   - Lock primary UI sans and monospace font families, weight scale, heading hierarchy, and uniform interactive control heights (`h-10` / `h-12`, `whitespace-nowrap`).
   - Specify tactile interaction feedback (hover, active press, focus-visible ring) without excessive animation noise.
3. **Mobile-First Responsive Contract:**
   - Specify layout behavior from `375px` mobile screens through `1440px+` desktop displays with **zero horizontal overflow**.
   - Mandate line wrapping (`whitespace-pre-wrap break-words`) for code snippets, terminal panels, and long file paths.
4. **Screen Map & Complete Component States:**
   - Map every screen or landing section required by `02-prd.md`.
   - Define all four states for every data-driven or interactive module: **Default**, **Loading**, **Empty**, and **Error** (including graceful fallbacks such as WebGL failure states).
5. **Keyboard & Reduced-Motion Accessibility:**
   - Document keyboard shortcuts, tab order, `Escape` dismissal for modals, semantic ARIA attributes (`aria-pressed`, `aria-expanded`, `aria-live`), and `prefers-reduced-motion` behavior.

## Required Output Structure (`docs/specflow/06-ui-system.md`)

1. **Visual Constitution & Non-Negotiable Constraints**
2. **Color Token Matrix** (CSS Token, Hex, Contrast Ratio, Usage Role)
3. **Typography, Spacing & Motion Specification**
4. **Screen & Section Hierarchy**
5. **Component State Matrix** (Default, Loading, Empty, Error)
6. **Responsive (`375px` / `1440px`) & Accessibility Checklist**

## Semi-Automatic Handoff

After writing `docs/specflow/06-ui-system.md`:
1. Summarize the locked color palette, typography scale, screen hierarchy, and accessibility guarantees.
2. Confirm the exact saved artifact path: `docs/specflow/06-ui-system.md`.
3. Prompt the user with the exact next command in the pipeline:
   - Claude Code: `/build-slice`
   - OpenAI Codex CLI: `$build-slice`
   - Cursor / Universal: `@build-slice`
