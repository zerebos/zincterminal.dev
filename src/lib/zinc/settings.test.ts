import {describe, expect, test} from "bun:test";
import {byTable, choiceRows, codeSpans, defaultText, exampleText, kindText, matchesSetting, perProfileText, plainText, rangeText, sameValuesAs, settingSearchText, settingsPath, tableOf} from "./settings";
import type {Setting} from "./types";


const setting = (key: string, more: Partial<Setting> = {}): Setting => ({section: "appearance", group: "Font", key, label: key, description: "", kind: "toggle", default: false, choices: [], unit: null, minimum: 0, maximum: null, step: 1, placeholder: null, nullLabel: null, numbersAsNumbers: false, example: null, defaultText: null, profileOverridable: false, ...more});

describe("config reference search", () => {
    test("combines page names, aliases, TOML values, and option text", () => {
        const item = setting("window.save-state", {
            searchTerms: "restore session",
            choices: [{label: "Reopen windows", value: "always", detail: "Restores workspaces."}],
        });
        const text = settingSearchText(item, ["General", "Startup and exit"]).toLowerCase();
        expect(matchesSetting(text, ["session", "general", "reopen"])).toBe(true);
        expect(matchesSetting(text, ["always", "workspaces"])).toBe(true);
        expect(matchesSetting(text, ["session", "clipboard"])).toBe(false);
        expect(matchesSetting(text, [])).toBe(true);
    });

    test("older exports have no search terms", () => {
        expect(settingSearchText(setting("font.size"), ["Font"]).trim()).toBe("Font");
    });
});

describe("tableOf", () => {
    test.each([
        ["font.size", "font"],
        ["quick-terminal.size", "quick-terminal"],
        ["command", "command"],
    ])("%s is in [%s]", (key, table) => {
        expect(tableOf(key)).toBe(table);
    });
});

describe("byTable", () => {
    const settings = [setting("window.backdrop"), setting("font.size"), setting("font.weight")];

    test("groups settings in the listed order, keeping the catalog's order inside each", () => {
        const tables = byTable(settings, [{table: "font"}, {table: "window"}]);
        expect(tables.map(t => [t.table, t.settings.map(s => s.key)])).toEqual([
            ["font", ["font.size", "font.weight"]],
            ["window", ["window.backdrop"]],
        ]);
    });

    test("throws on a table that isn't listed", () => {
        expect(() => byTable(settings, [{table: "font"}])).toThrow(/no title for \[window\]/);
    });

    test("throws on a listed table with no settings", () => {
        expect(() => byTable(settings, [{table: "font"}, {table: "window"}, {table: "debug"}])).toThrow(/\[debug\] has no settings/);
    });
});

describe("kindText and rangeText", () => {
    test.each<[Partial<Setting>, string, string]>([
        [{kind: "toggle"}, "On or off", ""],
        [{kind: "color", choices: [{label: "Subtle", value: "subtle", detail: null}]}, "Choice or color", ""],
        [{kind: "text", numbersAsNumbers: true}, "Number or text", ""],
        [{kind: "number", minimum: 4, maximum: 72, step: 0.5, unit: "pt"}, "Number", "4 to 72 pt, in steps of 0.5"],
        [{kind: "number", minimum: 1, maximum: 50, unit: "%"}, "Number", "1 to 50%"],
        [{kind: "number", minimum: 0, maximum: 100000, step: 1000}, "Number", "0 to 100,000, in steps of 1,000"],
        [{kind: "number", minimum: 0, maximum: null}, "Number", "0 or more"],
    ])("%o", (more, kind, range) => {
        expect(kindText(setting("a.b", more))).toBe(kind);
        expect(rangeText(setting("a.b", more))).toBe(range);
    });
});

