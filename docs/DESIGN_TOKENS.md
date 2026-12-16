# Accessphere design tokens

Warm ivory field, deep forest green, charcoal text, muted sage, and clay accent. Components must use Tailwind semantic classes mapped in `apps/web/src/index.css` (`@theme`), not one-off hex values.

Headings use Fraunces (`font-display`). Body text uses Atkinson Hyperlegible.

## Surfaces

| Token | Role |
|-------|------|
| `bg` | Warm ivory page field (`#f3eee4`) |
| `bg-subtle` | Section tint |
| `surface` | Cards and panels (`#fbf7f0`) |
| `surface-inset` | Nested wells, camera chrome |
| `border` | Default dividers |

## Text

| Token | Role |
|-------|------|
| `fg` | Charcoal body text (`#24211c`) |
| `fg-muted` | Secondary copy |
| `fg-subtle` | Hints, metadata |

## Semantic actions

| Token | Use |
|-------|-----|
| `primary` / `primary-fg` / `primary-hover` | Main calls to action |
| `accent` / `accent-muted` | Links, focus ring, secondary emphasis |
| `success` / `success-bg` | Ready, live, OK |
| `warning` / `warning-bg` | Paused, experimental, checking |
| `danger` / `danger-fg` | Stop, errors |
| `active` / `active-bg` | Current mode highlight |

## Accessibility

- Body text on `surface`: charcoal `#24211c` on ivory `#fbf7f0`.
- Primary button: ivory on forest `#1b3328`.
- Focus: 3px clay `#8f4e32` outline (`focus-visible`).
- Minimum interactive target: 48px (`min-h-12` on controls).
- Typeface: Atkinson Hyperlegible for text, Fraunces for headings.

## Motion

Respect `prefers-reduced-motion` (global CSS in `index.css`).

## Icons

Lucide React, 24px default, `strokeWidth={1.75}` for mode cards; decorative icons marked `aria-hidden`.
