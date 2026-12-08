import {expect, test} from "bun:test";
import {downloadLinks, releaseStage} from "../lib/zinc/release";
import {links, release} from "./site";


test("the release's stage comes from the synced version", () => {
    expect(release.stage).toBe(releaseStage(release.version));
});

test("the download links are the synced release's files", () => {
    expect(links).toMatchObject({...downloadLinks(release.version)});
});
