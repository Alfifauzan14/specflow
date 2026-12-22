# 05 — Design System, Brand Logo & Asset Pack Specification

**Project:** SpecFlow (`alfifauzan14/specflow`)\
**Aesthetic Direction:** Tactile Indie Hardware (`openbot.run` craft) + Eye-Friendly Warm Flat Editorial

---

## 1. Strict Visual Constitution (Non-Negotiable Rules)

1. **100% Solid Flat Colors — ZERO Gradients:** No `linear-gradient`, `radial-gradient`, or `conic-gradient` anywhere in CSS, SVG, Canvas, or Three.js backdrops.
2. **ZERO Rounded Pill Badges:** No decorative `rounded-full` status pills, marketing tags, or "NEW / BETA" chips floating above headings. Use crisp monospace labels or hairline dividers instead.
3. **Anti-AI-Slop Discipline:** No neon purple/cyan glow, no glassmorphism blur, no floating 3D blobs, no generic robot illustrations. Every visual element serves a tactile hardware or engineering purpose.
4. **Authentic Brand Marks Only:** Whenever referencing Claude, OpenAI Codex, Cursor, GitHub, npm, or Cloudflare, render their authentic inline SVG marks—never generic placeholder icons.
5. **Mobile-First Precision:** Zero horizontal overflow on 375px screens; uniform button heights (`h-10`, `whitespace-nowrap`); wrapped terminal lines (`whitespace-pre-wrap break-words`).

---

## 2. Color Token System (WCAG 2.1 AA+ Verified)

| CSS Token | Hex | Contrast vs. Canvas | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--bg-cream` | `#FAF8F4` | Base | Primary page canvas, light code blocks, mascot solid background |
| `--bg-stage` | `#EFECE4` | Subtle | 3D Spec Machine studio stage & SVG Patchbay circuit tray |
| `--bg-surface` | `#FFFFFF` | Clean | Elevated flat cards, skill modals, marquee chips, footer |
| `--border` | `#E3DFD6` | Hairline | `1px` crisp structural borders, dividers, table rules |
| `--text-ink` | `#1E242B` | `14.6:1` (AAA) | Headings, primary copy, dark CLI terminal background, primary buttons |
| `--text-muted` | `#5C646D` | `5.8:1` (AA+) | Secondary descriptions, subtitles, metadata labels |
| `--accent-sage` | `#2A8C6A` | `4.1:1` (AA Large / UI) | Primary brand accent (mascot scroll, active stage keys, CLI doctor button, signal pulses, hover `#227457`) |
| `--accent-coral` | `#E86A4A` | `3.1:1` (UI Accent) | Secondary tactile hardware accent (mascot antenna & chest gauge, 3D rotary dial, hover `#D5593A`) |
| `--term-border` | `#343D48` | Dark UI | Hairline dividers inside dark CLI & Guardrail cards |
| `--term-input` | `#171C22` | Dark UI | Terminal header bar & command input strip |

---

## 3. Typography & Spacing Scale

* **Primary UI Sans:** `Inter` (`400`, `500`, `600`, `700`) — tight tracking (`-0.025em`) on hero display headings (`text-4xl sm:text-6xl`).
* **Technical Monospace:** `JetBrains Mono` (`400`, `500`, `600`, `700`) — CLI commands, file paths (`docs/specflow/`), hardware readouts, stage numbers (`01`–`08`).
* **Tactile Press Physics:** Every interactive button uses `.tactile-btn` (`transition: transform 120ms ease, background-color 150ms ease, border-color 150ms ease; &:active { transform: translateY(1px) scale(0.985); }`).

---

## 4. Brand Logo & Asset Inventory

### 4.1 SpecFlow Mascot Logo (`apps/web/public/logo.png`)

