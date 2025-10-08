// app/data/dashboard.ts
import { createClient as createSupabase } from "@/lib/supabase/server";
import type {
  ConversationWithLastMessage,
  PropertyCardWithFavorite,
} from "@/app/types/db";

/* ──────────────────────────────────────────────────────────────────────────
 * Dashboard stats
 * ────────────────────────────────────────────────────────────────────────── */

export async function getOverviewStats(userId: string) {
  const supabase = await createSupabase();

  // unread messages for user
  const { data: unread } = await supabase
    .rpc("count_unread_messages_for_user", { _user_id: userId });
  const newMessages = Number(unread ?? 0);

  // active conversations
  const { data: convosCount } = await supabase
    .rpc("count_active_conversations_for_user", { _user_id: userId });
  const activeConversations = Number(convosCount ?? 0);

  // favorites on seller's listings (last 30 days)
  const { data: favSeller } = await supabase
    .rpc("count_recent_favorites_on_seller", { _seller_id: userId, _days: 30 });
  const recentFavoritesOnSeller = Number(favSeller ?? 0);

  // my favorites
  const { count: myFavsCount } = await supabase
    .from("favorites")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  return {
    newMessages,
    activeConversations,
    recentFavoritesOnSeller,
    myFavorites: myFavsCount ?? 0,
  };
}

/* ──────────────────────────────────────────────────────────────────────────
 * Notifications
 * ────────────────────────────────────────────────────────────────────────── */

export async function getRecentNotifications(userId: string) {
  const supabase = await createSupabase();

  const { data: msgs } = await supabase
    .rpc("recent_messages_to_user", { _user_id: userId, _limit: 5 });

  const { data: favs } = await supabase
    .rpc("recent_favorites_on_seller", { _seller_id: userId, _limit: 5 });

  type Message = {
    text: string;
    at: string;
    conversation_id: string;
  };

  const m = (msgs ?? []).map((r: Message) => ({
    type: "message",
    text: r.text,
    at: r.at,
    conversationId: r.conversation_id,
  }));
  type Favorite = {
    text: string;
    at: string;
    property_url: string;
  };

  const f = (favs ?? []).map((r: Favorite) => ({
    type: "favorite",
    text: r.text,
    at: r.at,
    propertyUrl: r.property_url,
  }));

  return [...m, ...f]
    .slice(0, 8)
    .sort((a: { at: string }, b: { at: string }) => (a.at < b.at ? 1 : -1));
}

/* ──────────────────────────────────────────────────────────────────────────
 * Conversations
 * ────────────────────────────────────────────────────────────────────────── */

export async function getRecentConversations(userId: string, limit = 5) {
  const supabase = await createSupabase();
  const { data } = await supabase.rpc("conversations_with_last_message", {
    _user_id: userId,
    _limit: limit,
  });
  return (data ?? []) as ConversationWithLastMessage[];
}

export async function getConversationsForUser(userId: string) {
  const supabase = await createSupabase();
  const { data } = await supabase.rpc("conversations_with_last_message", {
    _user_id: userId,
    _limit: 50,
  });
  return (data ?? []) as ConversationWithLastMessage[];
}

/* ──────────────────────────────────────────────────────────────────────────
 * Favorites
 * ────────────────────────────────────────────────────────────────────────── */

export async function getMyFavoritesWithConversationFlags(userId: string) {
  const supabase = await createSupabase();
  const { data } = await supabase.rpc("my_favorites_with_conversation_flag", {
    _user_id: userId,
  });
  return (data ?? []) as Array<
    PropertyCardWithFavorite & { has_conversation: boolean }
  >;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Seller interest cards
 * ────────────────────────────────────────────────────────────────────────── */

export async function getRecentFavoritesAffectingSeller(
  userId: string,
  limit = 6
) {
  const supabase = await createSupabase();
  const { data } = await supabase.rpc("recent_favorites_on_seller_cards", {
    _seller_id: userId,
    _limit: limit,
  });
  return (data ?? []) as Array<{
    property_id: string;
    property_url_key: string;
    headline: string | null;
    price_usd: number | null;
    city: string | null;
    state_region: string | null;
  }>;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Profile / subscription / prefs
 * ────────────────────────────────────────────────────────────────────────── */

export async function getProfileWithSubscription(userId: string) {
  const supabase = await createSupabase();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("user_id", userId)
    .single();

  const { data: subscription } = await supabase
    .from("buyer_subscriptions")
    .select(
      "status, current_period_end, stripe_customer_id, stripe_subscription_id"
    )
    .eq("user_id", userId)
    .maybeSingle();

  return {
    ...(profile ?? { display_name: null, avatar_url: null }),
    subscription,
  };
}

export async function getBuyerPrefs(userId: string) {
  const supabase = await createSupabase();
  const { data } = await supabase
    .from("buyer_match_preferences")
    .select(
      "price_min, price_max, bedrooms_min, bathrooms_min, preferred_locations, desired_amenities"
    )
    .eq("user_id", userId)
    .maybeSingle();
  return data ?? null;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Listings (legacy non-paginated)
 * ────────────────────────────────────────────────────────────────────────── */

export async function getMySellerListings(userId: string) {
  const supabase = await createSupabase();
  const { data } = await supabase
    .from("properties") // base table, RLS ensures seller-only access
    .select(
      "property_id, property_url_key, headline, market_status, created_at"
    )
    .eq("seller_user_id", userId)
    .order("created_at", { ascending: false });

  const ids = (data ?? []).map((d) => d.property_id);
  if (!ids.length) return [];

  const { data: favs } = await supabase
    .from("property_favorite_counts")
    .select("property_id, favorite_count")
    .in("property_id", ids);

  const map = new Map(
    (favs ?? []).map((f) => [f.property_id, f.favorite_count ?? 0])
  );

  return (data ?? []).map((d) => ({
    ...d,
    favorite_count: map.get(d.property_id) ?? 0,
  }));
}

/* ──────────────────────────────────────────────────────────────────────────
 * Listings (paginated)  ✅ use this for /dashboard/listings
 * ────────────────────────────────────────────────────────────────────────── */

export async function getMySellerListingsPaged(
  userId: string,
  page = 1,
  pageSize = 10
) {
  const supabase = await createSupabase();

  const from = Math.max(0, (page - 1) * pageSize);
  const to = from + pageSize - 1;

  const { data, count } = await supabase
    .from("properties")
    .select(
      "property_id, property_url_key, headline, market_status, created_at",
      { count: "exact" }
    )
    .eq("seller_user_id", userId)
    .order("created_at", { ascending: false })
    .range(from, to);

  const ids = (data ?? []).map((d) => d.property_id);
  let favMap = new Map<string, number>();
  if (ids.length) {
    const { data: favs } = await supabase
      .from("property_favorite_counts")
      .select("property_id, favorite_count")
      .in("property_id", ids);
    favMap = new Map(
      (favs ?? []).map((f) => [f.property_id, f.favorite_count ?? 0])
    );
  }

  const items = (data ?? []).map((d) => ({
    ...d,
    favorite_count: favMap.get(d.property_id) ?? 0,
  }));

  return {
    items,
    total: count ?? 0,
    page,
    pageSize,
  };
}
