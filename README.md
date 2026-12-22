# zincterminal.dev

This is the source for [zincterminal.dev](https://zincterminal.dev), the website and documentation for [Zinc](https://github.com/zerebos/zinc), a native terminal for Windows built on libghostty.

[Astro](https://astro.build) builds the site as static HTML. The site uses [Svelte](https://svelte.dev) for interactive features like looking up a keyboard shortcut by pressing it.

## Running locally

You'll need [Bun](https://bun.sh). Run these commands from the root of the repo.

```sh
bun install
bun run dev
```

Open [localhost:4321](http://localhost:4321) to see the site. You don't need a copy of Zinc to work on it, even if you're editing the docs. Everything the site needs from Zinc is checked in here.

## Editing the site

| To change | Start here |
| --- | --- |
| Homepage | [Landing page sections](src/components/landing/) |
| Lit Cell | [Lit Cell page sections](src/components/lit-cell/) |
| Getting started | [getting-started.mdx](src/content/docs/getting-started.mdx) |
| User guide | [using-zinc.mdx](src/content/docs/using-zinc.mdx) |
| Navigation and shared links | [site.ts](src/data/site.ts) |
| Colors and typography | [Design tokens](src/styles/tokens.css) |
| Logos and artwork | [Brand kit](brand/BRAND.md) |

The [writing guide](brand/writing/writing.md) covers the copy on the site. If you're working on the docs, the [development guide](DEVELOPMENT.md#writing-the-docs) also covers formatting, code samples, and callouts.

### What comes from Zinc

Say you spot a typo in a setting's description. If it's in the user guide, you can fix it here. If it's in the config reference, check the same setting in Zinc. Both use the description from Zinc's settings catalog.

Zinc exports its settings and actions with each release. The [Sync Zinc workflow](.github/workflows/sync-zinc.yml) opens a pull request to update both reference pages along with the changelog, downloads, config schema, and third-party notices.

Make corrections to the exported data in [Zinc](https://github.com/zerebos/zinc). The next sync will overwrite any edits to the generated files here.

## Checking your changes

```sh
bun run typecheck
bun run lint
bun test
bun run build
```

Run `bun run preview` to try the production build locally. See the [development guide](DEVELOPMENT.md) for testing redirects, previewing unreleased changes from Zinc, and deploying the site.

## License

Copyright 2026 Zerebos. The Zinc name, icon, and logos in `public/brand` aren't licensed for reuse, so a fork of this site needs its own. Using them to link to or write about Zinc is fine.