* **Character:** Minimal flat-vector friendly square hardware robot with bold `#1E242B` outlines, happy smiling eyes, a calm sage teal (`#2A8C6A`) visor inner rim and rolled blueprint scroll held in its right hand, and a cozy soft coral (`#E86A4A`) round antenna tip and chest dial gauge needle on a solid `#FAF8F4` square background (`1024x1024`, `1:1`).
* **Placement Sizes:**
  * Navbar brand mark: `32x32` (`h-8 w-8 rounded-md border border-[#E3DFD6]`)
  * Hero focal mascot: `96x96` (`h-24 w-24 rounded-2xl border border-[#E3DFD6]` with subtle 4s idle float)
  * Footer mark: `56x56` (`h-14 w-14 rounded-xl border border-[#E3DFD6]`)
  * Favicon & Apple Touch Icon: `public/favicon.png` (exported from same `1:1` mascot).

### 4.2 Authentic Inline Brand SVG Catalog (`apps/web/src/components/BrandLogos.tsx`)

| Brand | Color Fill / Stroke | Placement in Web App |
| :--- | :--- | :--- |
| **Claude (Anthropic)** | `#D97757` (official terracotta starburst) | Hero brand strip, Patchbay `Claude /` button, Marquee Row 1 |
| **OpenAI Codex** | `currentColor` (`#1E242B` / `#FAF8F4`) | Hero brand strip, Patchbay `Codex $` button, Marquee Row 1 |
| **Cursor** | `currentColor` (3D isometric cube) | Hero brand strip, Patchbay `Universal @` button, Marquee Row 1 |
| **GitHub** | `currentColor` (Octocat mark) | Navbar GitHub link, Marquee Row 1, Footer CTA |
| **npm Registry** | `#CB3837` (official npm red mark) | Hero brand strip, Marquee Row 1 |
| **Cloudflare Pages** | `#F38020` (official Cloudflare orange cloud) | Hero brand strip, Marquee Row 1 |

### 4.3 UI Icon System

* **Library:** `lucide-react` exclusively for UI chrome (`terminal`, `copy`, `check`, `file-code-2`, `sliders`, `chevron-down`, `x`, `box`).
* **Stroke Rule:** Strictly `strokeWidth={1.5}` monochrome (`#1E242B`, `#5C646D`, or `#2A8C6A`), matching `openbot.run`'s minimal line craft.

---

## 5. Interactive Module & Animation Specifications

### 5.1 Three.js 3D Spec Machine (`SpecMachine3D.tsx`)

* **Geometry:** Procedural matte cream chassis (`BoxGeometry(4.6, 0.56, 2.7)`), dark espresso plinth (`#1E242B`), recessed OLED bezel with dynamic `CanvasTexture` (`512x256`), pulsing status LED cube (`#2A8C6A` / `#E86A4A`), 4 clickable mechanical keycaps (`1–4` mapped to Claude, Codex, Cursor, Antigravity), rotatable coral rotary dial (`CylinderGeometry`, `Space` shortcut), and repluggable `TubeGeometry` 3D patch cable switching across 3 sockets (`SPEC PIPELINE`, `FORKED AUDIT`, `MANUAL RELEASE`).
* **Motion:** Gentle sine-wave float (`0.04` amplitude), smooth mouse-tilt parallax (damped `0.07`), mechanical keycap press spring (`0.22` lerp), smooth dial rotation (`0.16` lerp).

### 5.2 Light-Mode 4-Step Animated Workflow (`WorkflowFlow.tsx`)

* **Airy Visual Hierarchy:** Replaces heavy dark terminal/JSON walls with a clean light card (`#FFFFFF` + `#EFECE4` SVG stage + `#FAF8F4` short explanation card).
* **Motion & Controls:** Auto-advancing 4-step tabs (`grid-cols-2 sm:grid-cols-4 h-12 whitespace-nowrap`), Pause/Resume toggle, smooth progress bar, animated dashed SVG signal flow (`signalDash` 1.4s), entrance fade (`stepFadeIn`), and one-click command copy.