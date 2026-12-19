# Zinc brand guidelines

This is the source of truth for Zinc's name, identity, in-app branding and bundled color schemes. It is written for implementation: wherever a value matters, the exact value is given. How Zinc's words are written lives in the two writing guides in `writing/`.

## 1. The idea

A terminal is a grid of cells, and everything it shows comes from deciding, cell by cell, what is lit. Zinc's identity takes that literally. **Lit cells on a dark phosphor screen** is the whole visual language: the mark is built from whole cells, the app icon is a little dot-matrix screen, and in-app accents behave like lit pixels.

The name ties in quietly. Copper-doped zinc sulfide is the classic phosphor, and it glows green. The icon tells the "screen" story visually, so the name doesn't have to explain it.

## 2. Name

- **Zinc**, capitalized, in prose. The wordmark is always lowercase: `zinc`.
- App executable: `Zinc.exe`. CLI: **`zn`**. Zn is zinc's chemical symbol, so the command echoes the same story as the name and the icon. (Windows can't give one GUI executable a console, so the two are separate binaries, the same split as VS Code's `Code.exe` and `code`.)
- Website: **zincterminal.dev**. The domain needs "terminal" to be findable; the product name doesn't.
- Never "Zinc Terminal" as the product name. Where context is needed, use the descriptor: "Zinc, a precise, native terminal for Windows."
- Ghostty lineage line (About page, README): *"Zinc: what makes ghosts glow in the dark."* This is a story nod to libghostty, never a visual one.

## 3. Positioning

**Descriptor:** A precise, native terminal for Windows. Use it wherever someone may not know what Zinc is yet; the tagline never stands alone.

**One line:** Zinc is a precise, native terminal for Windows, organized around how you work and built on libghostty.

**Tagline:** *Every cell, exactly right.*

Claims come in a fixed order. Lead with the first; never lead with the last two.

1. **Workflow: the headline.** Workspaces that reopen where you left them, automatic shell integration and the attention system. "A terminal that knows what your commands are doing." On the website, this section's heading is *Every project in its place*.
2. **Precise in how you tune it.** Hundreds of settings, each explained in plain words, applied the moment you change it, and one click from undo. Lead with the clarity; the depth is the supporting fact.
3. **Native Windows polish: the proof of care.** WinUI 3, Mica, tray, global hotkey, per-DPI icons, automatic shell discovery.
4. **Rendering: proof, credited.** Built on libghostty, with Ghostty's rasterizer for box drawing and Powerline shapes, and Zinc's own Windows renderer, ligatures that keep the grid, and font fallback. Always present it alongside the libghostty credit, never as Zinc's invention.
5. **Speed: a given, not a headline.** No "fastest" or comparative speed claims until benchmarks are published.
6. **Customization depth: show it, don't claim it.** Power users who tune ("rice") their setups respond to seeing them, so use screenshots of tuned Zinc windows and a theme gallery, not the word "flexible". Avoid counting settings against other terminals: it's a moving target, and it frames Zinc against them rather than on its own terms.

The tagline stays *Every cell, exactly right.* It reads as a promise of care, not a rendering claim, so it works above a page that leads with workflow.

**Audience:** developers on Windows who live in the terminal and move between PowerShell, WSL, Git Bash and SSH; people who've used Ghostty, kitty or WezTerm elsewhere; people who notice when a prompt segment doesn't join.

## 4. Voice

Zinc is a serious tool built by someone who enjoys working on it. Both should come through.

In the app, Zinc is calm and precise. It gets out of your way, but notices things for you. When a command fails, tell people which workspace and tab to check.

There's more room for the person behind Zinc in the README and release notes. Explain why you gave each pane its own tabs. Thank the people who tested a preview. When the first stable release ships, it's fine to be excited about it.

The homepage gives people a reason to try Zinc. Show them what changes when they switch tabs in one pane and what stays visible in the other. Let them decide whether that would make their day easier.

