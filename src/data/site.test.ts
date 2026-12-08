import {expect, test} from "bun:test";
import {release, releaseStage, type ReleaseStage} from "./site";


test.each<[string, ReleaseStage]>([
    ["0.1.0-dev.428", "alpha"],
    ["0.1.0-pre.1", "alpha"],
    ["0.1.0", "stable"],
    ["1.2.3", "stable"],
])("%s is %s", (version, stage) => {
    expect(releaseStage(version)).toBe(stage);
});

test("the release's stage comes from the synced version", () => {
    expect(release.stage).toBe(releaseStage(release.version));
});
