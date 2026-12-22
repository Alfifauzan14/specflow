# UI System — Anti-Slop Art Direction & Copy Filter

Apply this reference during `ui-system` authoring and UI reviews to eliminate generic AI-generated aesthetics and hollow marketing language.

---

## 1. Hard Visual Bans

| Banned Pattern | Why It Fails | Principal Replacement |
| :--- | :--- | :--- |
| **Preset purple/cyan neon glow** (`shadow-purple-500/40`, glowing orbs) | Signals generic template output and reduces text legibility. | Solid high-contrast surfaces with `1px` crisp structural hairline borders. |
| **Pill badge spam** (`rounded-full` "NEW", "BETA", "AI-POWERED" chips) | Clutters hierarchy and slows 3-second comprehension. | Crisp monospace metadata label separated by a `1px` vertical hairline divider. |
| **Eyebrow spam** (repeating uppercase taglines over every card and subsection) | Inflates vertical noise without conveying structural state. | Reserve a single quiet monospace label strictly for top-level section landmarks. |
| **Filler 3-card feature trios** (3 symmetric boxes with generic sparkles/rocket icons) | Pads empty pages instead of demonstrating how the product works. | Content-driven asymmetrical layouts, real interactive widgets, or concrete spec tables. |
| **Unrequested CSS gradients & glassmorphism blur** | Masks poor color contrast and harms mobile GPU rendering. | Intentional solid flat color tokens verified against WCAG 2.1 AA+ contrast ratios. |
| **Placeholder icons for real brands** | Breaks developer trust and visual craft. | Authentic inline SVG brand marks with exact official geometry and colors. |

---

## 2. Plain Human Copy Filter

Write like a senior engineer speaking directly to another developer. Replace vague hype with observable mechanics.

| Avoid (Hollow Buzzwords) | Prefer (Concrete Engineering Language) |
| :--- | :--- |
| "Next-gen platform that transforms your workflow" | "8-skill pipeline writing Markdown specs to `docs/specflow/`" |
| "Effortlessly orchestrate intelligent automation" | "Run `npx @alfifauzan/specflow init` to wire `/`, `$`, and `@` triggers" |
| "Enterprise-grade security out of the box" | "Denies `Read(.env)` and locks `ship-release` to manual invocation" |
| "Blazingly fast modern experience" | "Zero runtime network calls; `< 75 KB` gzipped initial bundle" |
| "Unlock your team's full potential" | "Keep Claude Code, Codex CLI, and Cursor synced to one `AGENTS.md`" |

---

## 3. Material & Light Art Direction Checklist

1. **Surface Hierarchy:** Explicitly separate Canvas (primary page backdrop), Stage (recessed interactive hardware/diagram tray), and Elevated Surface (flat cards and modals) using subtle lightness steps and `1px` borders—never heavy drop shadows.
2. **Typography Pairings:** Pair one disciplined UI sans-serif (tight display tracking `-0.025em`) with one technical monospace font for commands, file paths, stage IDs, and telemetry readouts.
3. **Tactile Press Physics:** Every button gives crisp physical feedback (`translateY(1px) scale(0.985)` on `:active`, uniform `h-10` or `h-12` height, `whitespace-nowrap`) and visible keyboard `:focus-visible` outlines.
4. **Icon Uniformity:** Standardize UI chrome on a single icon set at a consistent monochrome stroke width (`1.5px`), reserving accent hues exclusively for interactive state or semantic meaning.
