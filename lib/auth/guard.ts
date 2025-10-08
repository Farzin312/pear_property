// lib/auth/guard.ts
import { createClient as createSupabase } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function getUserOrRedirect() {
  const supabase = await createSupabase();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) redirect("/auth/login?redirectTo=/dashboard");
  return user;
}
