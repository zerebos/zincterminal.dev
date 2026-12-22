// The config reference's tables, in page order, with the title and line that open each one. Zinc's
// catalog has nothing per table, so these are ours. A table Zinc adds stops the build until it's here.
// The page adds the sentence about profiles to tables whose settings are per profile.

export interface ConfigTable {

    /** Its name in config.toml, such as `font` for `[font]` */
    table: string;
    title: string;

    /** Short introduction, as Markdown */
    about: string;
}

/** The profile fields' table, which the page shows after `[discover]` */
export const profileTable: ConfigTable & {id: string;} = {
    table: "profile.<id>",
    id: "profile",
    title: "Profiles",
    about: "Use `[profile.<id>]` to create a profile or customize one Zinc found. You can also override any setting marked \"Per profile\".",
};

/** Top-level keys and tables grouped at the start of the reference */
export const topLevelTable: ConfigTable & {id: string;} = {
    table: "",
    id: "top-level",
    title: "Top level",
    about: "Put `include`, `default-profile`, and `profile-order` before the first section in `config.toml`. Use separate sections for `[environment]` and `[keys]`.",
};

export const configTables: ConfigTable[] = [
    {table: "font", title: "Font", about: "Font family, size, weight, line height, and fallback fonts."},
    {table: "colors", title: "Colors", about: "Choose a color scheme or override individual colors."},
    {table: "terminal", title: "Terminal", about: "Cursor appearance, scrollback, shell integration, mouse behavior, and clipboard access."},
    {table: "shaders", title: "Shaders", about: "Choose which shaders to apply and when to animate them."},
    {table: "window", title: "Window", about: "Window appearance and behavior, workspace layout, panes, and tabs. These settings apply to all profiles."},
    {table: "notify", title: "Notifications", about: "Choose how Zinc notifies you when a long command finishes or a program requests a notification."},
    {table: "quick-terminal", title: "Quick terminal", about: "Set a shortcut for the quick terminal and choose where it appears and when it hides."},
    {table: "discover", title: "Finding shells", about: "Choose which shells Zinc looks for when creating profiles. Visual Studio developer shells are off by default."},
    {table: "cli", title: "Command line", about: "Allow `zn` to control Zinc and choose whether to add it to your `PATH`."},
    {table: "updates", title: "Updates", about: "Choose whether Zinc checks for updates automatically."},
    {table: "debug", title: "Troubleshooting", about: "Turn on the debug log to help track down a problem."}
];
