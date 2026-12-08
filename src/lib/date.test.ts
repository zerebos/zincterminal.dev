import {describe, expect, test} from "bun:test";
import {formatDate, formatDay} from "./date";


describe("formatDay", () => {
    test("leaves out the year it's given", () => {
        expect(formatDay("2026-10-15", 2026)).toBe("15 Oct");
        expect(formatDay("2026-01-03", 2026)).toBe("3 Jan");
    });

    test("adds any other year, across a year boundary", () => {
        expect(formatDay("2025-12-31", 2026)).toBe("31 Dec 2025");
        expect(formatDay("2027-01-01", 2026)).toBe("1 Jan 2027");
    });

    test("reads the date in UTC, so the first of a month stays in its own year", () => {
        expect(formatDay("2026-01-01", 2025)).toBe("1 Jan 2026");
    });
});

test("formatDate always has the year", () => {
    expect(formatDate("2026-10-15")).toBe("15 Oct 2026");
});
