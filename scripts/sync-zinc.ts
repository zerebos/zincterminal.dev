// `bun run sync:zinc` refreshes `src/data/generated` and `public/schema` from Zinc.
// The build reads only those files.
// It also copies the app's writing guides into `brand/writing`.
// Run it after each Zinc release and commit what it writes.
//
// `--release` reads Zinc's newest stable release on GitHub, and `--release <tag>` reads the release with that tag.
// The writing guides come from Zinc's `main` either way.
// `GITHUB_TOKEN`, when it's set, raises the API's rate limit.
//
// Without `--release`, it reads a Zinc checkout (`ZINC_REPO`, default `../zinc`). The reference export comes from the
// checkout's `dist/reference`, or from the folder in `ZINC_REFERENCE`.

import {resolve} from "node:path";
import {readCheckout, readRelease, syncZinc, type ZincSources} from "../src/lib/zinc/sync";


const root = resolve(import.meta.dir, "..");

/** Reads the `--release` argument, which gives `undefined` without it, `null` for the newest stable release, or a tag */
function releaseArgument(args: string[]): string | null | undefined {
    const [flag, tag, ...rest] = args;
    if (flag === undefined) {
        return undefined;
    }

    if (flag !== "--release" || rest.length || tag?.startsWith("-")) {
        throw new Error(`Unknown arguments: ${args.join(" ")}. Use --release, --release <tag>, or nothing to read ../zinc.`);
    }

    return tag ?? null;
}

async function readSources(): Promise<{sources: ZincSources; from: string; guidesFrom: string;}> {
    const tag = releaseArgument(process.argv.slice(2));
    if (tag === undefined) {
        const repo = resolve(process.env.ZINC_REPO ?? "../zinc");
        const referenceDir = process.env.ZINC_REFERENCE ? resolve(process.env.ZINC_REFERENCE) : undefined;
        return {sources: await readCheckout(repo, referenceDir), from: repo, guidesFrom: "the checkout"};
    }

    const release = await readRelease({tag: tag ?? undefined, token: process.env.GITHUB_TOKEN || undefined});
    return {sources: release.sources, from: `release ${release.tag} (${release.url})`, guidesFrom: "Zinc's main"};
}

try {
    const {sources, from, guidesFrom} = await readSources();
    const {actions, changelog, notices, reference, release, settings} = await syncZinc(sources, {
        dataDir: resolve(root, "src/data/generated"),
        schemaFile: resolve(root, "public/schema/config.json"),
        guidesDir: resolve(root, "brand/writing"),
    });
    // The Sync Zinc workflow reads the release's link from the end of this line
    console.log(`Synced ${release.version} (${release.date}) from ${from}`);
    console.log(`  The reference export is from Zinc ${reference.zinc.version}`);
    console.log(`  ${changelog.length} builds, ${notices.length} notices, ${settings.settings.length} settings, ${settings.profileFields.length} profile fields, ${settings.topLevel.length} top-level keys`);
    console.log(`  ${actions.actions.length} actions in ${actions.categories.length} categories, ${actions.keys.names.length} key names`);
    console.log(`  The writing guides are from ${guidesFrom}`);
}
catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
}
