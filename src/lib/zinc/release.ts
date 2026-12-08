// Where Zinc's releases are on GitHub, and the files each one has for people to download.
// The pages and the sync both use this module, so it imports nothing that only runs in one of them.

/** The GitHub repo that Zinc's releases are in */
export const releaseRepo = "zerebos/zinc";

/** The installers and portable zips attached to each release */
export const downloadFiles = {
    setup: "Zinc-win-Setup.exe",
    portable: "Zinc-win-Portable.zip",
    arm64Setup: "Zinc-win-arm64-Setup.exe",
    arm64Portable: "Zinc-win-arm64-Portable.zip",
};

export interface DownloadLinks {
    download: string;
    downloadPortable: string;
    downloadArm64: string;
    downloadArm64Portable: string;
}

/** Returns the links to the download files of the release tagged `v<version>` */
export function downloadLinks(version: string): DownloadLinks {
    const file = (name: string) => `https://github.com/${releaseRepo}/releases/download/v${version}/${name}`;
    return {
        download: file(downloadFiles.setup),
        downloadPortable: file(downloadFiles.portable),
        downloadArm64: file(downloadFiles.arm64Setup),
        downloadArm64Portable: file(downloadFiles.arm64Portable),
    };
}
