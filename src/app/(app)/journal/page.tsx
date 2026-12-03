import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/user";
import { toDateKey } from "@/lib/dates";
import { listEntries } from "@/lib/journal";
import {
  MOODS,
  addMonths,
  excerpt,
  monthGrid,
  monthKeyOf,
  parseMonthKey,
} from "@/lib/journal-rules";

export const metadata: Metadata = { title: "Journal" };

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function monthTitle(monthKey: string) {
  const { year, month } = parseMonthKey(monthKey)!;
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
}

function dayTitle(dateKey: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${dateKey}T00:00:00Z`));
}

export default async function JournalPage({ searchParams }: PageProps<"/journal">) {
  const user = await getCurrentUser();
  const today = toDateKey(new Date(), user.timeZone);
  const requested = (await searchParams).month;
  const month =
    typeof requested === "string" && parseMonthKey(requested) ? requested : monthKeyOf(today);

  const weeks = monthGrid(month);
  const days = weeks.flat().filter((d): d is string => d !== null);
  const entries = await listEntries(days[0], days[days.length - 1]);
  const byDate = new Map(entries.map((e) => [e.entryDate, e]));
  const moodLabel = new Map<string, string>(MOODS.map((m) => [m.value, m.label]));

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <h1 className="font-serif text-4xl">{monthTitle(month)}</h1>
        <div className="flex gap-4 whitespace-nowrap text-sm">
          <Link href={`/journal?month=${addMonths(month, -1)}`} className="text-muted hover:text-foreground">
            ← Previous
          </Link>
          {month !== monthKeyOf(today) && (
            <Link href="/journal" className="text-muted hover:text-foreground">
              This month
            </Link>
          )}
          <Link href={`/journal?month=${addMonths(month, 1)}`} className="text-muted hover:text-foreground">
            Next →
          </Link>
        </div>
      </header>

      <section aria-label="Calendar" className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <div className="grid grid-cols-7 gap-1 text-center text-xs uppercase tracking-wider text-muted">
          {WEEKDAYS.map((d) => (
            <div key={d} className="pb-2">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {weeks.flat().map((day, i) => {
            if (!day) return <div key={`blank-${i}`} />;
            const has = byDate.has(day);
            const isToday = day === today;
            const isFuture = day > today;
            return (
              <Link
                key={day}
                href={`/journal/${day}`}
                aria-label={`${dayTitle(day)}${has ? ", has an entry" : ""}`}
                className={`flex h-12 flex-col sm:h-16 items-center justify-center gap-1 rounded-xl text-sm transition-colors hover:bg-background ${
                  isToday ? "ring-1 ring-accent" : ""
                } ${isFuture ? "text-muted/60" : ""}`}
              >
                {Number(day.slice(8))}
                <span className={`h-1.5 w-1.5 rounded-full ${has ? "bg-accent" : "bg-transparent"}`} />
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-label="Entries" className="flex flex-col gap-3">
        {entries.length === 0 ? (
          <p className="text-muted">
            No entries this month yet.{" "}
            {month === monthKeyOf(today) && (
              <Link href="/" className="underline underline-offset-4">
                Write today&apos;s
              </Link>
            )}
          </p>
        ) : (
          entries.map((e) => (
            <Link
              key={e.id}
              href={`/journal/${e.entryDate}`}
              className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent"
            >
              <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm uppercase tracking-widest text-muted">{dayTitle(e.entryDate)}</p>
                {e.mood && <p className="text-sm text-muted">{moodLabel.get(e.mood)}</p>}
              </div>
              {e.title && <h2 className="font-serif text-xl">{e.title}</h2>}
              {e.body.trim() && <p className="text-muted">{excerpt(e.body)}</p>}
            </Link>
          ))
        )}
      </section>
    </main>
  );
}
