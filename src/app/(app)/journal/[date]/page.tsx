import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/user";
import { toDateKey } from "@/lib/dates";
import { getEntry } from "@/lib/journal";
import { addDays, isDateKey } from "@/lib/journal-rules";
import { EntryEditor } from "../entry-editor";
import { DeleteEntryButton } from "../delete-entry-button";

function dayTitle(dateKey: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${dateKey}T00:00:00Z`));
}

export async function generateMetadata({ params }: PageProps<"/journal/[date]">): Promise<Metadata> {
  const { date } = await params;
  return { title: isDateKey(date) ? dayTitle(date) : "Journal" };
}

export default async function EntryPage({ params }: PageProps<"/journal/[date]">) {
  const { date } = await params;
  if (!isDateKey(date)) notFound();

  const user = await getCurrentUser();
  const today = toDateKey(new Date(), user.timeZone);
  if (date === today) redirect("/");

  const entry = await getEntry(date);
  const isFuture = date > today;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-3">
        <Link href={`/journal?month=${date.slice(0, 7)}`} className="text-sm text-muted hover:text-foreground">
          ← Back to calendar
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl">{dayTitle(date)}</h1>
          <div className="flex shrink-0 gap-4 whitespace-nowrap text-sm">
            <Link href={`/journal/${addDays(date, -1)}`} className="text-muted hover:text-foreground">
              ← Day before
            </Link>
            <Link href={`/journal/${addDays(date, 1)}`} className="text-muted hover:text-foreground">
              Day after →
            </Link>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <EntryEditor
          key={date}
          entryDate={date}
          initial={entry}
          placeholder={isFuture ? "Notes for this day…" : "What happened this day?"}
        />
      </section>

      {entry && (
        <div className="self-end">
          <DeleteEntryButton entryDate={date} />
        </div>
      )}
    </main>
  );
}