For examples and wording conventions, follow [the writing guide](writing/writing.md) for the website, README, docs, and releases, and [the interface guide](writing/ux-writing.md) for the app and mockups. Edit both guides in Zinc's repository. The website sync copies them here.

**Ghostty lineage**
- Say: "built on libghostty", "uses Ghostty's terminal engine", "the same core that powers Ghostty". Credit it in the About page, README and docs.
- Never say "Ghostty for Windows", "a Ghostty port", or anything implying an official Ghostty project.
- Never borrow Ghostty's visuals: no ghosts, its icon style or its colors.
- In the interface, don't compare Zinc to other terminals at all (see [the interface guide](writing/ux-writing.md)).

## 5. The mark: Quadrant

Two square blocks that share exactly one corner point, like the ▚ "legacy computing" glyph, which is one of the very shapes Zinc's rasterizer draws pixel-perfect.

- **Top-left block: dim (50%).** Context, what came before.
- **Bottom-right block: bright (100%).** The focal point, the cursor.
- The blocks touch at **one corner point only**: never overlapping, never separated.
- At 64 px and up, each block is a **6 × 6 grid of lit cells**. At smaller sizes it simplifies; see §7.

**Lit cell (pixel) geometry**
- A rounded square **86% of the grid pitch** (so the gap is 14%), with corner radius **12% of the pitch**.
- Rich treatment: vertical gradient `#C6FFD0` (top) to `#2FE07A` (bottom), spanning the whole mark's height.
- Flat treatment: solid `#3DF2A0` on dark; `#0B7A4B` on light. Ink `#0F1311` is for one-color reproduction only.
- Optional glow, on lit cells on dark grounds only: a rounded square 1.5× the pitch, radius 50% of the pitch, `#3DF2A0` at ~6% opacity.

**Unlit dot (screen texture):** a circle with radius **20% of the pitch**, `#3DF2A0` at **10%**, in every grid cell not occupied by a lit cell. On light grounds the dot is `#0B7A4B` at 10%. The grid must align with the mark.

**Treatments** (in `mark/`)
- **Rich** for lockups.
- **Glow** for large brand moments on Screen, in the dark theme only.
- **Flat** for everything else, in `#3DF2A0` on dark and `#0B7A4B` on light.
- **Ink** for one-color reproduction only.

## 6. App icon: the screen tile

The tile *is* the phosphor screen. There is no bezel. Master geometry in a 240 × 240 viewBox:

| Layer | Spec |
|---|---|
| Tile | Rounded rect, full size, `rx = 52`; clips everything inside |
| Screen | Radial gradient at `cx 0.35, cy 0.28, r 0.95`: `#113623` (0) → `#07180F` (0.55) → `#020805` (1) |
| Dot grid | Edge to edge, pitch 10, aligned to the mark |
| Mark | Centered, about 50% of the tile, 6 × 6 cells per block at pitch 10 |
| Top sheen | Vertical: white 16% (top) → 2% (40%) → 0% (bottom) |
| Edge | 3 px stroke inset 1.5 px, `rx 50.5`; vertical gradient `#BDF5D3` 35% → 6% |

One icon works on both light and dark taskbars. The dark tile carries its own background and keeps the green.

## 7. Icon sizes (`.ico` and PNG)

Every frame from 16 to 64 px is a **hand-placed, whole-pixel master**, not a downscale. The mark stays at **about 50% of the tile** at every size, matching the large icon.

| Size | Treatment | Mark |
|---|---|---|
| 16 | Solid 4 px blocks, no grid | 50% |
| 20 | Solid 5 px blocks + dot grid | 50% |
| 24 | Solid 6 px blocks + dot grid | 50% |
| 32 | 3 × 3 lit cells (2 px, pitch 3) + dot grid | ~53% |
| 40 | 3 × 3 lit cells + dot grid | ~43% |
| 48 | 4 × 4 lit cells + dot grid | ~48% |
| 64 | 6 × 6 lit cells (2 px, pitch 3) + dot grid | ~55% |
| 96, 128, 256 | Vector tile master | 50% |

