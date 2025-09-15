import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

export type Viewer = {
  userId: string | null;
  isLoggedIn: boolean;
  email?: string | null;
  buyerActive: boolean; // active buyer subscription
};

export async function getViewer(): Promise<Viewer> {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth.user?.id ?? null;

  if (!userId) return { userId: null, isLoggedIn: false, buyerActive: false };

  // Prefer your DB function if present:
  // const { data: active } = await supabase.rpc("subscription_is_active");
  // Fallback: query buyer_subscriptions
  const { data: sub } = await supabase
    .from("buyer_subscriptions")
    .select("status,current_period_end")
    .eq("user_id", userId)
    .maybeSingle();

  const buyerActive =
    !!sub && sub.status === "active" && sub.current_period_end && new Date(sub.current_period_end) > new Date();

  return { userId, isLoggedIn: true, buyerActive };
}
