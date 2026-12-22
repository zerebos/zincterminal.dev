// How to install Lit Cell in each terminal, from the reference's `T` array
import {links} from "./site";

export interface InstallStep {
    text: string;

    /** A snippet to copy, and the file or context it belongs in */
    code?: string;
    file?: string;
}

export interface Terminal {
    id: string;
    name: string;

    /** The steps for a variant, given its file name (lit-cell or lit-cell-light) and its title */
    steps: (file: string, title: string) => InstallStep[];
    link: {href: string, text: string;};
}

const folder = (name: string) => ({href: `${links.litCellRepo}/tree/main/${name}`, text: `Open the ${name} folder on GitHub`});

export const terminals: Terminal[] = [
    {
        id: "ghostty",
        name: "Ghostty",
        steps: (n, t) => [
            {text: `If "${t}" is already in your theme list, select it there. Otherwise, run this from the Lit Cell repository to copy the theme into Ghostty's themes folder.`, code: `cp ghostty/${n} ~/.config/ghostty/themes/`, file: "shell"},
            {text: "For the copy you installed, add this line to your Ghostty config.", code: `theme = ${n}`, file: "config"}
        ],
        link: folder("ghostty")
    },
    {
        id: "wt",
        name: "Windows Terminal",
        steps: (n, t) => [
            {text: `Add the contents of windows-terminal/${n}.json to the "schemes" array in settings.json. Then add this line to the profile you want to use.`, code: `"colorScheme": "${t}"`, file: "settings.json"}
        ],
        link: folder("windows-terminal")
    },
    {
        id: "iterm2",
        name: "iTerm2",
        steps: n => [{text: `Settings > Profiles > Colors > Color Presets > Import, then choose iterm2/${n}.itermcolors.`}],
        link: folder("iterm2")
    },
    {
        id: "kitty",
        name: "kitty",
        steps: n => [{text: `Copy kitty/${n}.conf into the same folder as kitty.conf. Add this line to kitty.conf.`, code: `include ${n}.conf`, file: "kitty.conf"}],
        link: folder("kitty")
    },
    {
        id: "wezterm",
        name: "WezTerm",
        steps: n => [{text: `Copy wezterm/${n}.toml to ~/.config/wezterm/colors/ and select it in wezterm.lua.`, code: `config.color_scheme = "${n}"`, file: "wezterm.lua"}],
        link: folder("wezterm")
    },
    {
        id: "alacritty",
        name: "Alacritty",
        steps: n => [{text: "Add the path to the theme file to your imports under [general].", code: `[general]\nimport = ["/path/to/alacritty/${n}.toml"]`, file: "alacritty.toml"}],
        link: folder("alacritty")
    },
    {
        id: "foot",
        name: "foot",
        steps: n => [{text: "Add the path to the theme file under [main].", code: `[main]\ninclude=/path/to/foot/${n}.ini`, file: "foot.ini"}],
        link: folder("foot")
    },
    {
        id: "konsole",
        name: "Konsole",
        steps: (n, t) => [
            {text: "From the Lit Cell repository, copy the scheme into Konsole's color scheme folder.", code: `cp konsole/${n}.colorscheme ~/.local/share/konsole/`, file: "shell"},
            {text: `Choose "${t}" in your profile's appearance settings.`}
        ],
        link: folder("konsole")
    },
    {
        id: "vscode",
        name: "VS Code",
        steps: n => [{text: `Merge vscode/${n}.json into your user settings.json. It colors the integrated terminal.`}],
        link: folder("vscode")
    },
    {
        id: "zinc",
        name: "Zinc",
        steps: (_, t) => [{text: `Open Settings > Appearance > Colors and choose ${t} under Color scheme.`}],
        link: {href: "/", text: "Meet Zinc"}
    },
    {
        id: "more",
        name: "30+ more",
        steps: (_, t) => [{text: `For PuTTY, Termux, Rio, Tilda, and more, open your terminal's folder in iTerm2-Color-Schemes and look for ${t}.`}],
        link: {href: links.iterm2Schemes, text: "Open iTerm2-Color-Schemes"}
    }
];
