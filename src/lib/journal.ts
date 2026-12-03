import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Mood } from "@/lib/journal-rules";

export type JournalEntry = {
  id: string;
  entryDate: string;
  title: string | null;
  body: string;
  mood: Mood | null;
  updatedAt: string;
};

type Row = {
  id: string;
  entry_date: string;
  title: string | null;
  body: string;
  mood: Mood | null;
  updated_at: string;
};

const COLUMNS = "id, entry_date, title, body, mood, updated_at";

function toEntry(row: Row): JournalEntry {
  return {
    id: row.id,
    entryDate: row.entry_date,
    title: row.title,
    body: row.body,
    mood: row.mood,
    updatedAt: row.updated_at,
  };
}

// Row Level Security already limits every query to the signed-in user.

export async function getEntry(entryDate: string): Promise<JournalEntry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("journal_entries")
    .select(COLUMNS)
    .eq("entry_date", entryDate)
    .maybeSingle<Row>();
  if (error) throw new Error(`Could not load the entry: ${error.message}`);
  return data ? toEntry(data) : null;
}

/** Entries from `from` to `to` (inclusive), newest first. */
export async function listEntries(from: string, to: string): Promise<JournalEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("journal_entries")
    .select(COLUMNS)
    .gte("entry_date", from)
    .lte("entry_date", to)
    .order("entry_date", { ascending: false })
    .returns<Row[]>();
  if (error) throw new Error(`Could not load entries: ${error.message}`);
  return (data ?? []).map(toEntry);
}
