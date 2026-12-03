"use client";

import { useActionState, useState } from "react";
import { MOODS, type Mood } from "@/lib/journal-rules";
import { saveEntry, type SaveState } from "./actions";

type Props = {
  entryDate: string;
  initial: { title: string | null; body: string; mood: Mood | null } | null;
  placeholder?: string;
};

export function EntryEditor({ entryDate, initial, placeholder }: Props) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveEntry, {});
  const [mood, setMood] = useState<Mood | null>(initial?.mood ?? null);
  const [dirty, setDirty] = useState(false);

  const status = pending
    ? "Saving…"
    : state.error
      ? null
      : dirty
        ? "Unsaved changes"
        : state.savedAt || initial
          ? "Saved"
          : null;

  return (
    <form
      action={action}
      onSubmit={() => setDirty(false)}
      onChange={() => setDirty(true)}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="entryDate" value={entryDate} />
      <input type="hidden" name="mood" value={mood ?? ""} />

      <input
        name="title"
        defaultValue={initial?.title ?? ""}
        placeholder="Title (optional)"
        maxLength={200}
        aria-label="Title"
        className="bg-transparent font-serif text-2xl placeholder:text-muted/70 focus:outline-none"
      />

      <textarea
        name="body"
        defaultValue={initial?.body ?? ""}
        placeholder={placeholder ?? "How was your day?"}
        aria-label="Entry"
        rows={10}
        className="min-h-48 resize-y bg-transparent leading-relaxed placeholder:text-muted/70 focus:outline-none"
      />

      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">Mood</legend>
        <span className="mr-1 text-sm text-muted">Mood</span>
        {MOODS.map((m) => {
          const selected = mood === m.value;
          return (
            <button
              key={m.value}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setMood(selected ? null : m.value);
                setDirty(true);
              }}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                selected
                  ? "border-accent bg-accent text-on-accent"
                  : "border-line text-muted hover:border-accent"
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </fieldset>

      <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
        <p className="text-sm text-muted" aria-live="polite">
          {state.error ? <span className="text-danger">{state.error}</span> : status}
        </p>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent disabled:opacity-60"
        >
          Save
        </button>
      </div>
    </form>
  );
}
