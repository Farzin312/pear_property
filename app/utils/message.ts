"use server";

import { z } from "zod";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

const msgSchema = z.object({
  propertyId: z.string().uuid(),
  sellerUserId: z.string().uuid().nullable(),
  body: z.string().min(1).max(1000),
});

export async function startConversation(input: z.infer<typeof msgSchema>) {
  const { propertyId, sellerUserId, body } = msgSchema.parse(input);
  const supabase = await createSupabaseServerClient();

  const { data: auth } = await supabase.auth.getUser();
  const me = auth.user?.id;
  if (!me) throw new Error("Not authenticated");

  if (!sellerUserId) throw new Error("Seller unavailable");

  // Find existing or create conversation
  const { data: existing } = await supabase
    .from("conversations")
    .select("conversation_id")
    .eq("property_id", propertyId)
    .in("buyer_user_id", [me, sellerUserId])
    .in("seller_user_id", [me, sellerUserId])
    .limit(1)
    .maybeSingle();

  let conversationId: string | null = existing?.conversation_id ?? null;

  if (!conversationId) {
    const { data: created, error: convErr } = await supabase
      .from("conversations")
      .insert({
        property_id: propertyId,
        buyer_user_id: me,
        seller_user_id: sellerUserId,
        initiated_by: "buyer",
      })
      .select("conversation_id")
      .single();

    if (convErr || !created) throw new Error("Failed to start conversation");
    conversationId = created.conversation_id;
  }

  // Insert first/next message
  const { error: msgErr } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_user_id: me,
    body_text: body,
    sent_at: new Date().toISOString(),
  });

  if (msgErr) throw new Error("Failed to send message");
  return { ok: true, conversationId };
}
