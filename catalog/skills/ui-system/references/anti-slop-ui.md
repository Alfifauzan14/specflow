# UI System — Anti-Slop Art Direction & Copy Filter

Apply this stack-agnostic reference during `ui-system` authoring and UI reviews to eliminate generic AI-generated aesthetics and hollow marketing language.

---

## 1. Hard Visual Bans

| Banned Pattern | Why It Fails | Principal Replacement |
| :--- | :--- | :--- |
| **Preset purple/cyan neon glow** (`shadow-purple-500/40`, glowing orbs) | Signals generic template output and reduces text legibility. | Solid high-contrast surfaces with `1px` crisp structural hairline borders. |
| **Pill badge spam** (`rounded-full` "NEW", "BETA", "AI-POWERED" chips) | Clutters hierarchy and slows 3-second comprehension. | Crisp monospace metadata label separated by a `1px` vertical hairline divider. |
| **Eyebrow spam** (repeating uppercase taglines over every card and subsection) | Inflates vertical noise without conveying structural state. | Reserve a single quiet label strictly for top-level section landmarks when needed. |
| **Filler 3-card feature trios** (3 symmetric boxes with generic sparkles/rocket icons) | Pads empty pages instead of demonstrating how the product works. | Content-driven asymmetrical layouts, real interactive widgets, or concrete data tables. |
| **Unrequested CSS gradients & glassmorphism blur** | Masks poor color contrast and harms mobile GPU rendering. | Intentional solid flat color tokens verified against WCAG 2.1 AA+ contrast ratios. |
| **Placeholder icons for real brands** | Breaks user trust and visual craft. | Authentic inline SVG brand marks with exact official geometry and colors. |

---

## 2. Plain Human Copy Filter

Write like a senior engineer or domain operator speaking directly to the user. Replace vague hype with observable product behavior.

| Avoid (Hollow Buzzwords) | Prefer (Concrete Product Language) |
| :--- | :--- |
| "Next-gen platform that transforms your workflow" | "Process counter sales, split payments, and print 80mm receipts offline" |
| "Effortlessly orchestrate intelligent automation" | "Export daily reconciled invoices to CSV in one click" |
| "Enterprise-grade security out of the box" | "Role-scoped access with audit logs on every price and refund edit" |
| "Blazingly fast modern experience" | "Sub-100ms barcode lookup with local cache fallback when Wi-Fi drops" |
| "Unlock your team's full potential" | "Sync inventory counts across 4 store registers in real time" |

---

## 3. Material & Light Art Direction Checklist

1. **Surface Hierarchy:** Explicitly separate Canvas (primary page backdrop), Recessed Stage (interactive workspace, chart tray, or code panel), and Elevated Surface (flat cards and modals) using subtle lightness steps and `1px` borders—never heavy drop shadows.
2. **Typography Pairings:** Pair one disciplined UI sans-serif (tight display tracking `-0.025em`) with one monospace font for numeric figures, prices, SKUs, commands, and status readouts (`tabular-nums` for aligned tables).
3. **Tactile Press Physics:** Every button gives crisp physical feedback (`translateY(1px) scale(0.985)` on `:active`, uniform button heights `>= 44px` on touch targets, `whitespace-nowrap`) and visible keyboard `:focus-visible` outlines.
4. **Icon Uniformity:** Standardize UI chrome on a single icon set at a consistent monochrome stroke width (`1.5px`), reserving accent hues exclusively for interactive state or semantic meaning.
