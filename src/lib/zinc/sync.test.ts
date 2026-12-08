// Runs the sync on small sources shaped like Zinc's, writing to a temp folder, and checks the committed
// files with the guard. The parsing cases are in the parsers' own tests. None of it reads `../zinc` or the network.

import {afterEach, describe, expect, test} from "bun:test";
import {existsSync} from "node:fs";
import {mkdir, mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {crlf, fakeChangelog, fakeGuides, fakeReference, fakeSchema} from "./fixtures";
import {actionTexts, changelogTexts, findBannedNames, hasUnclosedCode, noticeTexts, schemaTexts, settingsTexts} from "./guard";
import {downloadFiles, releaseStage, stageDownloads} from "./release";
import {checkoutFiles, guideFileText, outputs, readCheckout, readRelease, syncZinc, writingGuides, type ZincSources} from "./sync";
import type {ActionsFile, ChangelogEntry, Notice, SettingsCatalog, ZincReference} from "./types";


const root = join(import.meta.dir, "../../..");
const generated = join(root, "src/data/generated");
const servedSchema = join(root, "public/schema/config.json");

const temps: string[] = [];
afterEach(async () => {
    await Promise.all(temps.splice(0).map(dir => rm(dir, {recursive: true, force: true})));
});

async function tempDir() {
    const dir = await mkdtemp(join(tmpdir(), "sync-zinc-"));
    temps.push(dir);
    return dir;
}

function sources(changeReference: (reference: ZincReference) => void = () => {}): ZincSources {
    const reference = fakeReference();
    changeReference(reference);
    return {changelog: fakeChangelog, reference: crlf(reference), schema: crlf(fakeSchema()), guides: fakeGuides()};
}

async function targets() {
    const dir = await tempDir();
    return {dataDir: join(dir, "data"), schemaFile: join(dir, "public/schema/config.json"), guidesDir: join(dir, "brand/writing")};
}

async function failure(promise: Promise<unknown>) {
    try {
        await promise;
    }
    catch (error) {
        return error instanceof Error ? error.message : String(error);
    }
    throw new Error("Expected it to throw");
}

const readJson = async <T>(path: string) => JSON.parse(await readFile(path, "utf8")) as T;

describe("syncZinc", () => {
    test("writes the changelog, release, notices, settings, actions and schema", async () => {
        const to = await targets();
        await syncZinc(sources(), to);

        expect(await readJson(join(to.dataDir, outputs.release))).toEqual({version: "0.1.0-dev.12", date: "2026-02-03"});
        const changelog = await readJson<ChangelogEntry[]>(join(to.dataDir, outputs.changelog));
        expect(changelog.map(e => e.version)).toEqual(["0.1.0-dev.12"]);

        const notices = await readJson<Notice[]>(join(to.dataDir, outputs.notices));
        expect(notices.map(n => [n.name, n.version])).toEqual([["Zinc", null], [".NET", "10.0.13"]]);

        const actions = await readJson<ActionsFile>(join(to.dataDir, outputs.actions));
        expect(actions.actions.map(a => a.name)).toEqual(["split", "paste"]);

        const schema = await readFile(to.schemaFile, "utf8");
        expect(schema).not.toContain("\r");
        expect(JSON.parse(schema)).toEqual(fakeSchema());
    });

    test("puts discovery after the settings and leaves out old names", async () => {
        const to = await targets();
        await syncZinc(sources(), to);

        const catalog = await readJson<SettingsCatalog>(join(to.dataDir, outputs.settings));
        expect(catalog.settings.map(s => s.key)).toEqual(["terminal.scrollback-lines", "discover.wsl"]);
        expect(catalog.profileFields.map(s => s.key)).toEqual(["command"]);
        expect(catalog.settings[0]).not.toHaveProperty("oldNames");
        expect(catalog.settings[0]?.profileOverridable).toBeTrue();
        expect(catalog.profileFields[0]?.defaultText).toBe("The found shell's own command");
        expect(catalog.topLevel.map(k => k.key)).toEqual(["include"]);
        expect(catalog.customColorLabel).toBe("Custom color");
    });

    test("writes the actions with their categories, arguments and key names as browser codes", async () => {
        const to = await targets();
        await syncZinc(sources(), to);

        const file = await readJson<ActionsFile>(join(to.dataDir, outputs.actions));
        expect(file.categories).toEqual(["Clipboard", "Panes"]);
        expect(file.arguments.map(a => a.name)).toEqual(["direction"]);
        expect(file.keys.sequenceSeparator).toBe(">");
        expect(file.keys.names.map(n => [n.name, n.code])).toEqual([["a", "KeyA"], ["p", "KeyP"], ["plus", "Equal"], ["insert", "Insert"], ["pgup", "PageUp"]]);
        expect(file.keys.names[4]).toEqual({name: "pgup", aliases: ["pageup"], code: "PageUp"});
    });

    test("writes nothing when a key name's virtual key has no browser code", async () => {
        const to = await targets();
        expect(await failure(syncZinc(sources(r => r.keys.names.push({name: "oem8", aliases: [], virtualKey: 223})), to))).toMatch(/codeForVirtualKey[\s\S]*oem8: 223/);
        expect(existsSync(to.dataDir)).toBeFalse();
    });

    test("takes a release's reference only with the changelog of that release", async () => {
        const matching = await targets();
        await syncZinc(sources(r => r.zinc = {version: "0.1.0-dev.12+abc1234", release: "0.1.0-dev.12", date: "2026-02-03"}), matching);
        expect(existsSync(matching.dataDir)).toBeTrue();

        const other = await targets();
        expect(await failure(syncZinc(sources(r => r.zinc = {version: "0.1.0+abc1234", release: "0.1.0", date: "2026-03-01"}), other))).toMatch(/from Zinc 0\.1\.0 \(2026-03-01\), but the changelog's newest build is 0\.1\.0-dev\.12 \(2026-02-03\)/);
        expect(existsSync(other.dataDir)).toBeFalse();
    });

    test.each([
        ["a setting", (r: ZincReference) => r.settings[0]!.description = "As in Windows Terminal.", /terminal\.scrollback-lines: As in Windows Terminal\./],
        ["a profile field", (r: ZincReference) => r.profileFields[0]!.description = "Like Windows Terminal's.", /profile field command: Like Windows Terminal's\./],
        ["an action", (r: ZincReference) => r.actions[0]!.title = "Split, as in Windows Terminal", /action split: Split, as in Windows Terminal/],
        ["an action argument", (r: ZincReference) => r.actionArguments[0]!.text = "Any Windows Terminal direction", /action argument direction: Any Windows Terminal direction/],
        ["a top-level key", (r: ZincReference) => r.topLevel[0]!.takes = "A Windows Terminal file", /include: A Windows Terminal file/],
        ["a default in words", (r: ZincReference) => r.settings[0]!.defaultText = "What Windows Terminal does", /terminal\.scrollback-lines: What Windows Terminal does/],
        ["a notice", (r: ZincReference) => r.notices[1]!.use = "From windows  terminal", /\.NET use: From windows {2}terminal/],
    ])("writes nothing when %s names Windows Terminal", async (_, change, message) => {
        const to = await targets();
        expect(await failure(syncZinc(sources(change), to))).toMatch(message);
        expect(existsSync(to.dataDir)).toBeFalse();
        expect(existsSync(to.schemaFile)).toBeFalse();
    });

    test("writes nothing when the schema names Windows Terminal", async () => {
        const schema = fakeSchema();
        schema.properties.terminal.properties["scrollback-lines"].description = "As in Windows Terminal.";
        const to = await targets();
        expect(await failure(syncZinc({...sources(), schema: JSON.stringify(schema)}, to))).toMatch(/schema\.properties\.terminal\.properties\.scrollback-lines\.description: As in Windows Terminal\./);
        expect(existsSync(to.dataDir)).toBeFalse();
    });

    test("writes nothing when a changelog backtick doesn't close", async () => {
        const changelog = fakeChangelog.replace("- Panes as cards.", "- The quick terminal (Win+`) in `Settings > Quick terminal`.");
        const to = await targets();
        expect(await failure(syncZinc({...sources(), changelog}, to))).toMatch(/backtick that doesn't close[\s\S]*0\.1\.0-dev\.12 New: The quick terminal/);
        expect(existsSync(to.dataDir)).toBeFalse();
    });

    test("writes the writing guides, each with a comment that says where it comes from", async () => {
        const to = await targets();
        await syncZinc(sources(), to);

        const ux = await readFile(join(to.guidesDir, writingGuides.uxWriting), "utf8");
        expect(ux).toBe("<!-- Synced from docs/ux-writing.md in Zinc's repo (zerebos/zinc, main). Edit it there, not here. -->\n\n# Writing Zinc's interface\n\nThe docs follow [writing.md](writing.md). See [State](#state).\n");
        const writing = await readFile(join(to.guidesDir, writingGuides.writing), "utf8");
        expect(writing).toStartWith("<!-- Synced from docs/writing.md in Zinc's repo (zerebos/zinc, main). Edit it there, not here. -->\n\n# Writing docs\n");
    });

    test("writes nothing when the reference has a format it doesn't know", async () => {
        const to = await targets();
        expect(await failure(syncZinc(sources(r => r.format = 2), to))).toMatch(/format 2/);
        expect(existsSync(to.dataDir)).toBeFalse();
    });
});

describe("readCheckout", () => {
    async function fakeCheckout(referenceDir = checkoutFiles.referenceDir) {
        const repo = await tempDir();
        await writeFile(join(repo, checkoutFiles.changelog), fakeChangelog);
        await mkdir(join(repo, referenceDir), {recursive: true});
        await writeFile(join(repo, referenceDir, checkoutFiles.reference), crlf(fakeReference()));
        await writeFile(join(repo, referenceDir, checkoutFiles.schema), crlf(fakeSchema()));
        await mkdir(join(repo, checkoutFiles.guidesDir));
        await writeFile(join(repo, checkoutFiles.guidesDir, writingGuides.uxWriting), fakeGuides().uxWriting);
        await writeFile(join(repo, checkoutFiles.guidesDir, writingGuides.writing), fakeGuides().writing);
        return repo;
    }

    test("reads the export from dist/reference", async () => {
        const read = await readCheckout(await fakeCheckout());
        expect(read.changelog).toBe(fakeChangelog);
        expect((JSON.parse(read.reference) as ZincReference).zinc.version).toBe("0.1.0-dev+abc1234");
        expect(read.guides).toEqual(fakeGuides());
    });

    test("reads the export from another folder when it's given", async () => {
        const repo = await fakeCheckout("downloads");
        const {schema} = await readCheckout(repo, join(repo, "downloads"));
        expect((JSON.parse(schema) as {$id: string;}).$id).toBe(fakeSchema().$id);
    });

    test("says how to make the export when it's missing", async () => {
        const repo = await fakeCheckout();
        await rm(join(repo, checkoutFiles.referenceDir), {recursive: true});
        expect(await failure(readCheckout(repo))).toMatch(/Can't read .*zinc-reference\.json\. Run `dotnet run scripts\/dev\/export-reference\.cs`/);
    });
});

describe("readRelease", () => {
    const api = "https://api.github.com/repos/zerebos/zinc/releases";
    const assets = "https://github.com/zerebos/zinc/releases/download/v0.2.0";

    function apiRelease(tag: string, names = [...stageDownloads(releaseStage(tag)), checkoutFiles.reference, checkoutFiles.schema]) {
        return {
            tag_name: tag,
            html_url: `https://github.com/zerebos/zinc/releases/tag/${tag}`,
            assets: names.map(name => ({name, browser_download_url: `https://github.com/zerebos/zinc/releases/download/${tag}/${name}`})),
        };
    }

    /** Serves each URL's body (a `Response` as is, a string as text, and anything else as JSON), and 404 for the rest */
    function fakeFetch(routes: Record<string, unknown>) {
        const calls: Array<{url: string; headers: Record<string, string>;}> = [];
        const respond = (url: string) => {
            if (!(url in routes)) {
                return new Response("Not Found", {status: 404, statusText: "Not Found"});
            }

            const body = routes[url];
            return body instanceof Response ? body : new Response(typeof body === "string" ? body : JSON.stringify(body));
        };
        const fetch = (url: string, init?: RequestInit) => {
            calls.push({url, headers: {...init?.headers as Record<string, string>}});
            return Promise.resolve(respond(url));
        };
        return {fetch, calls};
    }

    function releaseRoutes(tag: string, apiUrl: string) {
        return {
            [apiUrl]: apiRelease(tag),
            [`https://raw.githubusercontent.com/zerebos/zinc/${tag}/CHANGELOG.md`]: fakeChangelog,
            [`https://github.com/zerebos/zinc/releases/download/${tag}/zinc-reference.json`]: crlf(fakeReference()),
            [`https://github.com/zerebos/zinc/releases/download/${tag}/config.schema.json`]: crlf(fakeSchema()),
            "https://raw.githubusercontent.com/zerebos/zinc/main/docs/ux-writing.md": fakeGuides().uxWriting,
            "https://raw.githubusercontent.com/zerebos/zinc/main/docs/writing.md": fakeGuides().writing,
        };
    }

    test("reads the newest stable release, with the changelog at its tag", async () => {
        const {fetch, calls} = fakeFetch(releaseRoutes("v0.2.0", `${api}/latest`));
        const release = await readRelease({fetch});

        expect(release.tag).toBe("v0.2.0");
        expect(release.url).toBe("https://github.com/zerebos/zinc/releases/tag/v0.2.0");
        expect(release.sources.changelog).toBe(fakeChangelog);
        expect((JSON.parse(release.sources.schema) as {$id: string;}).$id).toBe(fakeSchema().$id);
        expect(calls.map(c => c.url)).toEqual([
            `${api}/latest`,
            "https://raw.githubusercontent.com/zerebos/zinc/v0.2.0/CHANGELOG.md",
            `${assets}/zinc-reference.json`,
            `${assets}/config.schema.json`,
            "https://raw.githubusercontent.com/zerebos/zinc/main/docs/ux-writing.md",
            "https://raw.githubusercontent.com/zerebos/zinc/main/docs/writing.md",
        ]);
        expect(release.sources.guides).toEqual(fakeGuides());
    });

    test("reads a pre-release by its tag", async () => {
        const {fetch, calls} = fakeFetch(releaseRoutes("v0.1.0-pre.1", `${api}/tags/v0.1.0-pre.1`));
        const release = await readRelease({tag: "v0.1.0-pre.1", fetch});

        expect(release.tag).toBe("v0.1.0-pre.1");
        expect(calls[1]?.url).toBe("https://raw.githubusercontent.com/zerebos/zinc/v0.1.0-pre.1/CHANGELOG.md");
        expect(calls.slice(4).map(c => c.url)).toEqual([
            "https://raw.githubusercontent.com/zerebos/zinc/main/docs/ux-writing.md",
            "https://raw.githubusercontent.com/zerebos/zinc/main/docs/writing.md",
        ]);
    });

    test("sends the token to the API only", async () => {
        const {fetch, calls} = fakeFetch(releaseRoutes("v0.2.0", `${api}/latest`));
        await readRelease({fetch, token: "secret"});

        expect(calls[0]?.headers.Authorization).toBe("Bearer secret");
        expect(calls.slice(1).map(c => c.headers.Authorization)).toEqual([undefined, undefined, undefined, undefined, undefined]);
    });

    test("says when there's no stable release yet", async () => {
        const {fetch} = fakeFetch({});
        expect(await failure(readRelease({fetch}))).toBe("Zinc has no stable release yet. Pass a tag to sync a pre-release.");
    });

    test("says when no release has the tag", async () => {
        const {fetch} = fakeFetch({});
        expect(await failure(readRelease({tag: "v9", fetch}))).toMatch(/^Zinc has no release tagged v9\. Check the tag on https:\/\/github\.com\/zerebos\/zinc\/releases\.$/);
    });

    test("says which file the release doesn't have", async () => {
        const {fetch, calls} = fakeFetch({[`${api}/latest`]: apiRelease("v0.2.0", [...stageDownloads("stable"), checkoutFiles.reference])});
        expect(await failure(readRelease({fetch}))).toMatch(/^Zinc's release v0\.2\.0 has no config\.schema\.json attached\./);
        expect(calls).toHaveLength(1);
    });

    test("needs a stable release's ARM64 downloads", async () => {
        const x64Only = [downloadFiles.setup, downloadFiles.portable, checkoutFiles.reference, checkoutFiles.schema];
        const {fetch, calls} = fakeFetch({[`${api}/latest`]: apiRelease("v0.2.0", x64Only)});
        expect(await failure(readRelease({fetch}))).toMatch(/^Zinc's release v0\.2\.0 has no Zinc-win-arm64-Setup\.exe attached\./);
        expect(calls).toHaveLength(1);
    });

    test("needs only the x64 downloads from a pre-release", async () => {
        const routes: Record<string, unknown> = releaseRoutes("v0.1.0-pre.1", `${api}/tags/v0.1.0-pre.1`);
        const x64Only = [downloadFiles.setup, downloadFiles.portable, checkoutFiles.reference, checkoutFiles.schema];
        routes[`${api}/tags/v0.1.0-pre.1`] = apiRelease("v0.1.0-pre.1", x64Only);
        expect((await readRelease({tag: "v0.1.0-pre.1", fetch: fakeFetch(routes).fetch})).tag).toBe("v0.1.0-pre.1");

        routes[`${api}/tags/v0.1.0-pre.1`] = apiRelease("v0.1.0-pre.1", [downloadFiles.setup, checkoutFiles.reference, checkoutFiles.schema]);
        expect(await failure(readRelease({tag: "v0.1.0-pre.1", fetch: fakeFetch(routes).fetch}))).toMatch(/has no Zinc-win-Portable\.zip attached\./);
    });

    test("names the request that failed and its status", async () => {
        const routes: Record<string, unknown> = releaseRoutes("v0.2.0", `${api}/latest`);
        routes[`${assets}/config.schema.json`] = new Response("", {status: 502, statusText: "Bad Gateway"});
        expect(await failure(readRelease({fetch: fakeFetch(routes).fetch}))).toBe(`GitHub answered 502 Bad Gateway for ${assets}/config.schema.json. Try again later.`);

        const limited = {[`${api}/latest`]: new Response("", {status: 403, statusText: "Forbidden"})};
        expect(await failure(readRelease({fetch: fakeFetch(limited).fetch}))).toMatch(/403 Forbidden .*set GITHUB_TOKEN/);
    });

    test("names a host it can't reach", async () => {
        const fetch = () => Promise.reject(new Error("getaddrinfo ENOTFOUND"));
        expect(await failure(readRelease({fetch}))).toBe(`Can't reach ${api}/latest: getaddrinfo ENOTFOUND`);
    });
});

describe("guideFileText", () => {
    test.each([
        ["a link to the other guide", "[writing.md](writing.md)", "[writing.md](writing.md)"],
        ["a link to a heading in the other guide", "[x](ux-writing.md#punctuation)", "[x](ux-writing.md#punctuation)"],
        ["a link within the page", "[State](#state)", "[State](#state)"],
        ["a web address", "[site](https://zincterminal.dev/docs)", "[site](https://zincterminal.dev/docs)"],
        ["a file beside the guides", "[development.md](development.md#code-style)", "[development.md](https://github.com/zerebos/zinc/blob/main/docs/development.md#code-style)"],
        ["a file at the repo's root", "[CONTRIBUTING.md](../CONTRIBUTING.md)", "[CONTRIBUTING.md](https://github.com/zerebos/zinc/blob/main/CONTRIBUTING.md)"],
        ["a reference definition", "[dev]: development.md", "[dev]: https://github.com/zerebos/zinc/blob/main/docs/development.md"],
    ])("leaves or rewrites %s", (_, link, expected) => {
        expect(guideFileText("writing.md", link)).toEndWith(`\n\n${expected}`);
    });

    test("keeps the committed guides as the sync writes them", async () => {
        for (const name of Object.values(writingGuides)) {
            const committed = await readFile(join(root, "brand/writing", name), "utf8");
            expect(committed).toStartWith(`<!-- Synced from docs/${name} in Zinc's repo (zerebos/zinc, main). Edit it there, not here. -->\n\n`);
        }
    });
});

describe("the guard", () => {
    test("finds the name in our text, in any case and spacing", () => {
        const notice: Notice = {name: "ConPTY", version: "1", use: "Runs console programs (from windows  Terminal)", license: "MIT", url: "https://github.com/microsoft/terminal", licenseText: "Windows Terminal"};
        expect(findBannedNames(noticeTexts([notice])).map(t => t.where)).toEqual(["ConPTY use"]);
    });

    test("checks changelog notes, groups, items and nested items", () => {
        const entry: ChangelogEntry = {version: "1", date: "2026-01-01", notes: ["Windows Terminal"], groups: [{name: "Windows Terminal", items: [{text: "Windows Terminal", children: ["Windows Terminal"]}]}]};
        expect(findBannedNames(changelogTexts([entry]))).toHaveLength(4);
    });

    test("skips the schema's ids, references and patterns", () => {
        const schema = {$id: "windows terminal", $ref: "windows terminal", pattern: "windows terminal", enum: ["windows terminal"]};
        expect(findBannedNames(schemaTexts(schema)).map(t => t.where)).toEqual(["schema.enum[0]"]);
    });

    test.each([
        ["Plain text", false],
        ["One `code` and ``Win+` `` and `more`", false],
        ["The quick terminal (Win+`) in `Settings > Quick terminal`.", true],
        ["A lone ` backtick", true],
        ["``unclosed double` ", true],
    ])("hasUnclosedCode(%j) is %p", (text, unclosed) => {
        expect(hasUnclosedCode(text)).toBe(unclosed);
    });

    test("passes on the committed files", async () => {
        const changelog = await readJson<ChangelogEntry[]>(join(generated, outputs.changelog));
        const notices = await readJson<Notice[]>(join(generated, outputs.notices));
        const settings = await readJson<SettingsCatalog>(join(generated, outputs.settings));
        const actions = await readJson<ActionsFile>(join(generated, outputs.actions));
        const schema = await readJson<unknown>(servedSchema);
        const texts = [...changelogTexts(changelog), ...noticeTexts(notices), ...settingsTexts(settings), ...actionTexts(actions), ...schemaTexts(schema)];
        expect(findBannedNames(texts)).toEqual([]);
        expect(changelogTexts(changelog).filter(t => hasUnclosedCode(t.text)).map(t => t.where)).toEqual([]);
    });
});
