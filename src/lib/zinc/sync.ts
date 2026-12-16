// Turns Zinc's changelog, reference export, and config schema into the files the site builds from, and copies the
// app's writing guides into `brand/writing`. Nothing is written unless every source parses and passes the guard.

import {mkdir, readFile, writeFile} from "node:fs/promises";
import {dirname, join, posix} from "node:path";
import {latestRelease, parseChangelog} from "./changelog";
import {actionTexts, changelogTexts, findBannedNames, hasUnclosedCode, noticeTexts, schemaTexts, settingsTexts} from "./guard";
import {keyNamesWithCodes} from "./keys";
import {parseReference, parseSchema, schemaFileText} from "./reference";
import {downloadFiles, releaseRepo} from "./release";
import type {ActionsFile, SettingsCatalog} from "./types";


/** The app's writing guides, which sit in the `docs` folder of Zinc's repo */
export const writingGuides = {
    uxWriting: "ux-writing.md",
    writing: "writing.md",
};

export type WritingGuides = Record<keyof typeof writingGuides, string>;

/** The text of each source the sync reads */
export interface ZincSources {
    changelog: string;
    reference: string;
    schema: string;
    guides: WritingGuides;
}

/** Where the sources sit in a Zinc checkout. The export script writes the reference and the schema. */
export const checkoutFiles = {
    changelog: "CHANGELOG.md",
    referenceDir: "dist/reference",
    reference: "zinc-reference.json",
    schema: "config.schema.json",
    guidesDir: "docs",
};

export const outputs = {
    actions: "zinc-actions.json",
    changelog: "zinc-changelog.json",
    notices: "zinc-notices.json",
    release: "zinc-release.json",
    settings: "zinc-settings.json",
};

export interface SyncTargets {

    /** The folder for the JSON the pages import */
    dataDir: string;

    /** The schema file the site serves */
    schemaFile: string;

    /** The folder for the writing guides */
    guidesDir: string;
}

async function read(path: string, hint = "") {
    try {
        return await readFile(path, "utf8");
    }
    catch {
        throw new Error(`Can't read ${path}${hint}`);
    }
}

/** Reads the sources from a Zinc checkout, with the reference from `referenceDir` when it's given */
export async function readCheckout(repo: string, referenceDir = join(repo, checkoutFiles.referenceDir)): Promise<ZincSources> {
    const hint = ". Run `dotnet run scripts/dev/export-reference.cs` in the Zinc repo, or set ZINC_REFERENCE to a folder that has it.";
    return {
        changelog: await read(join(repo, checkoutFiles.changelog)),
        reference: await read(join(referenceDir, checkoutFiles.reference), hint),
        schema: await read(join(referenceDir, checkoutFiles.schema), hint),
        guides: {
            uxWriting: await read(join(repo, checkoutFiles.guidesDir, writingGuides.uxWriting)),
            writing: await read(join(repo, checkoutFiles.guidesDir, writingGuides.writing)),
        },
    };
}

export interface ReleaseOptions {

    /** The release's tag. Without one, the newest stable release is read. */
    tag?: string;

    /** Defaults to the global `fetch`. The tests pass a fake one. */
    fetch?: (url: string, init?: RequestInit) => Promise<Response>;

    /** Raises the API's rate limit. It's only sent to the API, never to the download hosts. */
    token?: string;
}

/** A release's sources, with its tag and page so the caller can name them */
export interface ReleaseSources {
    tag: string;
    url: string;
    sources: ZincSources;
}

interface ApiRelease {
    tag_name: string;
    html_url: string;
    assets: Array<{name: string; browser_download_url: string;}>;
}

/**
 * Reads the sources from a GitHub release. The export's two files come from the release's assets, and the
 * changelog comes from the release's tag, so all three describe the same build. The writing guides come from
 * `main` whatever the tag, because they don't describe a build, and a tag's copy is older than `main`'s.
 */
export async function readRelease({tag, fetch = globalThis.fetch, token}: ReleaseOptions = {}): Promise<ReleaseSources> {
    async function get(url: string, headers: Record<string, string> = {}) {
        let response: Response;
        try {
            response = await fetch(url, {headers});
        }
        catch (error) {
            throw new Error(`Can't reach ${url}: ${error instanceof Error ? error.message : String(error)}`, {cause: error});
        }

        return response;
    }

    function failed(url: string, response: Response) {
        const limited = response.status === 403 || response.status === 429;
        const hint = limited ? " GitHub's rate limit may be used up, so set GITHUB_TOKEN or wait an hour." : " Try again later.";
        return new Error(`GitHub answered ${response.status} ${response.statusText} for ${url}.${hint}`);
    }

    async function text(url: string, headers?: Record<string, string>) {
        const response = await get(url, headers);
        if (!response.ok) {
            throw failed(url, response);
        }

        return response.text();
    }

    const api = `https://api.github.com/repos/${releaseRepo}/releases/${tag ? `tags/${encodeURIComponent(tag)}` : "latest"}`;
    const headers: Record<string, string> = {"Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"};
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await get(api, headers);
    if (response.status === 404) {
        throw new Error(tag
            ? `Zinc has no release tagged ${tag}. Check the tag on https://github.com/${releaseRepo}/releases.`
            : "Zinc has no stable release yet. Pass a tag to sync a pre-release.");
    }

    if (!response.ok) {
        throw failed(api, response);
    }

    const release = await response.json() as ApiRelease;
    const asset = (name: string) => {
        const found = release.assets.find(a => a.name === name);
        if (!found) {
            throw new Error(`Zinc's release ${release.tag_name} has no ${name} attached. Attach it to the release, or sync from a checkout.`);
        }

        return found.browser_download_url;
    };

    // The site's download buttons link to these files, so a sync can't point the buttons at a file that isn't there
    for (const name of Object.values(downloadFiles)) {
        asset(name);
    }

    const referenceUrl = asset(checkoutFiles.reference);
    const schemaUrl = asset(checkoutFiles.schema);
    const changelogUrl = `https://raw.githubusercontent.com/${releaseRepo}/${encodeURIComponent(release.tag_name)}/${checkoutFiles.changelog}`;
    const guideUrl = (name: string) => `https://raw.githubusercontent.com/${releaseRepo}/main/${checkoutFiles.guidesDir}/${name}`;
    const [changelog, reference, schema, uxWriting, writing] = await Promise.all([
        text(changelogUrl),
        text(referenceUrl),
        text(schemaUrl),
        text(guideUrl(writingGuides.uxWriting)),
        text(guideUrl(writingGuides.writing)),
    ]);
    return {tag: release.tag_name, url: release.html_url, sources: {changelog, reference, schema, guides: {uxWriting, writing}}};
}

