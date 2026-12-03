"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/user";
import { parseProfileForm } from "@/lib/profile-rules";

export type ProfileState = { error?: string; saved?: boolean };

export async function saveProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const parsed = parseProfileForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  const user = await getCurrentUser();
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.value.displayName, time_zone: parsed.value.timeZone })
    .eq("id", user.id);
  if (error) return { error: "Couldn't save. Please try again." };

  revalidatePath("/", "layout");
  return { saved: true };
}
