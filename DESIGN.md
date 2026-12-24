# DESIGN.md — Fable Client Landing

## 1. Visual Theme & Atmosphere
Cinematic dark landing page for the Fable Minecraft client. Full-bleed atmospheric
photography with a heavy dark scrim, centered display typography, a floating glass
"island" navigation pill at the top, and one restrained signature accent.
Mood: confident, minimal, premium — inspired by deltadlc.xyz, with Fable's own
monochrome identity and mascot.

## 2. Color Palette & Roles
| Role | Hex | Usage |
|---|---|---|
| `bg` | `#08090b` | Page background |
| `surface` | `rgba(20, 22, 26, .72)` | Island nav, glass cards, buttons |
| `surface-strong` | `rgba(28, 30, 36, .92)` | Elevated panels, modal |
| `border` | `rgba(255, 255, 255, .10)` | Hairlines |
| `border-strong` | `rgba(255, 255, 255, .18)` | Hover borders |
| `text` | `#f5f6f8` | Primary headings & body |
| `text-2` | `#a9adb6` | Secondary copy |
| `text-3` | `#6f747e` | Captions, eyebrows |
| `accent` | `#6b8afd` | Brand word "fable", primary CTA, focus ring |
| `accent-hover` | `#829cff` | Primary CTA hover |
| `scrim` | `linear-gradient(...)` | Hero readability over photography |

Monochrome base; accent appears only on the brand word, primary CTA, and tiny
status dots. Never use more than one accent hue.

## 3. Typography Rules
- Display / headings: `Inter`, system-ui fallback; weight 700–800, `letter-spacing: -.04em`, `text-wrap: balance`.
- Body: `Inter`, 15–16px, line-height 1.6, `color: var(--text-2)`.
- Eyebrows / labels: uppercase, 11px, `letter-spacing: .14em`, `color: var(--text-3)`.
- Numerals / counts: `font-variant-numeric: tabular-nums`.
- Ellipsis `…`, curly quotes `“”`, non-breaking spaces in brand names.
- Scale: h1 clamp(2.6rem, 6.2vw, 4.6rem); h2 clamp(1.8rem, 3.4vw, 2.6rem); h3 1.15rem.

## 4. Component Stylings
- **Island nav**: centered pill, `backdrop-filter: blur(18px)`, 1px hairline,
  brand mark (client cat logo) + `fable` wordmark (accent on word), links, CTA pill.
  Sticky; hover links brighten; `:focus-visible` accent ring.
- **Buttons**: pill radius 999px. Primary = accent fill, dark ink text; secondary =
  glass surface with hairline. Hover lifts via `transform: translateY(-1px)` and
  changes background/border explicitly (never `transition: all`). Disabled state reduced opacity.
- **Cards**: `surface` fill, hairline border, 18px radius, subtle icon, title, copy.
  Hover raises border contrast and `transform: translateY(-2px)`.
- **Inputs / select**: explicit `background-color` and `color` for Windows dark mode.
- **Focus**: `:focus-visible` 2px accent outline, 3px offset; never `outline: none`.

## 5. Layout Principles
- Spacing scale: 8 / 12 / 16 / 24 / 32 / 48 / 72 / 96px.
- Max content width: 1120px, centered, horizontal padding clamp(16px, 4vw, 32px).
- Hero: 100svh min-height, centered stack, full-bleed background + dark scrim.
- Sections: generous vertical rhythm (96px), eyebrows above headings, 3-column grids.
- Safe-area insets respected on the floating island (`env(safe-area-inset-*)`).

## 6. Depth & Elevation
- Layers: photography (0) → scrim (1) → content (2) → island nav (50).
- Shadows: `0 24px 60px -30px rgba(0,0,0,.8)` on island & cards; no neon glows.
- `color-scheme: dark` on `<html>`; `<meta name="theme-color" content="#08090b">`.

## 7. Do's and Don'ts
- Do: semantic HTML, `aria-label` on icon buttons, `alt` on meaningful images,
  explicit `width`/`height` on `<img>`, `loading="lazy"` below fold,
  `fetchpriority="high"` on hero, `prefers-reduced-motion` support,
  `transform`/`opacity` only animations, `:focus-visible` rings, `touch-action: manipulation`.
- Don't: `transition: all`, `outline: none` without replacement, inline `onClick`
  navigation, `<div>` click handlers, images without dimensions, `user-scalable=no`,
  animated GIFs, `...` instead of `…`, hardcoded date/number formats.
- Keep accent single-hue and sparse; do not rainbow the UI.

## 8. Responsive Behavior
- Breakpoints: 960px (3→2 col), 640px (single column, compact island: mark + CTA + menu toggle).
- Touch targets ≥ 44px. Mobile nav collapses into a disclosure button with keyboard support.
- `overflow-x: hidden` on body; `overscroll-behavior: contain` on mobile menu.

## 9. Agent Prompt Guide
Build a dark cinematic landing for Fable Minecraft client: floating glass island nav
with the client's cat logo + accented `fable` wordmark, full-bleed dark alley hero
with centered "Знай больше. Побеждай с fable." headline and two pill CTAs, then
features, products, 3-step launch, gallery, and footer. Accent `#6b8afd`, monochrome
base, Inter type, strict Web Interface Guidelines compliance.
