"use server";

import { z } from "zod";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

const favSchema = z.object({
  propertyId: z.string().uuid(),
  ownerUserId: z.string().uuid().nullable().optional(),
});

export async function toggleFavorite(input: z.infer<typeof favSchema>) {
  const { propertyId, ownerUserId } = favSchema.parse(input);
  const supabase = await createSupabaseServerClient();

  const { data: auth } = await supabase.auth.getUser();
  const me = auth.user?.id;
  if (!me) throw new Error("Not authenticated");

  // Prevent favoriting own listing
  if (ownerUserId && ownerUserId === me) {
    return { ok: false, reason: "Cannot favorite your own property." };
  }

  // Check if exists
  const { data: exist } = await supabase
    .from("favorites")
    .select("user_id, property_id")
    .eq("user_id", me)
    .eq("property_id", propertyId)
    .maybeSingle();

  if (exist) {
    await supabase
      .from("favorites")
      .delete()
      .eq("user_id", me)
      .eq("property_id", propertyId);
    return { ok: true, favorited: false };
  } else {
    await supabase.from("favorites").insert({ user_id: me, property_id: propertyId });
    return { ok: true, favorited: true };
  }
}
