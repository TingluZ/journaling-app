import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_TIME_ZONE } from "@/lib/dates";

export type CurrentUser = {
  id: string;
  email: string;
  displayName: string | null;
  timeZone: string;
};

// The one place pages ask "who is signed in?". Sends signed-out visitors to
// /login, so callers always get a user back.
export async function getCurrentUser(): Promise<CurrentUser> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, time_zone")
    .eq("id", claims.sub)
    .maybeSingle();

  return {
    id: claims.sub,
    email: String(claims.email ?? ""),
    displayName: profile?.display_name ?? null,
    timeZone: profile?.time_zone ?? DEFAULT_TIME_ZONE,
  };
}
