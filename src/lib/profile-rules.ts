import { isValidTimeZone } from "@/lib/dates";

export const NICKNAME_MAX = 40;

export type ProfileInput = { displayName: string | null; timeZone: string };

/** Checks the settings form. An empty nickname means "use my email name". */
export function parseProfileForm(
  form: { get(name: string): unknown },
): { ok: true; value: ProfileInput } | { ok: false; error: string } {
  const displayName = String(form.get("displayName") ?? "").replace(/\s+/g, " ").trim();
  if (displayName.length > NICKNAME_MAX) {
    return { ok: false, error: `Keep your nickname under ${NICKNAME_MAX} characters.` };
  }

  const timeZone = String(form.get("timeZone") ?? "");
  if (!isValidTimeZone(timeZone)) return { ok: false, error: "Pick a time zone from the list." };

  return { ok: true, value: { displayName: displayName || null, timeZone } };
}

/** What to call the user: their nickname, or the part of their email before @. */
export function nameFor(user: { displayName: string | null; email: string }): string {
  return user.displayName ?? user.email.split("@")[0];
}
