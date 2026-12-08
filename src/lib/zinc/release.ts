// What the site knows about Zinc's releases on GitHub: where they are, their stage, and the files people download.
// The pages and the sync both use it, so it imports nothing that only runs in one of them.

/** The GitHub repo that Zinc's releases are in */
export const releaseRepo = "zerebos/zinc";

export type ReleaseStage = "alpha" | "stable";

/**
 * Returns `"alpha"` while the version has a pre-release part (`0.1.0-pre.1`), and `"stable"` from Zinc's first stable
 * release on. The site syncs only stable releases after that, so the stage shouldn't go back. A tag works too, because
 * only the pre-release part counts.
 */
export const releaseStage = (version: string): ReleaseStage => version.includes("-") ? "alpha" : "stable";

/** The installers and portable zips attached to each release */
export const downloadFiles = {
    setup: "Zinc-win-Setup.exe",
    portable: "Zinc-win-Portable.zip",
    arm64Setup: "Zinc-win-arm64-Setup.exe",
    arm64Portable: "Zinc-win-arm64-Portable.zip",
};

/** Returns the download files a release in `stage` has. ARM64 builds start with the first stable release. */
export const stageDownloads = (stage: ReleaseStage): string[] => stage === "stable"
    ? Object.values(downloadFiles)
    : [downloadFiles.setup, downloadFiles.portable];

export interface DownloadLinks {
    download: string;
    downloadPortable: string;

    /** `null` before the first stable release, which is the first with ARM64 builds */
    downloadArm64: string | null;
    downloadArm64Portable: string | null;
}

/** Returns the links to the download files of the release tagged `v<version>` */
export function downloadLinks(version: string): DownloadLinks {
    const file = (name: string) => `https://github.com/${releaseRepo}/releases/download/v${version}/${name}`;
    const stable = releaseStage(version) === "stable";
    return {
        download: file(downloadFiles.setup),
        downloadPortable: file(downloadFiles.portable),
        downloadArm64: stable ? file(downloadFiles.arm64Setup) : null,
        downloadArm64Portable: stable ? file(downloadFiles.arm64Portable) : null,
    };
}
