"use server";

import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { MailingPrefInput } from "@/lib/zod/dashboard";

/** Dull persistence only: upsert toggle, no email sends */
export async function updateMailingPref(formData: FormData) {
  const parsed = MailingPrefInput.safeParse({
    opted_in: formData.get("opted_in") === "true",
  });
  if (!parsed.success) return { ok: false, error: "Invalid input." };

  const supabase = await createSupabaseServerClient();
  const { data: userRes, error: uErr } = await supabase.auth.getUser();
  if (uErr || !userRes?.user) return { ok: false, error: "Not authenticated." };

  const { error } = await supabase
    .from("user_mailing_prefs")
    .upsert({ user_id: userRes.user.id, opted_in: parsed.data.opted_in });
  if (error) return { ok: false, error: "Failed to save preference." };

  return { ok: true };
}