describe("defaultText", () => {
    test.each<[Partial<Setting>, ReturnType<typeof defaultText>]>([
        [{default: "normal"}, {code: "\"normal\""}],
        [{default: 10.5}, {code: "10.5"}],
        [{default: true}, {code: "true"}],
        [{default: null, choices: [{label: "Automatic", value: null, detail: null}]}, {words: "Automatic"}],
        [{default: null, kind: "color", nullLabel: "Use Zinc's green", placeholder: "Zinc's green"}, {words: "Zinc's green"}],
        [{default: null, kind: "color", nullLabel: "Use the terminal's background"}, {words: "The terminal's background"}],
        [{default: null, kind: "color", placeholder: "Same as the text"}, {words: "Same as the text"}],
        [{default: null, kind: "color"}, {words: "The scheme's"}],
        [{default: null, kind: "text", placeholder: "50%"}, {code: "\"50%\""}],
        [{default: null, kind: "text", placeholder: "0", numbersAsNumbers: true}, {code: "0"}],
        [{default: null, kind: "text", placeholder: "Symbols Nerd Font", example: "Symbols Nerd Font"}, {words: "Not set"}],
        [{default: null, kind: "text"}, {words: "Not set"}],
        [{default: null, kind: "scheme", defaultText: "Lit Cell"}, {words: "Lit Cell"}],
        [{default: null, kind: "text", placeholder: "~", defaultText: "Your home folder"}, {words: "Your home folder"}],
        [{default: 10, kind: "text", defaultText: "10 seconds"}, {words: "10 seconds"}],
    ])("%o", (more, text) => {
        expect(defaultText(setting("a.b", more))).toEqual(text);
    });
});

describe("exampleText", () => {
    test.each<[Partial<Setting>, string]>([
        [{kind: "text", placeholder: "Symbols Nerd Font, Noto Sans JP", example: "Symbols Nerd Font, Noto Sans JP"}, "\"Symbols Nerd Font, Noto Sans JP\""],
        [{kind: "text", placeholder: "4", example: "4", numbersAsNumbers: true}, "4"],
        [{kind: "text", placeholder: "50%"}, ""],
        [{kind: "color", placeholder: "Zinc's grey"}, ""],
        [{kind: "text"}, ""],
    ])("%o", (more, example) => {
        expect(exampleText(setting("a.b", more))).toBe(example);
    });
});

describe("perProfileText", () => {
    test("says where a profile sets the table's settings when they're all per profile", () => {
        expect(perProfileText("font", [setting("font.size", {profileOverridable: true}), setting("font.family", {profileOverridable: true})])).toBe("To override these settings for a single profile, use `[profile.<id>.font]`.");
    });

    test("says nothing when none are", () => {
        expect(perProfileText("window", [setting("window.backdrop")])).toBe("");
    });

    test("throws when only some are", () => {
        expect(() => perProfileText("font", [setting("font.size", {profileOverridable: true}), setting("font.family")])).toThrow(/Only some of \[font\]'s settings are per profile/);
    });
});

describe("settingsPath, sameValuesAs and choiceRows", () => {
    test("names the section and group", () => {
        expect(settingsPath(setting("font.size"), [{id: "appearance", title: "Appearance"}])).toEqual(["Settings", "Appearance", "Font"]);
    });

    test("points repeated choices at the first setting with them", () => {
        const choices = [{label: "On", value: "on", detail: null}];
        const same = sameValuesAs([setting("a.one", {choices}), setting("a.two"), setting("a.three", {choices})]);
        expect([...same]).toEqual([["a.three", "a.one"]]);
    });

    test("marks the default, keeps the choice that writes nothing, and adds a custom color", () => {
        const rows = choiceRows(setting("colors.x", {kind: "color", default: null, choices: [{label: "Subtle", value: "subtle", detail: "Quiet"}, {label: "Standard", value: null, detail: null}]}), "Custom color");
        expect(rows).toEqual([
            {value: "\"subtle\"", label: "Subtle", detail: "Quiet", isDefault: false},
            {value: null, label: "Standard", detail: "", isDefault: true},
            {value: "\"#rrggbb\"", label: "Custom color", detail: "", isDefault: false},
        ]);
    });
});

describe("codeSpans and plainText", () => {
    const code = (text: string) => ({text, isCode: true});
    const plain = (text: string) => ({text, isCode: false});

    test.each([
        ["No code here.", [plain("No code here.")]],
        ["Like `45s` or `2m`.", [plain("Like "), code("45s"), plain(" or "), code("2m"), plain(".")]],
        ["`~` first", [code("~"), plain(" first")]],
        ["Press Win+` to open it.", [plain("Press Win+` to open it.")]],
        ["Write `none`, or Win+`.", [plain("Write "), code("none"), plain(", or Win+`.")]],
        ["Empty `` pair", [plain("Empty "), plain(" pair")]],
        ["", []],
    ])("splits %j", (text, parts) => {
        expect(codeSpans(text)).toEqual(parts);
    });

    test("plainText drops the backticks of code spans only", () => {
        expect(plainText("Reads `~/.ssh/config`, Win+`")).toBe("Reads ~/.ssh/config, Win+`");
    });
});
