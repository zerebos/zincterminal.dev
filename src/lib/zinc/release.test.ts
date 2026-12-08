import {expect, test} from "bun:test";
import {downloadLinks} from "./release";


test("links a release's installers and portable zips", () => {
    const files = "https://github.com/zerebos/zinc/releases/download";
    expect(downloadLinks("0.1.0")).toEqual({
        download: `${files}/v0.1.0/Zinc-win-Setup.exe`,
        downloadPortable: `${files}/v0.1.0/Zinc-win-Portable.zip`,
        downloadArm64: `${files}/v0.1.0/Zinc-win-arm64-Setup.exe`,
        downloadArm64Portable: `${files}/v0.1.0/Zinc-win-arm64-Portable.zip`,
    });
});
