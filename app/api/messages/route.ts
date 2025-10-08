// app/api/messages/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabase } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createSupabase();
  const { searchParams } = new URL(req.url);
  const conversation_id = searchParams.get("conversation_id");
  if (!conversation_id) return NextResponse.json({ error: "conversation_id required" }, { status: 400 });

  const { data, error } = await supabase
    .from("messages")
    .select("message_id, body_text, sent_at, sender_user_id")
    .eq("conversation_id", conversation_id)
    .order("sent_at", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ messages: data ?? [] });
}
