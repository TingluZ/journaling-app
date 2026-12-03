"use client";

import { useState } from "react";
import { deleteEntry } from "./actions";

// Asks for a second tap before deleting, since a deleted entry is gone for good.
export function DeleteEntryButton({ entryDate }: { entryDate: string }) {
  const [armed, setArmed] = useState(false);

  if (!armed) {
    return (
      <button type="button" onClick={() => setArmed(true)} className="text-sm text-muted underline underline-offset-4">
        Delete this entry
      </button>
    );
  }
  return (
    <form action={deleteEntry} className="flex items-center gap-3 text-sm">
      <input type="hidden" name="entryDate" value={entryDate} />
      <span className="text-muted">Delete for good?</span>
      <button className="font-medium text-danger underline underline-offset-4">Yes, delete</button>
      <button type="button" onClick={() => setArmed(false)} className="text-muted underline underline-offset-4">
        Keep it
      </button>
    </form>
  );
}
