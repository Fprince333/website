# Design

## World

Crisp, modern, accessible synthwave. Midnight-indigo dusk, a sliced coral-to-magenta sun, low-poly wireframe ridges, and a full-width perspective floor. The homepage is a full-viewport horizon stage with a bottom cockpit dock that opens Work, Ask Agent, Figma Lab, and Trench Run. Flight keeps the same indigo sky and switches to a straight targeting-computer trench. Case-study pages stay editorial type on hairline rules. Body text stays high-contrast and unglowed. Surfaces are solid hardware panels with cyan-to-magenta chamfer strokes, never a blurred haze.

## Themes

- Default document theme is Synthwave Night (`data-theme="dark"`), including when no preference is stored.
- Daylight Retro is the light counterpart (`data-theme="light"`).
- If no stored preference exists, `prefers-color-scheme` chooses the first theme.
- An inline head script applies theme, accent, and density before paint.
- Accent presets: cyan, magenta, amber. Density: comfortable, compact.

## Tokens

Semantic CSS custom properties cover surfaces, inks, borders, accents, status colors, spacing, radii, type, measure, and focus. Components consume tokens only.

Night canvas `#090616`, raised `#0d081c`, overlay `#140a29`, ink `#f7f1ff`. Horizon sky runs `#090616` to `#140a29` to `#240d40`.
Daylight canvas `#f7f4ee`, raised `#fcfaf6`, horizon blush `#f3e4ec`, ink `#1c1433`.

## Type

Space Grotesk for interface and editorial copy. JetBrains Mono for token names, dates, and technical metadata.

## Motion

Hero grid drift runs only when `prefers-reduced-motion: no-preference`. Reduced motion disables animation and smooth scrolling.

## Accessibility

Skip link, landmarks, visible `:focus-visible` rings, WCAG AA+ contrast in both themes, keyboard tabs and dialog with Escape and focus return.
