# 05 — Design System, Brand Logo & Asset Pack Specification

**Project:** SpecFlow (`alfifauzan14/specflow`)  
**Aesthetic Direction:** Tactile Indie Hardware (`openbot.run` craft) + Crisp Studio White Minimal Editorial

---

## 1. Strict Visual Constitution (Non-Negotiable Rules)

1. **100% Solid Flat Colors — ZERO Gradients:** No `linear-gradient`, `radial-gradient`, or `conic-gradient` anywhere in CSS, SVG, Canvas, or Three.js backdrops.
2. **ZERO Rounded Pill Badges & ZERO Eyebrow Spam:** No decorative `rounded-full` status pills, marketing tags, or stacked uppercase eyebrow lines above every section heading. Use clean typographic hierarchy and subtle inline metadata instead.
3. **Anti-AI-Slop Discipline:** No neon purple/cyan glow, no glassmorphism blur, no floating 3D blobs, no filler 3-card feature trios. Every visual element serves a tactile hardware or engineering purpose.
4. **Authentic Brand Marks Only:** Render authentic inline SVGs for Claude, OpenAI Codex, Cursor, Antigravity, GitHub, npm, and Cloudflare—never placeholder icons.
5. **Mobile-First Precision (`375px` / `390px` / `820px` / `1440px`):** Zero horizontal overflow (`overflow-x-clip` so sticky sidebars remain pinned), comfortable touch targets (`min-h-[44px]`), uniform single-line button rhythm (`whitespace-nowrap`), and wrapped code blocks (`whitespace-pre-wrap break-words`).

---

## 2. Color Token System (Crisp Studio White — WCAG 2.1 AA+ Verified)

| CSS Token | Hex | Contrast vs. Canvas | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#FFFFFF` | Base | Pure white primary page canvas, cards, navbar, footer |
| `--bg-stage` | `#F6F7F8` | Subtle | Cool studio gray 3D Spec Machine stage, SVG workflow tray, recessed code panels |
| `--bg-surface` | `#FFFFFF` | Clean | Elevated flat cards, skill modals, marquee chips |
| `--border` | `#E5E7EB` | Hairline | `1px` crisp structural borders, dividers, table rules |
| `--text-ink` | `#181C20` | `17.3:1` (AAA) | Headings, primary copy, dark CTA buttons, 3D plinth |
| `--text-muted` | `#5A626A` | `6.1:1` (AA+) | Secondary descriptions, subtitles, inline metadata |
| `--accent-sage` | `#2A8C6A` | `4.2:1` (AA Large / UI) | Primary brand accent (active keys, signal pulses, ready posture, hover `#227457`) |
| `--accent-coral` | `#E86A4A` | `3.2:1` (UI Accent) | Secondary tactile hardware accent (rotary dial, manual/fork metadata, blocked alert, hover `#D5593A`) |
| `--term-border` | `#2D333B` | Dark UI | Hairline dividers inside 3D OLED screen & dark copy buttons |
| `--term-input` | `#14181C` | Dark UI | 3D OLED canvas backdrop |

---

## 3. Multi-Page Hash Architecture (`#/` & `#/docs/<slug>`)

* **`#/` (Minimal Visual Landing Page):** Concise visual showcase (zero uppercase eyebrow clutter) linking directly to `#/docs/quickstart` from the navbar, hero CTA, skill grid, and footer, with a sleek collapsible FAQ accordion living exclusively on `#/`.
* **`#/docs/<slug>` (`apps/web/src/pages/DocsPage.tsx`):** True multi-page client-side hash documentation with 6 plain-English pages (defaults `#/docs` → `#/docs/quickstart`):
  * `#/docs/quickstart` — Quickstart & CLI Reference (full 6-command + global flag cards with 1-click Copy)
  * `#/docs/skills` — How the 8 Skills Work (8 core skills + built-in `change-spec` helper)
  * `#/docs/agents` — Using With Your AI Tool (`/`, `$`, `@`)
  * `#/docs/safety` — Safety & Existing Configs
  * `#/docs/overrides` — Framework Presets & Overrides (`.specflow/overrides/`)
  * `#/docs/doctor` — Health Checks & CI (`specflow doctor --strict`)
* **Navigation Ergonomics:** Root uses `overflow-x: clip` (never `overflow-x: hidden`) so the desktop **left** sidebar stays cleanly pinned (`lg:sticky lg:top-20 lg:h-[calc(100vh-5rem)] lg:overflow-y-auto`), while mobile (`375px–390px`) uses a sticky sub-header + right-side slide-over Menu drawer. Each doc page ends with minimal Previous / Next muted text links (`← Prev` / `Next →`).

---

## 4. Typography & Interactive Physics

* **Primary UI Sans:** `Inter` (`400`, `500`, `600`, `700`) — tight tracking (`-0.025em`) on hero display headings (`text-4xl sm:text-6xl`).
* **Technical Monospace:** `JetBrains Mono` (`400`, `500`, `600`, `700`) — CLI commands, file paths (`docs/specflow/`), hardware OLED readouts, stage numbers (`01`–`08`).
* **Tactile Press Physics:** Every interactive button uses `.tactile-btn` (`transition: transform 120ms ease, background-color 150ms ease, border-color 150ms ease; &:active { transform: translateY(1px) scale(0.985); }`) and maintains `min-h-[44px]` touch ergonomics.

---

## 5. Brand Logo & Asset Inventory

### 5.1 Seamless SpecFlow Mascot (`apps/web/public/logo.png`)

