# Dashboard framework (themeable)

Extends the 8-bit design from `wavison/dashboard-designs` into six switchable themes.
Self-contained and offline: no CDNs, no build step, works from `file://`.

Open `index.html`, or deep-link: `index.html?theme=fallout&state=stale`.
Themes: `8bit`, `90s`, `cyberpunk`, `fallout`, `win95`, `winxp`. The choice is remembered in localStorage.

## Files
| File | Role |
|---|---|
| `themes.css` | One block of design tokens per theme, plus a small "chrome" section (bevels, title bars, corner brackets, scanlines). Token reference is at the top. |
| `dashboard.css` | Layout only. Reads tokens, never hard-codes a colour or font. |
| `dashboard.js` | Theme switcher, demo data, per-theme hero art, tiles, chart. The chart reads `--grid`, `--plot-bg`, `--accent`, `--line`, `--glow` from the active theme. |
| `index.html` | Masthead, hero, channel tiles, history chart, footer. Panels carry a `.titlebar` that only shows in the Windows themes. |
| `fonts/` | Press Start 2P (SIL OFL) for the 8-bit theme. Other themes use system fonts. |

## Using it in another project
1. Copy `themes.css` + `dashboard.css` and keep the class names (`.panel`, `.channel`, `.titlebar`, `.hero-body`, ...).
2. Replace the demo data in `dashboard.js` (`sensors`, `sampleReadings`) with your feed.
3. Delete themes you don't need: remove their block in `themes.css`, their entry in `THEMES`, and their `art*` function.

## Adding a theme
1. Copy a block in `themes.css`, rename `data-theme="..."`, set every token listed at the top.
2. Add `{ id, label }` to `THEMES` in `dashboard.js`.
3. Add an `artXxx(box, disc, ctx)` painter (176 x 68 canvas) and register it in `paintHero`.

## Design rules carried over from the original
- Every status colour has a text label; stale values keep their timestamp.
- Unavailable feed shows dashes, never fabricated zeros.
- Gaps in the log break the chart trace.
- Tile meters use the full raw range; the chart labels its own scale.
