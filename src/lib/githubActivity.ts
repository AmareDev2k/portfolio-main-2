import snapshot from "../data/github-activity.json";

type ActiveDates = Record<string, number[]>;
export type Activity = { asOf: string; years: Record<string, ActiveDates> };
export const savedActivity: Activity = snapshot;
export const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const months = Array.from({ length: 12 }, (_, month) =>
  new Date(Date.UTC(2000, month, 1)).toLocaleString("en", { month: "long", timeZone: "UTC" })
);

export async function fetchActivity(username: string, signal: AbortSignal): Promise<Activity> {
  const url = "https://github-contributions-api.jogruber.de/v4/" + encodeURIComponent(username);
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error("Activity request failed");
  const { contributions, total } = await response.json();
  const years: Activity["years"] = {};
  for (const year of Object.keys(total)) {
    if (!/^\d{4}$/.test(year)) throw new Error("Invalid activity year");
    years[year] = {};
  }
  if (!Object.keys(years).length || !Array.isArray(contributions) || !contributions.length) {
    throw new Error("Missing contribution history");
  }
  for (const { date, count, level } of contributions) {
    const year = date.slice(0, 4);
    if (!years[year] || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isInteger(count) || count < 0 || !Number.isInteger(level) || level < 0 || level > 4) {
      throw new Error("Invalid contribution day");
    }
    if (count > 0) years[year][date] = [count, level];
  }
  for (const [year, dates] of Object.entries(years)) {
    if (Object.values(dates).reduce((sum, [count]) => sum + count, 0) !== total[year]) {
      throw new Error("Incomplete contribution history");
    }
  }
  return { asOf: new Date().toISOString().slice(0, 10), years };
}

export function calendarYear(year: number, dates: ActiveDates, asOf: string) {
  const first = Date.UTC(year, 0, 1);
  const offset = new Date(first).getUTCDay();
  const days = [];
  let total = 0, active = 0, streak = 0, longest = 0;
  for (let time = first; time < Date.UTC(year + 1, 0, 1); time += 86_400_000) {
    const date = new Date(time);
    const iso = date.toISOString().slice(0, 10);
    const [count, level] = dates[iso] ?? [0, 0];
    const index = days.length;
    days.push({ iso, count, level, index, month: date.getUTCMonth(), weekday: date.getUTCDay(),
      number: date.getUTCDate(), week: Math.floor((offset + index) / 7), future: iso > asOf });
    if (iso > asOf) continue;
    total += count;
    if (count) active++;
    streak = count ? streak + 1 : 0;
    longest = Math.max(longest, streak);
  }
  return { days, total, active, longest };
}
