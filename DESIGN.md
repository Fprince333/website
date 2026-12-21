# Design

## World

Modern accessible synthwave. Deep twilight surfaces, lavender-tinted ink, and restrained cyan / magenta / amber accents. Atmosphere lives in a hero horizon glow, a short perspective grid, and hairline borders. Body text stays high-contrast and unglowed.

## Themes

- Default document theme is Synthwave Night (`data-theme="dark"`).
- Daylight Retro is the light counterpart (`data-theme="light"`).
- If no stored preference exists, `prefers-color-scheme` chooses the first theme.
- An inline head script applies theme, accent, and density before paint.
- Accent presets: cyan, magenta, amber. Density: comfortable, compact.

## Tokens

Semantic CSS custom properties cover surfaces, inks, borders, accents, status colors, spacing, radii, type, measure, and focus. Components consume tokens only.

Night canvas `#0b0a14`, raised `#131122`, overlay `#1b1830`, ink `#f4f0ff`.
Daylight canvas `#f3eee6`, raised `#fffaf4`, ink `#1a1430`.

## Type

Space Grotesk for interface and editorial copy. JetBrains Mono for token names, dates, and technical metadata.

## Motion

Hero grid drift runs only when `prefers-reduced-motion: no-preference`. Reduced motion disables animation and smooth scrolling.

## Accessibility

Skip link, landmarks, visible `:focus-visible` rings, WCAG AA+ contrast in both themes, keyboard tabs and dialog with Escape and focus return.