/** Points a relative link at Zinc's repo on GitHub, unless it goes to one of the guides or within the page */
function linkIntoZinc(target: string) {
    const [path = "", anchor] = target.split("#", 2);
    const guides: string[] = Object.values(writingGuides);
    if (!path || /^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith("/") || guides.includes(path)) {
        return target;
    }

    const inRepo = posix.normalize(posix.join(checkoutFiles.guidesDir, path));
    return inRepo.startsWith("..") ? target : `https://github.com/${releaseRepo}/blob/main/${inRepo}${anchor === undefined ? "" : `#${anchor}`}`;
}

/**
 * A guide as `brand/writing` keeps it: LF line ends, a comment that says where it comes from, and links that point at
 * Zinc's repo on GitHub when the file they go to is only there
 */
export function guideFileText(name: string, text: string) {
    const linked = text
        .replace(/\r\n/g, "\n")
        .replace(/(\]\()([^)\s]+)/g, (_, open: string, target: string) => open + linkIntoZinc(target))
        .replace(/^(\[[^\]]+\]:[ \t]*)(\S+)/gm, (_, label: string, target: string) => label + linkIntoZinc(target));
    return `<!-- Synced from ${checkoutFiles.guidesDir}/${name} in Zinc's repo (${releaseRepo}, main). Edit it there, not here. -->\n\n${linked}`;
}

function listed(texts: Array<{where: string, text: string;}>) {
    return texts.map(t => `  ${t.where}: ${t.text}`).join("\n");
}

export async function syncZinc(sources: ZincSources, targets: SyncTargets) {
    const changelog = parseChangelog(sources.changelog);
    const release = latestRelease(changelog);
    const reference = parseReference(sources.reference);
    const schema = parseSchema(sources.schema);

    // A dev build's export has no release, so only a release's export has to match the changelog's newest build
    const {zinc} = reference;
    if (zinc.release !== null && (zinc.release !== release.version || (zinc.date !== null && zinc.date !== release.date))) {
        throw new Error(`The reference export is from Zinc ${zinc.release} (${zinc.date ?? "no date"}), but the changelog's newest build is ${release.version} (${release.date}). Sync from the same release.`);
    }

    // The site doesn't show old names, so they stay out of the committed JSON
    const strip = <T extends {oldNames: string[];}>({oldNames: _, ...rest}: T) => rest;
    const settings: SettingsCatalog = {
        sections: reference.sections,
        settings: [...reference.settings, ...reference.discovery].map(strip),
        fileOnly: reference.fileOnly,
        profileFields: reference.profileFields.map(strip),
        topLevel: reference.topLevel,
        customColorLabel: reference.customColorLabel,
    };
    const actions: ActionsFile = {
        categories: reference.actionCategories,
        arguments: reference.actionArguments,
        keys: {...reference.keys, names: keyNamesWithCodes(reference.keys.names)},
        actions: reference.actions,
    };
    const {notices} = reference;

    const named = findBannedNames([
        ...changelogTexts(changelog),
        ...noticeTexts(notices),
        ...settingsTexts(settings),
        ...actionTexts(actions),
        ...schemaTexts(schema),
    ]);
    if (named.length) {
        throw new Error(`These texts name Windows Terminal. Change them in the Zinc repo, then sync again. A changelog section that names an option in Windows the reader has to pick can go in \`allowedSections\` in src/lib/zinc/guard.ts instead.\n${listed(named)}`);
    }

    const unclosed = changelogTexts(changelog).filter(t => hasUnclosedCode(t.text));
    if (unclosed.length) {
        throw new Error(`These changelog texts have a backtick that doesn't close, so their code spans pair up wrongly. Write a literal backtick inside a double-backtick span (\`\`Win+\` \`\`) in the Zinc repo, then sync again.\n${listed(unclosed)}`);
    }

    await mkdir(targets.dataDir, {recursive: true});
    const write = (file: string, data: unknown) => writeFile(join(targets.dataDir, file), `${JSON.stringify(data, null, 4)}\n`);
    await write(outputs.actions, actions);
    await write(outputs.changelog, changelog);
    await write(outputs.notices, notices);
    await write(outputs.release, release);
    await write(outputs.settings, settings);

    await mkdir(dirname(targets.schemaFile), {recursive: true});
    await writeFile(targets.schemaFile, schemaFileText(sources.schema));

    // The guides aren't published on the site, and the UX guide names another terminal on purpose, so they skip the guard
    await mkdir(targets.guidesDir, {recursive: true});
    for (const [key, name] of Object.entries(writingGuides)) {
        await writeFile(join(targets.guidesDir, name), guideFileText(name, sources.guides[key as keyof WritingGuides]));
    }

    return {actions, changelog, notices, reference, release, settings};
}
