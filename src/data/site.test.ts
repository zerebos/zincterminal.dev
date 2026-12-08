import {expect, test} from "bun:test";
import {downloadLinks} from "../lib/zinc/release";
import {links, release} from "./site";


test("the download links are the synced release's files", () => {
    expect(links).toMatchObject({...downloadLinks(release.version)});
});
