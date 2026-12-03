import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/user";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  const zones = Intl.supportedValuesOf("timeZone");
  const timeZones = zones.includes(user.timeZone) ? zones : [user.timeZone, ...zones];

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-1">
        <h1 className="font-serif text-4xl">Settings</h1>
        <p className="text-muted">Signed in as {user.email}</p>
      </header>
      <section className="rounded-2xl border border-line bg-surface p-6">
        <SettingsForm
          displayName={user.displayName}
          emailName={user.email.split("@")[0]}
          timeZone={user.timeZone}
          timeZones={timeZones}
        />
      </section>
    </main>
  );
}
