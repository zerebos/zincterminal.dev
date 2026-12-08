import {describe, expect, test} from "bun:test";
import {downloadLinks, releaseStage, stageDownloads, type ReleaseStage} from "./release";


test.each<[string, ReleaseStage]>([
    ["0.1.0-dev.428", "alpha"],
    ["0.1.0-pre.1", "alpha"],
    ["v0.1.0-pre.1", "alpha"],
    ["0.1.0", "stable"],
    ["v0.1.0", "stable"],
    ["1.2.3", "stable"],
])("%s is %s", (version, stage) => {
    expect(releaseStage(version)).toBe(stage);
});

describe("downloadLinks", () => {
    const files = "https://github.com/zerebos/zinc/releases/download";

    test("links a pre-release's x64 files, with no ARM64 ones", () => {
        expect(downloadLinks("0.1.0-pre.1")).toEqual({
            download: `${files}/v0.1.0-pre.1/Zinc-win-Setup.exe`,
            downloadPortable: `${files}/v0.1.0-pre.1/Zinc-win-Portable.zip`,
            downloadArm64: null,
            downloadArm64Portable: null,
        });
    });

    test("links a stable release's ARM64 files too", () => {
        expect(downloadLinks("0.1.0")).toEqual({
            download: `${files}/v0.1.0/Zinc-win-Setup.exe`,
            downloadPortable: `${files}/v0.1.0/Zinc-win-Portable.zip`,
            downloadArm64: `${files}/v0.1.0/Zinc-win-arm64-Setup.exe`,
            downloadArm64Portable: `${files}/v0.1.0/Zinc-win-arm64-Portable.zip`,
        });
    });
});

test("only stable releases have ARM64 files", () => {
    expect(stageDownloads("alpha")).toEqual(["Zinc-win-Setup.exe", "Zinc-win-Portable.zip"]);
    expect(stageDownloads("stable")).toEqual(["Zinc-win-Setup.exe", "Zinc-win-Portable.zip", "Zinc-win-arm64-Setup.exe", "Zinc-win-arm64-Portable.zip"]);
});
