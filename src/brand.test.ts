// Checks that the shipped brand files in public/brand/ are exact copies of their sources in brand/,
// and that no committed image still carries a C2PA provenance block.

import {describe, expect, test} from "bun:test";
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";


const root = join(import.meta.dir, "..");

/** Each file in public/brand/ and its source in brand/ */
const shipped: Record<string, string> = {
    "app-icon-48.png": "icon/quadrant-48.png",
    "apple-touch-icon.png": "web/apple-touch-icon.png",
    "favicon.ico": "web/favicon.ico",
    "favicon.svg": "web/favicon.svg",
    "lit-cell-og.png": "social/lit-cell-og.png",
    "lockup-dark.svg": "lockups/quadrant-zinc-dark.svg",
    "lockup-light.svg": "lockups/quadrant-zinc-light.svg",
    "zinc-og.png": "social/zinc-og.png",
};

const files = (dir: string) => readdirSync(join(root, dir), {recursive: true, withFileTypes: true})
    .filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name));

describe("public/brand", () => {
    test("every shipped file has a source in brand/", () => {
        const names = readdirSync(join(root, "public/brand")).sort();
        expect(names).toEqual(Object.keys(shipped).sort());
    });

    test.each(Object.entries(shipped))("%s matches brand/%s", (name, source) => {
        const copy = readFileSync(join(root, "public/brand", name));
        const original = readFileSync(join(root, "brand", source));
        expect(copy.equals(original)).toBe(true);
    });
});

describe("C2PA", () => {
    // BRAND.md mentions C2PA by name, so only the artwork is checked
    const artwork = [...files("brand"), ...files("public/brand")].filter(path => !path.endsWith(".md"));

    test("the artwork is there to check", () => {
        expect(artwork.length).toBeGreaterThan(Object.keys(shipped).length);
    });

    test("no image carries a C2PA block", () => {
        const marked = artwork.filter(path => readFileSync(path).toString("latin1").toLowerCase().includes("c2pa"));
        expect(marked).toEqual([]);
    });
});
