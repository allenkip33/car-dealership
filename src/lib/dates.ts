const format = (timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone });

/** "2027-01-17" becomes "17 Jan 2027". Exact moments are shown as the day at the dealership. */
export function formatDate(date: string | Date): string {
  const plainDay = typeof date === "string" && date.length === 10;
  return format(plainDay ? "UTC" : process.env.TIME_ZONE || undefined).format(new Date(date));
}
