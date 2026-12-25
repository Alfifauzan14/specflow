---
name: ui-system
description: Creates a Taste-Skill Grade, accessible UI design system and screen specification in docs/specflow/06-ui-system.md enforcing material/light art direction, 3-second clarity, plain human copy, strict anti-slop bans, and responsive layout gates at 1440px, 820px, and 390px. Do not use for writing database schemas, backend APIs, or shipping full screens before visual tokens and layout gates are locked.
---

# 04 — UI System (Taste-Skill Grade)

Translate `docs/specflow/01-discovery.md` and `docs/specflow/02-prd.md` into an authoritative visual language, copywriting discipline, component state contract, and responsive layout specification saved to `docs/specflow/06-ui-system.md`.

## Anti-Slop Engineering Principles

- **C-1 Intentionality:** Every color token, border, shadow, and motion rule must reflect a coherent material and light direction—never decorative noise.
- **C-2 Functional Completeness:** Specify all four states (**Default**, **Loading**, **Empty**, **Error**) plus keyboard navigation and reduced-motion fallbacks for every interactive module.
- **C-3 Content-Driven Composition:** Let real product content dictate layout geometry; reject cookie-cutter SaaS hero/3-card templates.
- **C-4 Resilience:** Guarantee zero horizontal overflow, clean text wrapping, and graceful fallbacks (e.g., non-crashing error state or static fallback when media, hardware devices, or APIs fail) across desktop, tablet, and mobile viewports.
- **C-5 Evidence Over Claims:** Verify WCAG 2.1 AA+ contrast ratios numerically and pass the responsive self-check across `1440px`, `820px`, and `390px` before locking.

## Overrides & Progressive Disclosure

1. Check for an optional repository override file at `.specflow/overrides/ui-system.md` and apply its Purpose Gate aesthetic adjustments without breaking Hard Gates.
2. Read `references/anti-slop-ui.md` for banned patterns and plain-copy rules, and read `references/layout-gate.md` for the 3-viewport responsive audit and bounded fix protocol.

## Prerequisites

1. Read `docs/specflow/01-discovery.md`, `docs/specflow/02-prd.md`, and any existing brand/design spec under `docs/specflow/`.
2. Respect all locked palette, styling framework, typography, and asset constraints.

## Hard Gates vs. Purpose Gates

### Hard Gates (Non-Negotiable — Block Completion)
1. **Material & Light Art Direction:** Define an explicit physical metaphor (surface finish, border hairline weight, tactile press physics, neutral lighting) with exact hex tokens and verified WCAG 2.1 AA+ contrast (`>= 4.5:1` body text, `>= 3:1` large headings and UI controls).
2. **3-Second Clarity Rule:** Above the fold must communicate (a) what the product is, (b) the primary concrete action, and (c) verifiable proof—understandable within 3 seconds with zero decoding.
3. **Plain Human Copy (Zero Marketing Fluff):** Use direct, concrete engineering verbs. Ban hype buzzwords, hollow slogans, and filler adverbs (see `references/anti-slop-ui.md`).
4. **Hard Anti-Slop Bans:** Strictly forbid:
   - Preset purple/cyan neon glow or dark-mode cyber-slop aura
   - Pill badge spam (`rounded-full` status chips floating above headings)
   - Eyebrow spam (stacking repetitive uppercase promo tags on every block)
   - Generic filler 3-card feature trios with stock icons
   - Unrequested CSS gradients (`linear-gradient`, `radial-gradient`, `conic-gradient`) and glassmorphism blur
5. **Authentic Brand Marks & Monochrome Icons:** Render authentic inline SVGs for real external brands and uniform-stroke monochrome icons for UI chrome.
6. **3-Viewport Responsive Self-Check (Max 3 Fix Rounds):** Audit layout rules and component sizing at **1440px** (desktop), **820px** (tablet), and **390px** (mobile) using `references/layout-gate.md`. Allow at most **3 bounded fix rounds**; if any clipping, overflow, or contrast violation remains after round 3, exit with `GATE: OPEN`.
7. **Secret & Command Safety:** Never read `.env`, `.env.*`, `*.pem`, or `*.key` files, and never run destructive shell or git commands.

### Purpose Gates (Tunable via `.specflow/overrides/ui-system.md`)
- Tune spacing density, card radii, and accent pairings to match the repository's brand identity while honoring all Hard Gates.

## Required Output Artifact (`docs/specflow/06-ui-system.md`)

1. **Material & Light Art Direction + Hard Bans**
2. **Color Token Matrix** (CSS Token, Hex, Verified Contrast Ratio, Role)
3. **Typography, Spacing & Tactile Physics** (sans + mono scale, uniform button heights, press states, `prefers-reduced-motion`)
4. **3-Second Hero & Screen Hierarchy** (real content architecture—zero filler trios)
5. **Component State Matrix** (Default, Loading, Empty, Error for every interactive surface)
6. **Responsive Layout Gate Verification** (`1440px`, `820px`, `390px` audit table + accessibility checklist)

## Verification Before Finish Gate

Cross-check `docs/specflow/06-ui-system.md` against `references/anti-slop-ui.md` and `references/layout-gate.md`:
- Zero banned visual patterns or marketing buzzwords appear in copy or token specs.
- All text/surface pairs meet WCAG 2.1 AA+ contrast thresholds.
- `1440px`, `820px`, and `390px` layout constraints pass cleanly within `<= 3` fix rounds.

## Semi-Automatic Handoff

Summarize the locked material direction, verified color tokens, screen map, and 3-viewport gate outcome, confirm the saved artifact path (`docs/specflow/06-ui-system.md`), and end with the deterministic Finish Gate and exact next command:

```text
GATE: PASS
```
*(Or `GATE: OPEN (<list unresolved visual ban, contrast, or viewport violations>)` if any Hard Gate fails.)*

Next command:
- Claude Code: `/build-slice`
- OpenAI Codex CLI: `$build-slice`
- Cursor / Universal: `@build-slice`
