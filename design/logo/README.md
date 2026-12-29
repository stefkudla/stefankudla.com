# Stefan Kudla logo

The full name wherever it fits, the sk mark where it doesn't.

| Use | File |
|---|---|
| Dark background | `name-on-dark.svg`, `mark-on-dark.svg` |
| Light background | `name-on-light.svg`, `mark-on-light.svg` |
| One color | `name-black.svg`, `name-white.svg`, `mark-black.svg`, `mark-white.svg` |
| Browser tab | `favicon.svg`, `favicon.ico`, `favicon-16.png` to `favicon-96.png` |
| Phone home screen | `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` |
| In code | `src/lib/logo.ts` |

- Colors: blue `#1a66ff`, white `#eef2fa`, ink `#05070f`. The icons use a lighter blue, `#3d7dff`, so the k stays clear at 16 px.
- Blue is always the surname, or the k. In one color, the whole logo is that color.
- Use the mark, not the name, below about 100 px wide.
- Keep the height of the s clear on every side.
- The letters started as Outfit SemiBold (SIL Open Font License), respaced and redrawn as outlines. No font is needed to show them.
- 3D: the scene draws its own straight-cut s (`CUT_S` in `src/scene/stage.ts`) in pale flat color and lights the k. `LOGO_K_PIECES` splits off its stem as a plain bar.
