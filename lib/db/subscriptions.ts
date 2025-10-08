import { createSupabaseServiceClient } from "../supabase/service";

export type BuyerSubscriptionRow = {
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: string | null;
  current_period_end: string | null; // ISO string
};

export async function upsertBuyerSubscription(payload: BuyerSubscriptionRow) {
  const sb = createSupabaseServiceClient();
  const { data, error } = await sb
    .from("buyer_subscriptions")
    .upsert(payload, { onConflict: "user_id" })
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data;
}
