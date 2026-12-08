# zincterminal.dev

The website for [Zinc](https://zincterminal.dev), a native Windows terminal built on libghostty.

It has seven pages:

- `/` is the Zinc landing page.
- `/lit-cell` is the page for Lit Cell, Zinc's default color scheme (dark and light).
- `/docs` is the guide to using Zinc, from installing to the `zn` command line.
- `/docs/config` lists every setting in `config.toml`, generated from Zinc's settings catalog.
- `/docs/keys` lists every action a key can run, with its default keys, generated from Zinc's action list.
- `/changelog` says what changed in each build, generated from Zinc's changelog.
- `/notices` has the third-party notices for Zinc and for this site.

Any other address gets the 404 page, `src/pages/404.astro`.

## Working on it

The site is static Astro with a few Svelte islands, built with Bun.

| Command | What it does |
|---|---|
| `bun install` | Installs the dependencies |
| `bun run dev` | Starts the dev server |
| `bun run build` | Builds the site into `dist/` |
| `bun run preview` | Serves the built site |
| `bun run typecheck` | Checks types with `astro check` |
| `bun check` | Checks types with Bun's checker, as a second opinion |
| `bun run lint` | Lints the TypeScript and Svelte files |
| `bun test` | Runs the tests |
| `bun run deploy` | Builds and deploys to Cloudflare with wrangler |
| `bun run sync:zinc --release` | Refreshes Zinc's content (the changelog, settings, actions, notices, release info, config schema, and writing guides) from its newest stable release, or from the release whose tag follows `--release` |
| `bun run sync:zinc` | Refreshes the same content from a Zinc checkout |

## Downloads and short links

Every download button links to a file attached to the synced release on GitHub (`releases/download/v<version>/…`), so the button gives the build that the docs describe. Syncing the next release moves the buttons to its files. `links` in `src/data/site.ts` gets the addresses from `downloadLinks` in `src/lib/zinc/release.ts`. The ARM64 links are `null` until the synced release is stable, because the first stable release is the first with ARM64 builds.

For links to share, `public/_redirects` sends `/download` to the installer and `/download/portable` to the zip in Zinc's latest release on GitHub (`releases/latest/download/…`), as temporary (302) redirects so the targets can change. A new release reaches the short links right away, so they can give a newer build than the buttons do until its sync PR merges.

The site is a Worker with only static assets (`wrangler.jsonc`), and Cloudflare reads `_redirects` from the assets folder, so the redirects need no other setup. Each rule needs its trailing-slash form too, because `/download/` doesn't match `/download`. `bunx wrangler dev` serves `dist/` locally with the redirects applied, and its log says how many rules it parsed.

A path with nothing behind it answers 404 with the built `404.html`, because `wrangler.jsonc` sets `not_found_handling` to `"404-page"`. When a page moves, give its old address a redirect in `_redirects` instead of leaving it to the 404 page.

## Content from Zinc

The changelog, the settings, the actions, the third-party notices, the config schema, and the site-wide version come from the Zinc repository. The build doesn't read that repository, so a committed snapshot stands in. The site follows Zinc's stable releases, so the docs describe the build the Download button gives.

- **`bun run sync:zinc --release`** reads Zinc's newest stable release on GitHub, and `bun run sync:zinc --release v0.1.0-pre.1` reads the release with that tag, pre-releases included. The reference export (`zinc-reference.json` and `config.schema.json`) comes from the files attached to the release, and the changelog comes from `CHANGELOG.md` at the release's tag, so all three describe the same build. The release also has to have the installer and portable zip that the download buttons link to, and a stable release needs the ARM64 ones too. The sync needs no token, but when `GITHUB_TOKEN` is set, it sends the token to GitHub's API to raise the rate limit.
- **`bun run sync:zinc`** reads a Zinc checkout (`../zinc`, or the path in `ZINC_REPO`) instead. The changelog comes from `CHANGELOG.md`, and the reference export comes from `dist/reference/`, which `dotnet run scripts/dev/export-reference.cs` writes in the Zinc repo. Set `ZINC_REFERENCE` to read the export from another folder. A checkout sync is for trying an unreleased build, so commit only what a release sync writes.
- The sync writes JSON to `src/data/generated/`:
  - `zinc-changelog.json` holds every released build from `CHANGELOG.md`, skipping `## Unreleased`.
  - `zinc-release.json` holds the newest build's version and date, which the hero, the install section, the docs, and the notices show. A version with a pre-release part (`0.1.0-pre.1`) makes `release.stage` in `src/data/site.ts` `"alpha"`, which picks the copy that says alpha, and a stable version switches it.
  - `zinc-settings.json` holds the Settings window's sections, its settings followed by the shells it looks for, the keys only `config.toml` sets, the profile fields, the keys at the top of the file, and what Settings calls a custom color. Each setting carries its default in words when its value can't say it, and an example when its placeholder is only one.
  - `zinc-actions.json` holds every action a key can be bound to with its default keys, the categories in Settings › Keyboard's order, what each kind of argument takes, and how `[keys]` writes keys. Zinc gives each key name a Windows virtual-key code, and the sync turns it into the browser's `KeyboardEvent.code` with the table in `src/lib/zinc/keys.ts`.
  - `zinc-notices.json` holds the notices with their license texts. Zinc's own notice is among them, and the notices page leaves it out because the page lists third-party software.
- It also writes `public/schema/config.json`, the config's JSON Schema, which editors fetch from `/schema/config.json`. That URL is the schema's `$id`, and the guide gives it in a `#:schema` line. `public/_headers` lets other sites fetch it too.
- It also copies the writing guides into `brand/writing/` (see "The brand").
- Sync after each stable Zinc release, and commit what it writes, usually through the Sync Zinc workflow below. The build reads only those files.
- A release sync stops before it downloads anything when Zinc has no stable release yet, when no release has the tag, or when the release is missing one of the export's two files or a download file. Its message says which.
- The sync stops and writes nothing in these cases. Fix the source in Zinc, then sync again.
  - The export's `format` isn't one the sync reads, or a field it reads is missing or has the wrong type.
  - An action's category or argument isn't listed, or a default key uses a key name, modifier, or argument value that `[keys]` doesn't accept.
  - A key name's virtual-key code isn't in the table in `src/lib/zinc/keys.ts`. Add it there.
  - The export is from a release that isn't the changelog's newest build. A dev build's export has no release, so it's never checked.
  - The schema's `$id` isn't the URL the site serves it at.
  - Text the site shows as its own names a terminal the brand rules keep off the site (see `src/lib/zinc/guard.ts`).
  - A changelog backtick doesn't close.
- **The sync's code** lives in `src/lib/zinc/`, with tests that use small inline inputs, never `../zinc` or the network.
- **"On this website"** on the notices page lists what reaches visitors' browsers: Astro, Geist Mono, Lit Cell, and Svelte. That list is `src/data/website-notices.ts`, and its texts and versions are read from the packages at build time.

### The Sync Zinc workflow

`.github/workflows/sync-zinc.yml` runs `bun run sync:zinc --release` on GitHub and opens a PR with what changed. It runs every day at 11:17 UTC for the newest stable release, so a new release reaches a PR within a day. To sync sooner, or to sync a pre-release by its tag, run it from the Actions tab (Sync Zinc › Run workflow) or with `gh`:

```sh
gh workflow run sync-zinc.yml -f tag=v0.1.0-pre.1
```

- Leave the tag empty for the newest stable release.
- When nothing changed, the run ends with "Nothing to sync" in its summary. When the open sync PR already has the changes, the run ends with "Nothing new to sync" and leaves the PR alone.
- Otherwise it runs the typecheck, the tests, and the build, commits the synced files to the `sync/zinc` branch, and opens a PR to the branch it ran on, or updates the one that's open. The PR is titled `sync zinc <version>`, or `sync zinc's writing guides` when only the guides changed, and its body lists the changed files and links the release.
- **A run with new changes replaces `sync/zinc`,** so a fix pushed to an open sync PR is lost the next time a run finds new changes. Fix the source in Zinc instead.
- A failed sync, typecheck, test, or build fails the run, and the sync's message is in the run's summary. GitHub emails the failure to whoever started the run, or, for a scheduled run, to whoever last changed the schedule.
- **GitHub turns the schedule off after 60 days with no activity in the repo,** and emails about it. Turn it back on from the Actions tab (Sync Zinc › Enable workflow).
- **It needs "Allow GitHub Actions to create and approve pull requests"** turned on in Settings › Actions › General. A PR it opens doesn't start other workflows, which is why the run checks the synced files before opening it.
- Its actions are pinned to commit hashes, with the version in a comment, so an update means bumping both together.

## The config reference

`/docs/config` is drawn entirely from `zinc-settings.json`, so a Zinc release that changes a setting only needs a sync. A few things live on the site instead:

- **Each table's title and opening line** are in `src/data/config-tables.ts`, in page order. When Zinc adds a table, the build stops and names it, so add its entry there. A listed table with no settings stops the build too.
- **The sentence about profiles** ("A profile can set its own, under `[profile.<id>.font]`") is added to a table whose settings are all per profile. A table where only some are stops the build, so give it its own wording.
- **The top-level keys** (`include`, `default-profile`, and the rest) come first, under "Top level", and **the profile table**, `[profile.<id>]`, comes after `[discover]`. Their titles and opening lines are in `src/data/config-tables.ts` too.
- **The wording rules** are in `src/lib/zinc/settings.ts`, with tests: the type in words, ranges, and which settings share another's values. A default is Zinc's words when it gives them, then the value as TOML, then a text setting's placeholder unless Zinc marks it as an example. Examples come only from Zinc.

The filter is `src/components/reading/ConfigFilter.svelte`. Each setting carries its searchable text in `data-text`, and the island only hides what doesn't match.

## The keys page

`/docs/keys` is drawn entirely from `zinc-actions.json`. `actionGroups` in `src/lib/zinc/keys.ts` shapes the rows at build time, with tests:

- **Groups** follow Settings › Keyboard's order, and a category with no actions is left out.
- **"Takes"** lists an argument's fixed values joined with ` · `, or Zinc's words for it, and adds "(optional)".
- **Key caps** use Windows' names (Ctrl+Shift+C, PgUp, ↑, Numpad +). An action whose keys all come again with Shift, as zoom's do, shows them once. A run of three or more digits that each pass their own digit is one cap (Ctrl+Shift+1–9), and the four arrows, each passing its direction, are one cap (Alt+Arrows).
- **The `[keys]` example** at the top is written in the page, and the build stops if Zinc stops accepting one of its keys or actions.

The filter is `src/components/reading/KeysFilter.svelte`. Each action carries its searchable text in `data-text` and every default key in `data-keys`, including the Shift keys the page doesn't show. Typing matches the text, and typing a whole combination with a modifier, or pressing one in Press keys mode, matches the keys.

## The brand

`brand/` holds Zinc's brand: the guidelines in `brand/BRAND.md`, and the mark, lockups, icons, favicons, and share images. Images are committed without C2PA provenance blocks.

- **`public/brand/`** ships the files the site uses, copied from `brand/`. `src/brand.test.ts` checks that each one still matches its source and that no image carries a C2PA block. A new shipped file needs an entry in that test's map.
- **The writing guides** in `brand/writing/` are copies of Zinc's `docs/ux-writing.md` and `docs/writing.md`, which every sync writes. They're edited in Zinc's repo. A release sync takes them from Zinc's `main`, not the release's tag, because they don't describe a build. A checkout sync takes them from disk, so push a guide edit to Zinc before syncing it, or the next release sync puts back `main`'s copy. The sync adds a comment at the top of each guide, and it points a link to a file that only Zinc's repo has at that file on GitHub instead. The site's own copy follows `writing.md`.

## Writing the docs

The docs are one MDX file, `src/content/docs/using-zinc.mdx`, in the `docs` content collection. Its frontmatter holds the title, description, and lead, and the page builds its contents list from the headings. The voice follows `brand/writing/writing.md`.

- **Settings paths** render as a bold path with `›`. Write one as inline code like `` `Settings > About > Updates` ``, or as any chain of capitalized names joined by ` > `.
- **Heading ids** come from the text. Give one explicitly with `## The zn CLI {#zn}`.
- **Code blocks** get a name and a copy button. Write ```` ```toml title="config.toml" ````, and add `copy="…"` when the copy button needs a clearer name than the title.
- **Components,** with no imports needed: `<Note title="…">`, `<Warning title="…">`, `<Steps>` around an ordered list, and `<Yes />` and `<Partly>…</Partly>` for table marks. Write keys as `<kbd>Ctrl+,</kbd>`.
- Markdown and MDX run through Sätteri, Astro 7's processor. The plugins are in `src/lib/markdown/` and registered in `astro.config.mjs`.

## Where the colors come from

- **Site colors** (ground, ink, accent, and the rest) are CSS custom properties in `src/styles/tokens.css`. That file is the source of truth for the site, and where a color is also in `brand/BRAND.md` §8, the brand guide wins. Components use the variables and never hex values.
- **Lit Cell colors** come from the design tokens in the [lit-cell](https://github.com/zerebos/lit-cell) repository, which is a dependency pinned to a commit in `bun.lock`. At build time, `src/data/lit-cell.ts` reads them and `LitCellVars.astro` writes the `--term-*`, `.lc-dark`, and `.lc-light` variables into each page. The same module computes the palette's contrast ratios.
- **To update Lit Cell,** run `bun update lit-cell` to move to the repository's latest commit, then `bun test`. The tests check that every derived color still matches its mix recipe and that every role resolves.
- **To try token changes before they're pushed,** run `bun link` in your lit-cell checkout, then `bun link lit-cell` here, so the site reads your local tokens. Run `bun install` to go back to the pinned commit.

## Moving between pages

Astro's client router swaps one page for the next without a reload, and the change runs as a view transition. The router and its script are in `src/components/site/PageTransitions.astro`, which `Base.astro` puts in every page's head. The animations are plain CSS in `src/styles/global.css`. A browser without view transitions changes pages with no animation, and reduced motion turns the animations off.

- The page fades out and the next one fades in where it stands.
- A part with a `view-transition-name` animates by itself. The header, the lockup, and the theme switch hold still, and the current page's background in the header and in the docs list slides to the next link.
- A part that looks the same on both pages gets the same name, so it holds still. A part found on one page only fades with the page. The kicker's label is named after its text for this reason, so "Docs" holds still between the docs pages.
- **A name appears once on a page.** Two elements with the same name cancel the whole transition.
- **`data-morph`** makes an element grow into the element with the same value on the next page, when both are on screen. The Lit Cell screenshots on the landing page and the samples at the top of `/lit-cell` use it.
- **A `<script>` in a component runs once,** not on every page, because pages don't reload. Anything interactive is a Svelte island, which Astro removes and mounts again with each page. The theme switch is the exception, and it stays in place across pages.
- The theme carries over because the head script in `Base.astro` copies it onto each new page before the swap.

## Layout

- `src/pages/` holds the seven pages. `src/layouts/Base.astro` holds the shared document shell and the no-flash theme script, and `src/layouts/ReadingLayout.astro` holds the sidebar layout for docs, changelog, and notices.
- `src/data/site.ts` holds the links (the downloads, the feedback address, and the Discord among them), the release info, the header's links, and the shared footer. Every page has the same header. Zinc's roadmap link is `null` and left out until it has an address.
- `src/components/site/` holds the shared pieces: header, footer, theme switch, page transitions, buttons, sections, and copy buttons.
- `src/components/landing/` and `src/components/lit-cell/` hold each page's sections.
- `src/components/reading/` holds the reading pages' pieces (the docs list, contents list, section spy, filters, setting entries, and changelog and notice rows), and `src/components/prose/` holds the docs' MDX components. Their styles are `src/styles/reading.css` and `src/styles/prose.css`.
- `src/assets/screenshots/` holds the screenshots of Zinc. In `src/components/site/`, `Screenshot.astro` shows one in a window frame and swaps in its light twin when the site is light, and `Shot.astro` puts a gallery screenshot on its dotted stage with a caption.
- The precision close-ups keep their terminal content as data in `src/components/landing/term.ts`, drawn by `Lines.astro` and `CellZoom.astro` beside it.
- `src/styles/zn/` holds the shared component styles (the `zn-` classes).
