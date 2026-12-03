import Link from "next/link";
import { getCurrentUser } from "@/lib/user";
import { formatLongDate, greetingFor, toDateKey } from "@/lib/dates";
import { getEntry } from "@/lib/journal";
import { EntryEditor } from "./journal/entry-editor";
import { nameFor } from "@/lib/profile-rules";

// "Today": the heart of the app. Schedule arrives in Step 3.
export default async function TodayPage() {
  const user = await getCurrentUser();
  const now = new Date();
  const today = toDateKey(now, user.timeZone);
  const entry = await getEntry(today);
  const name = nameFor(user);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-10">
      <header className="flex flex-col gap-1">
        <p className="text-sm uppercase tracking-widest text-muted">
          {formatLongDate(now, user.timeZone)}
        </p>
        <h1 className="font-serif text-4xl">
          {greetingFor(now, user.timeZone)}, {name}
        </h1>
        {!user.displayName && (
          <Link href="/settings" className="self-start text-sm text-muted underline underline-offset-4">
            Choose what I call you
          </Link>
        )}
      </header>

      <div className="grid gap-6 md:grid-cols-[3fr_2fr]">
        <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-2xl">Journal</h2>
            <Link href="/journal" className="text-sm text-muted underline underline-offset-4">
              Past entries
            </Link>
          </div>
          <EntryEditor key={today} entryDate={today} initial={entry} />
        </section>
        <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-serif text-2xl">Schedule</h2>
          <p className="text-muted">Today&apos;s plans will go here.</p>
        </section>
      </div>
    </main>
  );
}
