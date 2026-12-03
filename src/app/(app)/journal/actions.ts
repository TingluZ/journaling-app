"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/user";
import { isDateKey, parseEntryForm } from "@/lib/journal-rules";

export type SaveState = { error?: string; savedAt?: string };

export async function saveEntry(
  _prev: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const parsed = parseEntryForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  const user = await getCurrentUser();
  const { entryDate, title, body, mood } = parsed.value;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("journal_entries")
    .upsert(
      { user_id: user.id, entry_date: entryDate, title, body, mood },
      { onConflict: "user_id,entry_date" },
    )
    .select("updated_at")
    .single();
  if (error) return { error: "Couldn't save. Please try again." };

  revalidatePath("/", "layout");
  return { savedAt: data.updated_at };
}

export async function deleteEntry(formData: FormData) {
  const entryDate = formData.get("entryDate");
  if (!isDateKey(entryDate)) return;

  const supabase = await createClient();
  await supabase.from("journal_entries").delete().eq("entry_date", entryDate);

  revalidatePath("/", "layout");
  redirect(`/journal?month=${entryDate.slice(0, 7)}`);
}
