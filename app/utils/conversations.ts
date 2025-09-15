"use server";

import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { ConversationUpsertInput } from "@/lib/zod/dashboard";

export async function startOrGetConversation(formData: FormData) {
  const parsed = ConversationUpsertInput.safeParse({
    property_id: formData.get("property_id"),
  });
  if (!parsed.success) return { ok: false, error: "Invalid input." };

  const supabase = await createSupabaseServerClient();
  const { data: userRes, error: uErr } = await supabase.auth.getUser();
  if (uErr || !userRes?.user) return { ok: false, error: "Not authenticated." };

  const buyerId = userRes.user.id;

  const { data: prop, error: pErr } = await supabase
    .from("properties")
    .select("property_id, seller_user_id")
    .eq("property_id", parsed.data.property_id)
    .maybeSingle();
  if (pErr || !prop) return { ok: false, error: "Property not found." };

  // Gate on active subscription
  const { data: active, error: sErr } = await supabase.rpc("subscription_is_active", {
    user_id: buyerId,
  });
  if (sErr) return { ok: false, error: "Subscription check failed." };
  if (!active) return { ok: false, error: "Active buyer subscription required." };

  // Unique(property_id, buyer_user_id)
  const { data: existing, error: eErr } = await supabase
    .from("conversations")
    .select("conversation_id")
    .eq("property_id", parsed.data.property_id)
    .eq("buyer_user_id", buyerId)
    .maybeSingle();
  if (eErr) return { ok: false, error: "Failed to check conversation." };

  if (existing) return { ok: true, conversation_id: existing.conversation_id };

  const { data: created, error: cErr } = await supabase
    .from("conversations")
    .insert({
      property_id: parsed.data.property_id,
      buyer_user_id: buyerId,
      seller_user_id: prop.seller_user_id,
      initiated_by: buyerId,
    })
    .select("conversation_id")
    .single();
  if (cErr) return { ok: false, error: "Could not create conversation." };

  return { ok: true, conversation_id: created.conversation_id };
}
