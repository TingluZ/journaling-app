// Pure journal logic (no database), so it is easy to test.

export const MOODS = [
  { value: "great", label: "Great" },
  { value: "good", label: "Good" },
  { value: "okay", label: "Okay" },
  { value: "low", label: "Low" },
  { value: "rough", label: "Rough" },
] as const;

export type Mood = (typeof MOODS)[number]["value"];

export const TITLE_MAX = 200;
export const BODY_MAX = 50_000;

const DATE_KEY = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_KEY = /^(\d{4})-(\d{2})$/;

export function isMood(value: unknown): value is Mood {
  return MOODS.some((m) => m.value === value);
}

/** True for a real calendar day written as YYYY-MM-DD. */
export function isDateKey(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const m = DATE_KEY.exec(value);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.toISOString().slice(0, 10) === value;
}

/** The day `days` after (or before, if negative) a YYYY-MM-DD key. */
export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** "2026-12" from a valid month key, or null. */
export function parseMonthKey(value: unknown): { year: number; month: number } | null {
  if (typeof value !== "string") return null;
  const m = MONTH_KEY.exec(value);
  if (!m) return null;
  const month = +m[2];
  if (month < 1 || month > 12) return null;
  return { year: +m[1], month };
}

export function monthKeyOf(dateKey: string): string {
  return dateKey.slice(0, 7);
}

export function addMonths(monthKey: string, months: number): string {
  const { year, month } = parseMonthKey(monthKey)!;
  return new Date(Date.UTC(year, month - 1 + months, 1)).toISOString().slice(0, 7);
}

/**
 * The days of a month laid out in Monday-first weeks, for a calendar.
 * Days outside the month are null.
 */
export function monthGrid(monthKey: string): (string | null)[][] {
  const { year, month } = parseMonthKey(monthKey)!;
  const first = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leading = (first.getUTCDay() + 6) % 7; // Monday = 0

  const cells: (string | null)[] = Array(leading).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(`${monthKey}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7) cells.push(null);

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** First ~`max` characters of an entry, cut at a word, for previews. */
export function excerpt(body: string, max = 160): string {
  const text = body.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

export type EntryInput = {
  entryDate: string;
  title: string | null;
  body: string;
  mood: Mood | null;
};

/** Checks a submitted entry form. Returns the clean values or an error. */
export function parseEntryForm(
  form: { get(name: string): unknown },
): { ok: true; value: EntryInput } | { ok: false; error: string } {
  const entryDate = form.get("entryDate");
  if (!isDateKey(entryDate)) return { ok: false, error: "That date isn't valid." };

  const title = String(form.get("title") ?? "").trim();
  if (title.length > TITLE_MAX) {
    return { ok: false, error: `Keep the title under ${TITLE_MAX} characters.` };
  }

  const body = String(form.get("body") ?? "").replace(/\r\n/g, "\n");
  if (body.length > BODY_MAX) {
    return { ok: false, error: "This entry is too long to save." };
  }
  if (!title && !body.trim()) {
    return { ok: false, error: "Write something before saving." };
  }

  const rawMood = form.get("mood");
  const mood = rawMood ? (isMood(rawMood) ? rawMood : undefined) : null;
  if (mood === undefined) return { ok: false, error: "Pick a mood from the list." };

  return { ok: true, value: { entryDate, title: title || null, body, mood } };
}
