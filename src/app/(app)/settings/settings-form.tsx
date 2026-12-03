"use client";

import { useActionState } from "react";
import { NICKNAME_MAX } from "@/lib/profile-rules";
import { saveProfile, type ProfileState } from "./actions";

type Props = {
  displayName: string | null;
  emailName: string;
  timeZone: string;
  timeZones: string[];
};

export function SettingsForm({ displayName, emailName, timeZone, timeZones }: Props) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfile, {});

  return (
    <form action={action} className="flex flex-col gap-6">
      <label className="flex flex-col gap-1">
        <span className="font-medium">Nickname</span>
        <span className="text-sm text-muted">What the app calls you. Leave empty to use “{emailName}”.</span>
        <input
          name="displayName"
          defaultValue={displayName ?? ""}
          placeholder={emailName}
          maxLength={NICKNAME_MAX}
          autoComplete="nickname"
          className="mt-1 rounded-lg border border-line bg-background px-3 py-2 text-base"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="font-medium">Time zone</span>
        <span className="text-sm text-muted">Decides when your “today” starts.</span>
        <select
          name="timeZone"
          defaultValue={timeZone}
          className="mt-1 rounded-lg border border-line bg-background px-3 py-2 text-base"
        >
          {timeZones.map((tz) => (
            <option key={tz} value={tz}>
              {tz.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
        <p className="text-sm text-muted" aria-live="polite">
          {state.error ? <span className="text-danger">{state.error}</span> : state.saved && !pending ? "Saved" : null}
        </p>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
