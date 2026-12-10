# Dark-Canvas Surfaces

Invert the Scandinavian system onto a near-black canvas such as `#0A0A0A` with white primary ink (`#FFFFFF`), applying the same discipline as light mode while accounting for asymmetric perceptual contrast.

## Asymmetric Ink & Border Ladder

The light-mode alpha values do not carry across unchanged. The same alpha buys more contrast on a dark canvas than on a light one — 64% white on `#0A0A0A` reaches 8.2:1 where 64% black on white reaches 6.7:1 — so reusing the light percentages makes supporting text and chrome louder rather than quieter, which is the opposite of the intent.

- **Canvas**: `#0A0A0A` (or equivalent neutral near-black)
- **Primary ink**: `#FFFFFF`
- **Secondary ink**: `rgb(255 255 255 / 56%)` — matches the visual weight of 64% black on white.
- **Tertiary ink**: `rgb(255 255 255 / 36%)` — faithful translation of the non-accessible light tertiary rung; reserve for glyphs, dividers, and genuinely optional text.
- **Readable metadata / elevated tertiary**: the moment real content sits on the tertiary rung — a date, a struck-through price, a caption — lift it:
  - On a true near-black canvas around `#0A0A0A`, `46%` reaches `4.66:1` and is enough.
  - That figure is sensitive to how dark the canvas actually is: at `#1F1F1F` it falls to `4.53:1` with no margin, and by `#262626` it fails.
  - Because dark products routinely ship surfaces in that range, above roughly `#1A1A1A` use `50%` instead.
- **Borders**: the exception that inverts almost exactly — `rgb(255 255 255 / 10–12%)` holds.

## Interaction Fills, Washes, and Recessed Wells

- **Hover and pressed fills** do not invert one-for-one, because a light wash on a dark surround is a smaller perceptual step than a dark wash on a light one. Expect roughly 1.5× the light values: `rgb(255 255 255 / 9%)` for hover and `rgb(255 255 255 / 14%)` for pressed.
- **Resting wash vs. resting fill**: about `5%` white is right for a subtle row or surface tint, but a button that must read as a control at rest needs roughly `9%`, since `5%` white on near-black moves the surface only ~12 values out of 255 and does not read as filled at all.
- **Recessed wells**: alpha-black fills stop being available. A recessed well built from `rgb(0 0 0 / 25%)` is invisible on a near-black canvas, so a surface that needs to sit *below* the page has to go lighter than it — the opposite of the light-mode instinct.
- **Elevation**: on a near-black canvas a drop shadow does nothing at all, so the equivalent tool is a barely visible white radial glow, permitted under the exact same elevation test (communication of behavior, never decoration).
- **Chapter alternation**: a dark canvas has no "very light neutral fill" equivalent for alternating chapters; use one genuinely light band as a deliberate interruption, or leave chapters on the same canvas separated by whitespace.

## Focus Rings and Mixed Surfaces

- Give the focus ring at least `2px` on a dark canvas, and never fewer than it already had. A hairline ring has no surrounding light field to register against, and the state color must stay whatever it was.
- Never mix alpha-black and alpha-white neutrals within a single surface. A deliberately inverted surface — a light card on a dark page — is permitted and often useful, provided it carries its own consistent ladder throughout.

## Order of Operations & Dark Tint Audits

- **Correct ink before surfaces.** Neutralizing the canvas first makes every remaining cast in the ink more obvious, not less, and the page looks worse in the middle of the job.
- **Judge casts by channel spread (`max(r,g,b) - min(r,g,b)`), not by eye:**
  - Correct a cast at roughly `8` points of spread or more.
  - Leave it below `5`.
  - Treat `5–8` as a judgment call — correct it where doing so costs nothing.
  - Spread is far more visible in light ink than in a dark surface, so the same absolute cast matters at the top of the ladder and not at the bottom: a canvas two or three points off neutral is invisible, while ink whose channels sit ten or more points apart reads distinctly cool next to white.
- **Audit painted (composited) color, not declared color.** On a dark canvas, tinted surfaces are often built from a saturated color at low alpha rather than low-alpha black — e.g. `rgba(179, 218, 255, 0.08)` declares a spread of 76 (which looks like a real color in CSS) but composites over `#0A0A0A` to a spread of ~7, painting a faint blue wash. Run `node scripts/tints.js <url>` to audit composited chrome colors.
