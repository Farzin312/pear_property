import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { MembershipStatus, PropertyRow } from "@/lib/zod/dashboard";

/** Membership (buyer_subscriptions + profiles.is_buyer) */
export async function getMembershipStatus(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data: sub, error: sErr } = await supabase
    .from("buyer_subscriptions")
    .select("status,current_period_end")
    .eq("user_id", userId)
    .maybeSingle();
  if (sErr) throw sErr;

  const { data: profile, error: pErr } = await supabase
    .from("profiles")
    .select("is_buyer")
    .eq("user_id", userId)
    .maybeSingle();
  if (pErr) throw pErr;

  return MembershipStatus.parse({
    is_buyer: profile?.is_buyer ?? null,
    status: sub?.status ?? null,
    current_period_end: sub?.current_period_end ?? null,
  });
}

/** Seller listings with conversation counts (indicator) */
export async function getSellerListingsWithChatCounts(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("properties_public")
    .select(`
      property_id,
      property_url_key,
      headline,
      price_usd,
      city,
      state_region,
      bedrooms,
      bathrooms,
      interior_sqft,
      favorite_count,
      seller_user_id
    `)
    .eq("seller_user_id", userId);
  if (error) throw error;

  const rows = (data ?? []).map((r) => PropertyRow.parse({ ...r, hero_image_url: null }));

  const ids = rows.map((r) => r.property_id);
  if (ids.length === 0) return rows.map((r) => ({ property: r, conversation_count: 0 }));

  const { data: convs, error: cErr } = await supabase
    .from("conversations")
    .select("conversation_id, property_id")
    .in("property_id", ids)
    .eq("seller_user_id", userId);
  if (cErr) throw cErr;

  const counts = new Map<string, number>();
  (convs ?? []).forEach((c) => counts.set(c.property_id, (counts.get(c.property_id) ?? 0) + 1));

  return rows.map((r) => ({ property: r, conversation_count: counts.get(r.property_id) ?? 0 }));
}

/** Buyer favorites (exclude own listings) */
export async function getBuyerFavoritesWithSellers(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data: favs, error: fErr } = await supabase
    .from("favorites")
    .select("property_id")
    .eq("user_id", userId);
  if (fErr) throw fErr;

  const ids = (favs ?? []).map((f) => f.property_id);
  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from("properties_public")
    .select(`
      property_id,
      property_url_key,
      headline,
      price_usd,
      city,
      state_region,
      bedrooms,
      bathrooms,
      interior_sqft,
      favorite_count,
      seller_user_id
    `)
    .in("property_id", ids);
  if (error) throw error;

  return (data ?? [])
    .map((r) => PropertyRow.parse({ ...r, hero_image_url: null }))
    .filter((r) => r.seller_user_id !== userId);
}

/** Mailing pref (dull persistence only) */
export async function getMailingPref(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_mailing_prefs")
    .select("opted_in, updated_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return { opted_in: data?.opted_in ?? false, updated_at: data?.updated_at ?? null };
}
