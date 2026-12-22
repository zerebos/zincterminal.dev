# Working on zincterminal.dev

For local setup and the usual checks, see the [README](README.md#running-locally).

## Writing the docs

Edit [Getting started](src/content/docs/getting-started.mdx) or the [user guide](src/content/docs/using-zinc.mdx) directly. Each file starts with a title, description, and lead. [GuideLayout](src/layouts/GuideLayout.astro) builds the table of contents from the headings.

- **Headings** get IDs from their text. To keep a link working when you rename a section, give it an explicit ID, as in `## The zn CLI {#zn}`.
- **Settings paths** like `` `Settings > About > Updates` `` render in bold. Use `<kbd>Ctrl+,</kbd>` for shortcuts.
- **Code blocks** get a copy button. Add `title="config.toml"` after the language on the opening fence. Use `copy="config"` to give the button a more specific label.
- **Callouts** use `<Note title="Tip">` or `<Warning title="Before you update">`. Wrap an ordered list in `<Steps>` for a walkthrough. Tables can use `<Yes />` and `<Partly>Requires shell integration</Partly>`. These components are available without imports.

The [Markdown plugins](src/lib/markdown/) handle the formatting. Register new ones in [astro.config.mjs](astro.config.mjs).

## Updating the site for a release

[Sync Zinc](.github/workflows/sync-zinc.yml) checks for the latest stable release daily at 11:17 UTC. To run it sooner, choose **Actions > Sync Zinc > Run workflow**. Leave the tag blank for the latest stable release or enter a tag to select a specific build (including a preview).

```sh
gh workflow run sync-zinc.yml -f tag=v0.1.0
```

The workflow checks types, runs the tests, and builds the site before opening or updating a PR. If the changes are already on the target branch or in the open PR, there's nothing to do.

> [!IMPORTANT]
> The workflow replaces `sync/zinc` whenever it finds new changes. Make fixes in Zinc or on a separate website branch. Any edits on the sync branch will be lost.

If the workflow fails, check the run summary first. To reproduce the sync locally, run `bun run sync:zinc --release` (append the tag if you used one). Set `GITHUB_TOKEN` if you hit the GitHub API rate limit. If the sync succeeds but the PR fails to open, check **Settings > Actions > General > Allow GitHub Actions to create and approve pull requests**.

### Where the files come from

| Source in Zinc | Output here |
| --- | --- |
| Release asset `zinc-reference.json` | Settings, actions, and notices in [src/data/generated](src/data/generated/) |
| Release asset `config.schema.json` | [public/schema/config.json](public/schema/config.json) |
| `CHANGELOG.md` at the release tag | Changelog and release info in [src/data/generated](src/data/generated/), excluding Unreleased |
| Writing guides on `main` | [brand/writing](brand/writing/) |

The writing guides follow `main` so a wording change can reach the website between releases. Edit them in [Zinc's docs](https://github.com/zerebos/zinc/tree/main/docs). A sync PR that only updates the guides is normal.

A release needs both export files and the x64 and ARM64 installers and portable zips. If the [sync](src/lib/zinc/sync.ts) rejects the data, check the export format, the latest changelog version, and the schema's `$id` (`https://zincterminal.dev/schema/config.json`). The [sync tests](src/lib/zinc/sync.test.ts) use local examples, so you can run them offline.

### Previewing an unreleased build

In your **Zinc checkout**, refresh `dist/reference/`.

```sh
dotnet run scripts/dev/export-reference.cs
```

Back in the **website checkout**, sync the local export and start the dev server.

```sh
bun run sync:zinc
bun run dev
```

The sync looks for Zinc in `../zinc`. Set `ZINC_REPO` to use a different checkout or `ZINC_REFERENCE` to use a different export directory.

This overwrites the same files as a release sync, including the guides. Start with a clean working tree so you can review and discard the generated changes afterward. Only commit generated files from a release sync.

## Maintaining the reference pages

**Config reference.** Zinc supplies the settings. [config-tables.ts](src/data/config-tables.ts) controls table order, headings, and introductions. When a build reports a missing or empty table, compare that list with the export. [settings.ts](src/lib/zinc/settings.ts) formats types, ranges, defaults, and examples. [ConfigFilter](src/components/reading/ConfigFilter.svelte) searches the text in each row's `data-text` attribute.

**Keys and actions.** [keys.ts](src/lib/zinc/keys.ts) groups actions in the same order as Settings and maps Windows virtual-key codes to browser key codes. If a sync reports an unmapped key, add it there. [KeysFilter](src/components/reading/KeysFilter.svelte) uses `data-keys` to match every default shortcut, even when the page groups several shortcuts under one label.

**Third-party notices.** The sync supplies Zinc's notices. For libraries shipped to visitors' browsers, update [website-notices.ts](src/data/website-notices.ts). The build reads versions and licenses from the installed packages.

## Branding and screenshots

- Update artwork in [brand](brand/), then copy the files the site uses to [public/brand](public/brand/). Add new files to the map in [brand.test.ts](src/brand.test.ts). The tests compare each copy with its source and check for C2PA metadata.
- Site colors live in [tokens.css](src/styles/tokens.css). Use the variables in components and keep them consistent with the [brand guidelines](brand/BRAND.md).
- The terminal samples use colors from [Lit Cell](https://github.com/zerebos/lit-cell). Run `bun update lit-cell` and `bun test` to update the pinned version and check the palette. To try unpublished colors, run `bun link` in the Lit Cell checkout and `bun link lit-cell` here. Run `bun install` to return to the pinned version.
- Put screenshots in [src/assets/screenshots](src/assets/screenshots/). [Screenshot](src/components/site/Screenshot.astro) handles the window frame and light variant. [Shot](src/components/site/Shot.astro) adds the gallery background and caption. For the rendering close-ups, edit [term.ts](src/components/landing/term.ts).

## Page transitions

[PageTransitions](src/components/site/PageTransitions.astro) uses Astro's client router. A component script can run just once, even if you visit the same page twice. The site's interactive Svelte components remount on navigation, except for the theme switch, which persists across pages.

Use the same `view-transition-name` on both pages to keep an element in place. Each name must be unique within a page or the browser skips the transition. For an example of `data-morph`, follow a Lit Cell screenshot from the homepage to the Lit Cell page. Check the result with reduced motion enabled too.

## Downloads and deployment

The download buttons point to the release described by the docs. The short links `/download` and `/download/portable` always point to the latest release on GitHub. Between a release and its sync PR merging, the short links can serve a newer build.

To move a page, add its old path to [public/_redirects](public/_redirects). Include both forms, with and without a trailing slash. Run `bun run wrangler:dev` to build the site and test redirects and the custom 404 page locally with Cloudflare's routing rules.

`bun run deploy` builds the site and publishes `dist/` to Cloudflare using [wrangler.jsonc](wrangler.jsonc).
