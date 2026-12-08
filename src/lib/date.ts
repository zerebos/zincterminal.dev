const long = new Intl.DateTimeFormat("en-GB", {day: "numeric", month: "short", year: "numeric", timeZone: "UTC"});
const short = new Intl.DateTimeFormat("en-GB", {day: "numeric", month: "short", timeZone: "UTC"});

/** `2026-10-15` as "15 Oct 2026" */
export const formatDate = (iso: string) => long.format(new Date(iso));

/** `2026-10-15` as "15 Oct" when `year` is 2026, and as "15 Oct 2026" in any other year */
export function formatDay(iso: string, year: number) {
    const date = new Date(iso);
    return (date.getUTCFullYear() === year ? short : long).format(date);
}
