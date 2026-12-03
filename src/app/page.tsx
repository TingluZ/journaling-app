import { logOut } from "./login/actions";
import { getCurrentUser } from "@/lib/user";
import { formatLongDate, greetingFor } from "@/lib/dates";

// "Today": the heart of the app. The journal (Step 2) and schedule (Step 3)
// will live in the two cards below.
export default async function TodayPage() {
  const user = await getCurrentUser();
  const now = new Date();
  const name = user.displayName ?? user.email.split("@")[0];

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-12">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm uppercase tracking-widest text-muted">
            {formatLongDate(now, user.timeZone)}
          </p>
          <h1 className="font-serif text-4xl">
            {greetingFor(now, user.timeZone)}, {name}
          </h1>
        </div>
        <form action={logOut}>
          <button className="text-sm text-muted underline underline-offset-4">
            Log out
          </button>
        </form>
      </header>

      <div className="grid gap-6 md:grid-cols-[3fr_2fr]">
        <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-serif text-2xl">Journal</h2>
          <p className="text-muted">Your daily entry will go here.</p>
        </section>
        <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-serif text-2xl">Schedule</h2>
          <p className="text-muted">Today&apos;s plans will go here.</p>
        </section>
      </div>
    </main>
  );
}