- All small frames carry the tile's top sheen and a 1 px edge (brighter at the top).
- The `.ico` must embed the exact masters. Verify the frames aren't resampled.
- The Windows 11 taskbar uses the **32 px** frame at 100% scaling, so treat 32 as the most important size.
- For MSIX packaging, the same masters feed the scale-specific PNG assets.

## 8. Color

### Brand palette
| Name | Hex | Role |
|---|---|---|
| Phosphor green | `#3DF2A0` | Signature color; the mark and accents on dark |
| Lit gradient | `#C6FFD0` → `#2FE07A` | Rich lit cells only |
| Screen | `#0F1311` | Dark ground; ink for the mark on light |
| Paper | `#EDEFEA` | Light ground; wordmark on dark |
| Amber | `#FFB000` | Caution only. Never in the mark |

### UI tokens (app chrome)
Brand colors apply to the **app chrome only**. They never touch terminal content: the user's color scheme always wins. Contrast ratios are measured against Mica (≈ `#202020` dark, ≈ `#F3F3F3` light).

| Token | Dark | Light | Use |
|---|---|---|---|
| `accent` | `#3DF2A0` (11.2:1) | `#0B7A4B` (4.9:1) | Fills: focus, selected tab, active workspace, primary buttons, switches |
| `accent-text` | `#86FFC6` (15.0:1) | `#09663F` (6.9:1) | Accent text and links (WinUI's `AccentTextFillColorPrimary`) |
| `accent-subtle` | accent @16% | accent @12% | Hover and selected backgrounds |
| `attention` | `#3DF2A0` | `#0B7A4B` | Attention dot, workspace counts |
| `caution` | `#FFB000` (8.9:1) | `#9A5B00` (4.9:1) | Needs-you states: close-while-running, awaiting input, bell |
| `error` | `#FF6B6B` (5.9:1) | `#B42A28` (5.7:1) | Failed-command marks, errors (red, never amber) |
| `on-accent` | `#0F1311` | `#FFFFFF` | Text and icons on filled accent |

- Offer a setting to follow the Windows accent color; the brand green is the default (`[window] accent`). The app replaces Windows' accent ramp (`SystemAccentColor`) with this one, so WinUI's own controls come out green.
- The light theme keeps the green. `accent` becomes `#0B7A4B`, never gray.
- `accent-text` is Lit Cell's bright green on dark and Lit Cell Light's green on light, so accent text matches terminal output.
- The website's tokens are in `src/styles/tokens.css`. They carry the full set, including WinUI's own surface and text colors for app mock-ups. When they disagree with this table, this table wins and the tokens get fixed.
- Chrome is nearly colorless unless something is focused, selected or asking for attention.
- Everything text-bearing meets WCAG AA (4.5:1). Recheck any new surface. In the light theme, `accent`, `caution` and the website's `ink-muted` sit just above 4.5:1 as text on Paper, so keep them off tints.
- WinUI's `text-tertiary` is only 3.3:1 on light Mica. Use it only where it repeats something said elsewhere (the config key under a setting), never as the only label.
- The focus ring is `accent`, 2 px solid with a 2 px offset.

## 9. Typography

- **Segoe UI Variable** for all interface text, in WinUI's type ramp. The app uses the theme's text styles, not hand-set sizes, so it follows Windows: `caption` 12/16, `body` 14/20, `body-strong` 14/20 semibold, `body-large` 18/24, `subtitle` 20/28, `title` 28/36, `title-large` 40/52, `display` 68/92. Settings pages put titles at `title`, group titles at `body-strong`, setting names at `body`, and descriptions at `caption` in `text-secondary`. Off Windows it falls back to the platform's system UI face.
- **No Geist Mono in the app's interface.** Window titles say "Zinc" in Segoe UI, and counts and the command center use the system font. Geist Mono appears in the app only as outlined artwork, in the About lockup's wordmark.
- **Geist Mono** is for the website, README and docs: the wordmark (outlined lockups only, never live text), code, and terminal mock-ups (14/18 px, where the line height is the cell height).
- **Cascadia Mono** sets the config key under each setting (11 px, `text-tertiary`).
- The terminal itself uses the user's font. The bundled default is Cascadia Mono NF.

## 10. Spacing, radius, and elevation

Restrained and precise.

- **Spacing**, as the app uses it: 2, 4, 6, 8, 12, 16, 24, 40, 48 and 64 px. Settings cards sit 4 apart with 16 and 12 padding, 24 separates a card's text from its control, and page margins are 40.
- **Radius:**
  - none for anything on the cell grid;
  - 2 for scheme chips;
  - 3 for count pills;
  - 4 for controls, sidebar items and scheme tiles;
  - 6 for settings cards and the command center;
  - 8 for overlays (palette, undo bar, flyouts), website cards, code blocks and windows;
  - 12% of the size for lit cells and attention dots.
- **Elevation:** flat on a hairline for cards and code blocks, one step up for menus and tooltips, and two for windows and screenshot frames. Shadows are neutral. Nothing glows except lit cells.

## 11. Motion

The attention dot's pulse is the brand's motion: opacity 100% → 35% → 100% over 1.6 s, ease-in-out, until the item is viewed. It starts again when one more tab wants you. Hold steady when Windows "Show animations" is off (`prefers-reduced-motion` on the web). Never scale, bounce or flash. The command center's lit cell is static, because the pulse is reserved for things that need you.

The rest is WinUI's own motion, kept short. The sidebar's selection pill slides between items, the undo bar fades and rises over 160 ms, and the welcome page's dots widen into a pill over 200 ms. All of it jumps when animations are off.

## 12. Iconography

Zinc's own imagery is the mark, the lit cell and the dot grid. Interface icons are **Segoe Fluent Icons** glyphs (workspace icons, the new-tab menu, navigation), sized 10 to 15 px, and profiles show their shell's icon.

- One icon is drawn: the reset arrow, a left U-turn (Heroicons' arrow-uturn-left, MIT) with a 1.5 stroke in a 14 px box, in `text-secondary`.
- Segoe Fluent Icons can't be redistributed, so mock-ups outside Windows use plain 1 to 1.2 px line SVGs in their place.
- No emoji.
- Show, don't describe: a cursor shape with its glyph ("Bar ( ┃ )"), a color scheme as a tile in its own colors.

## 13. Brand inside the app

Zinc is a WinUI 3 app on Mica. It uses WinUI's controls and theme resources with Zinc's accent swapped in, and adds a few marks of its own.

**The attention dot is a lit cell.**
- Shape: rounded square, corner radius 12% of its size. Never a circle.
- Size: **8 epx** in a tab's close-button slot or after a title. On an icon's corner (the sidebar rail) it's **9 epx with a 1.5 px ring** in the background color.
- The dot covers the close button, and hovering swaps them, so nothing moves. While a program reports progress and there's no dot, a progress ring takes the slot.
- Color: `attention` when work finished out of view or a program sends a notification; `caution` when a program is waiting on the user; `error` when the command that finished out of view failed. All three are settings (`[notify] finished-color`, `bell-color`, `failed-color`), and the tokens in §8 are their defaults.
- Pulse: see §11.

**Count pill.** When two or more tabs in a workspace want you, a pill replaces the dot. It's 14 px tall with a 3 px radius, in Segoe UI 10 semibold with `on-accent` text, and capped at `9+`. It takes the most urgent tab's color (red beats amber beats green). The rail has no pill.

**Other touches**
- **Command center** (title row, sidebar mode): 24 px tall, 280 to 520 px wide, 6 px radius, `control-fill`. Idle, it shows a search glyph, then the tab's title and folder ("pwsh  ·  ~\src\zinc"). Running, it shows a still 7 px lit cell and the command with its elapsed time ("cargo build  ·  0:38"). The palette shortcut sits at the right at 50% opacity, and clicking opens the command palette.
- **Title row:** the 16 px app icon and "Zinc" at `caption` size over the sidebar.
- **Workspaces:** along the top in a TabView, or in a sidebar (220 px full, 52 px rail). Sidebar items are 36 px tall, 2 px apart, with a 4 px radius. The selected one gets `subtle-selected` and a 3 × 16 px accent pill at its left that slides between items.
- **Settings:** a Mica window titled "Zinc Settings", with search in a 48 px title bar ("Find a setting"), a 250 px navigation pane, and cards up to 1000 px wide. Each card has the name and reset arrow, description, config key and any error, with the control at the right, 280 px wide (under the text below 440 px). Changes apply at once, and the undo bar says "Saved to config.toml and applied" with "Undo N changes".
- **Notices:** WinUI InfoBars, stacked at the window's bottom right (at most 520 px wide, 8 apart).
- **Destructive actions:** a standard button ("Delete profile"), then a confirmation that states the consequence ("Removes its section from config.toml.") with the action repeated on the accent button.
- **Welcome page:** the 48 px app tile before "Welcome to Zinc", because it's the icon people just clicked. The large mark doesn't appear in the app.
- **About:** the lockup is the heading, centered, with no tagline under it.
- **Taskbar progress:** use the system states (normal, paused, error) as they are.
- **Title bar:** the app icon from the per-DPI set.

## 14. Wordmark and lockup

- **Geist Mono Regular, lowercase**, outlined in exported assets.
- Order: **wordmark, then mark**, like a cursor at the end of a typed line. The mark never comes first.
- **Scope:** this applies to brand lockups (the Geist Mono wordmark with the Quadrant mark, as on the site, README and About page). OS-native pairings of the app icon and the name in the system font (title bar, taskbar, Start, installer, Settings > Apps) follow Windows' own icon-then-name layout. That's correct, not a violation.
- The mark's height equals the ascender height (baseline to the top of the `h`), and it sits on the baseline.
- The gap is half a monospace character's advance, measured from the end of the text.
- Clear space is 25% of the ascender height on every side, measured from visible ink. The lockup files' artboards already include it, so never crop them.
- **Dark lockup:** Paper wordmark, rich mark.
- **Light lockup:** Screen-ink wordmark, mark in the light-theme accent `#0B7A4B` (bright block 100%, dim block 50%). The mark stays green on light grounds.
- **Mono lockup** (`quadrant-zinc-mono.svg`): everything in ink, for one-color print, embossing or stamps only. It reads as grayscale, so never use it as the everyday light version.

## 15. Bundled color schemes: Lit Cell

Zinc ships two original schemes built from the identity. **Lit Cell is the default dark scheme and Lit Cell Light the default light scheme.** Users can switch to any other scheme, which is consistent with §8: these are content schemes users choose, not brand colors forced onto content.

Lit Cell has its own repository, **[zerebos/lit-cell](https://github.com/zerebos/lit-cell)** (MIT), and that is the source of truth for every value: design tokens in `tokens/`, a spec of what each color is for (`SPEC.md`), and ports for other terminals. It is also in iTerm2-Color-Schemes. Don't copy scheme values into other documents; link to the repository, or generate from its tokens.

The anchors, for reference:

| | Lit Cell | Lit Cell Light |
|---|---|---|
| Background | `#0C110E` | `#F1F4EF` |
| Foreground | `#CFDDD3` | `#1B2620` |
| Cursor | `#3DF2A0` | `#0B7A4B` |

**Scheme design notes**
- Neutrals carry a slight green cast; that is what makes these schemes distinctive.
- Every text color meets WCAG AA (4.5:1) against its background, and the Lit Cell build checks it. In Light, white and bright white are fills only.
- Red, green and yellow line up with the UI's `error`, `accent` and `caution` tokens, so a failure looks the same in the terminal and in the chrome.
- Both were checked against every scheme in iTerm2-Color-Schemes (CIEDE2000). Neither is a copy or near-copy; the closest are After Hours (6.1) for dark and Warm Burnout Light (6.8) for light.

## 16. Assets

The exports live in this folder, `brand/` in the website's repository, laid out as below. Committed images carry no C2PA provenance block, so strip new exports before committing them. A test fails if one is left.

| File | Use |
|---|---|
| `icon/quadrant.ico` | Final app icon, 16–256 px, hand-placed small frames |
| `icon/quadrant-{16..256}.png` | Per-size masters (MSIX assets, title bar, tray) |
| `mark/quadrant-app-tile.svg` | Vector tile master (96 px and up) |
| `mark/quadrant-flat.svg`, `-glow.svg`, `-ink.svg`, `-rich.svg` | Mark treatments |
| `mark/quadrant-construction.png` | Construction sheet |
| `lockups/quadrant-zinc-dark.svg` | Dark lockup: Paper wordmark, rich mark (outlined) |
| `lockups/quadrant-zinc-light.svg` | Light lockup: ink wordmark, green mark (outlined) |
| `lockups/quadrant-zinc-mono.svg` | One-color lockup, for print only |
| `lockups/*@4x.png` | Raster copies of the lockups |
| `web/favicon.ico` | Browser favicon: the exact 16, 32 and 48 px masters |
| `web/favicon.svg` | Scalable favicon in the 16 px treatment (solid blocks, no grid), so it stays crisp at tab sizes |
| `web/apple-touch-icon.png` | 180 px, full-bleed square; iOS rounds the corners itself |
| `web/icon-192.png`, `web/icon-512.png` | Web app manifest icons (the rounded tile) |
| `social/zinc-og.png` | Share image for zincterminal.dev, 1200 × 630 (`@2x` is 2400 × 1260) |
| `social/lit-cell-og.png` | Share image for zincterminal.dev/lit-cell, same sizes |
| `writing/ux-writing.md` | How Zinc's interface is written |
| `writing/writing.md` | How the README, docs, changelog, website, comments and commits are written |

**On the website:** `public/brand/` ships copies of the files the site uses, and a test keeps each one byte-identical to its source here.

**In the app:** `src/Zinc/Assets/Brand/` holds the app tile and the dark and light lockups, and `src/Zinc/Assets/Zinc.ico` is a copy of `quadrant.ico`. The schemes are bundled from `assets/zinc-themes/`, copied from the Lit Cell repository. The writing guides are edited there, in `docs/`.

**Share images:** use the 1200 × 630 file for `og:image`, with `twitter:card` set to `summary_large_image`. Their text is set in Selawik, Microsoft's open-source stand-in for Segoe UI, because they're rendered outside Windows.

## 17. Don't

- Don't add a `>_` prompt, chevrons, ghosts or gears to the mark.
- Don't use ghosts anywhere, including illustrations. The lineage is told in words only.
- Don't separate or overlap the Quadrant blocks, or swap which one is bright.
- Don't put anything but lit cells in the mark: no smooth shapes, letterforms or diagonals.
- Don't add glow to anything but lit cells on dark grounds, and use no bloom, blur, scanlines or CRT curvature.
- Don't let brand colors touch terminal content (bundled schemes are fine; they're user-selectable).
- Don't use amber in the mark or for failures.
- Don't turn the light theme gray. It keeps the green.
- Don't downscale the vector tile for 64 px and below; use the masters.
- Don't set the wordmark in capitals or another typeface, or put the mark in front of it (OS-native icon-and-title layouts excepted; see §14).
- Don't call Zinc "Ghostty for Windows", or lead with speed claims.