* **Rendering Rule:** Render cleanly on `#FFFFFF` using `mix-blend-multiply` with **NO double rounded border box** around it so the mascot integrates directly into the crisp white canvas.
* **Placement Sizes:**
  * Navbar brand mark: `32x32` (`h-8 w-8 object-contain mix-blend-multiply`)
  * Hero focal mascot: `96x96` (`h-24 w-24 object-contain mix-blend-multiply` with subtle 4s idle float)
  * Footer mark: `56x56` (`h-14 w-14 object-contain mix-blend-multiply`)
  * Favicon & Apple Touch Icon: `public/favicon.png` (`128x128`).
  * Social / Open Graph Preview: `public/og-preview.png` (`1200x630`, clean Hero-only desktop capture with zero scrollbars).

### 5.2 Authentic Inline Brand SVG Catalog (`apps/web/src/components/BrandLogos.tsx`)

| Brand | Color Fill / Stroke | Placement in Web App |
| :--- | :--- | :--- |
| **Claude (Anthropic)** | `#D97757` (official terracotta starburst) | Hero strip, 3D Console key `1`, Workflow `Claude /`, Marquee Row 1, Skill cards |
| **OpenAI Codex** | `currentColor` (`#181C20` / `#FFFFFF`) | Hero strip, 3D Console key `2`, Workflow `Codex $`, Marquee Row 1, Skill cards |
| **Cursor** | `currentColor` (3D isometric cube) | Hero strip, 3D Console key `3`, Workflow `Universal @`, Marquee Row 1, Skill cards |
| **Antigravity** | `#2A8C6A` / `currentColor` (orbital chevron) | Hero strip, 3D Console key `4` (`AGY`), Marquee Row 1, Skill cards, Docs |
| **GitHub** | `currentColor` (Octocat mark) | Navbar GitHub link, Marquee Row 1, Footer CTA |
| **npm Registry** | `#CB3837` (official npm red mark) | Hero brand strip, Marquee Row 1 |
| **Cloudflare Pages** | `#F38020` (official Cloudflare orange cloud) | Hero brand strip, Marquee Row 1 |

### 5.3 UI Icon System

* **Library:** `lucide-react` exclusively for UI chrome (`terminal`, `copy`, `check`, `book-open`, `arrow-left`, `arrow-right`, `file-code-2`, `sliders`, `chevron-down`, `x`, `play`, `pause`).
* **Stroke Rule:** Strictly `strokeWidth={1.5}` monochrome (`#181C20`, `#5A626A`, `#2A8C6A`, or `#FFFFFF` on dark buttons).

---

## 6. Interactive Module Specifications

### 6.1 Three.js 3D Spec Machine (`SpecMachine3D.tsx`)

* **Rendering & Resolution:** `antialias: true`, `SRGBColorSpace`, `ACESFilmicToneMapping`, `devicePixelRatio` capped at `2`, high-resolution `CanvasTexture` (`2048x1024` OLED & silkscreen deck plate, `1024x1024` keycaps) with `maxAnisotropy`, and studio 3-point lighting (hemisphere fill + directional key + rim light).
* **Geometry & Zero Overlap:** Matte studio white chassis (`5.20 x 0.56 x 3.00`) on `#F6F7F8` stage, dark ink plinth (`#181C20`), 4 clickable mechanical keycaps (`1–4`: `CLAUDE`, `CODEX`, `CURSOR`, `AGY`) in the front-left row (`X: [-2.34, +0.70]`), rotatable soft coral rotary dial (`#E86A4A`) separated by a `+0.58` deck gutter in the front-right bay (`X: [+1.28, +2.24]`), and a repluggable `TubeGeometry` patch cable switching across 3 top-right sockets (`PIPE`, `FORK`, `LOCK`).

### 6.2 Light-Mode 4-Step Animated Workflow (`WorkflowFlow.tsx`)

* **Responsive Pipeline Cards:** Horizontal 3-card flow (`md:flex-row`) with continuous animated SVG flow beam packets (`flow-beam-x`) on desktop, switching cleanly to a full-width vertical stack (`flex-col`) with downward animated connectors (`flow-beam-y`) on `< md` mobile (`375px–390px`). Zero text overflow via `min-w-0 overflow-hidden` stacked file chips.
* **Agent Switcher:** All 4 authentic agents (`Claude`, `Codex`, `Cursor`, `Antigravity`) in a `grid-cols-2 gap-2.5` mobile grid / single desktop row with authentic inline brand SVGs.

### 6.3 Guardrails, Collapsible FAQ & Human-Readable Skill Modal

* **Safety Guardrails (`BentoSection.tsx`):** Tactile iOS/Linear-style `role="switch"` toggle switches (`#2A8C6A` active / `#D1D5DB` inactive), defaulting all 3 to `ON` (`READY`, toggleable to `BLOCKED`), paired with a 4-row plain-English safety summary card and dark `#181C20` `npx @alfifauzan/specflow doctor --strict` command bar.
* **Collapsible FAQ Accordion (`FaqSection.tsx`):** Clean `#FFFFFF` accordion living exclusively on `#/` with `1px solid #E5E7EB` dividers, plain-English Q&As, and rotating `ChevronDown` indicators (`180deg`).
* **Skill Overview Modal (`SkillsGrid.tsx`):** Clicking any of the 8 core skill cards (or the built-in `change-spec` helper strip) opens a human-readable overview modal (plain-English 2–3 sentence explanation, Starts From, Creates, Key Rule, and 1-click Copy How to Run buttons) with an optional secondary `View raw SKILL.md` toggle in the modal footer (plus a flat `References` viewer tab planned for `v0.3.0` backed by `skills.json`).
