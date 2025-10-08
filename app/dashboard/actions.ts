"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient as createSupabase } from "@/lib/supabase/server";
import { getUserOrRedirect } from "@/lib/auth/guard";
import { ProfileUpdateSchema } from "@/lib/zod/profile";
import { BuyerPrefsSchema } from "@/lib/zod/buyer_prefs";
import {
  ListingDraftSchema,
  ListingUpdateSchema,
  MarketStatusEnum,
  VisibilityEnum,
} from "@/lib/zod/listings";

/* ──────────────────────────────────────────────────────────────────────────
 * PROFILE
 * ────────────────────────────────────────────────────────────────────────── */
export async function updateProfile(input: z.infer<typeof ProfileUpdateSchema>) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: input.display_name, avatar_url: input.avatar_url })
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  return { ok: true as const };
}

/* ──────────────────────────────────────────────────────────────────────────
 * BUYER PREFS
 * ────────────────────────────────────────────────────────────────────────── */
export async function upsertBuyerPrefs(input: z.infer<typeof BuyerPrefsSchema>) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();

  const { error } = await supabase.from("buyer_match_preferences").upsert(
    { user_id: user.id, ...input, updated_at: new Date().toISOString() },
    { onConflict: "user_id" }
  );

  if (error) return { error: error.message };
  revalidatePath("/dashboard/profile");
  return { ok: true as const };
}

/* ──────────────────────────────────────────────────────────────────────────
 * STRIPE (buyer membership)
 * ────────────────────────────────────────────────────────────────────────── */
export async function startBuyerCheckout() {
  await getUserOrRedirect();
  const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/stripe/checkout`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ mode: "subscription" }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data: { url?: string } = await res.json();
  return data.url ?? null;
}

export async function openBillingPortal() {
  await getUserOrRedirect();
  const res = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/stripe/portal`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data: { url?: string } = await res.json();
  return data.url ?? null;
}

/* ──────────────────────────────────────────────────────────────────────────
 * MESSAGES
 * ────────────────────────────────────────────────────────────────────────── */
type SentMsg = {
  message_id: string;
  body_text: string;
  sent_at: string;
  sender_user_id: string;
};

export async function sendMessage(conversationId: string, body: string) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();
  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_user_id: user.id,
      body_text: body,
      sent_at: new Date().toISOString(),
    })
    .select("message_id, body_text, sent_at, sender_user_id")
    .single();

  if (error) return { error: error.message };
  return { ok: true as const, msg: data as SentMsg };
}

/* ──────────────────────────────────────────────────────────────────────────
 * LISTINGS — create / update / publish / delete / price tracking
 * ────────────────────────────────────────────────────────────────────────── */
export async function createDraftListing(input: z.infer<typeof ListingDraftSchema>) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();

  const parsed = ListingDraftSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid listing data." };

  const payload = parsed.data;

  const { data: prop, error: propErr } = await supabase
    .from("properties")
    .insert({
      seller_user_id: user.id,
      headline: payload.headline,
      price_usd: payload.price_usd,
      bedrooms: payload.bedrooms,
      bathrooms: payload.bathrooms,
      interior_sqft: payload.interior_sqft,
      property_type: payload.property_type,
      city: payload.city,
      state_region: payload.state_region,
      address_line1: payload.address_line1 ?? null,
      address_line2: payload.address_line2 ?? null,
      postal_code: payload.postal_code ?? null,
      latitude: payload.latitude ?? null,
      longitude: payload.longitude ?? null,
      amenities: payload.amenities,
      market_status: "off_market", // insert as unpublished
      listing_visibility: payload.listing_visibility,
    })
    .select("property_id, property_url_key, price_usd")
    .single();

  if (propErr || !prop) return { error: propErr?.message ?? "Failed to create listing." };

  // If initial price exists, record price history
  if (typeof prop.price_usd === "number") {
    const now = new Date().toISOString();
    await supabase.from("price_history").insert({
      property_id: prop.property_id,
      price_usd: prop.price_usd,
      source: "seller",
      noted_at: now,
      created_at: now,
    });
  }

  // If client sent pre-uploaded URLs
  if (payload.image_urls.length) {
    const rows = payload.image_urls.map((u, i) => ({
      property_id: prop.property_id,
      image_url: u,
      sort_order: i,
    }));
    await supabase.from("property_images").insert(rows);
  }

  revalidatePath("/dashboard/listings");
  return {
    ok: true as const,
    property_id: prop.property_id as string,
    property_url_key: prop.property_url_key as string,
  };
}

/** updateListing — tracks price changes automatically */
export async function updateListing(input: z.infer<typeof ListingUpdateSchema>) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();

  const parsed = ListingUpdateSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Invalid listing data." };

  const { property_id, ...fields } = parsed.data;

  // Get previous price for comparison
  const { data: existing } = await supabase
    .from("properties")
    .select("price_usd")
    .eq("property_id", property_id)
    .single();

  const { error } = await supabase
    .from("properties")
    .update({ ...fields })
    .eq("property_id", property_id)
    .eq("seller_user_id", user.id);

  if (error) return { error: error.message };

  // If price changed → insert into price_history
  if (
    typeof existing?.price_usd === "number" &&
    typeof fields.price_usd === "number" &&
    existing.price_usd !== fields.price_usd
  ) {
    const now = new Date().toISOString();
    await supabase.from("price_history").insert({
      property_id,
      price_usd: fields.price_usd,
      source: "seller",
      noted_at: now,
      created_at: now,
    });
  }

  revalidatePath("/dashboard/listings");
  revalidatePath(`/properties/${property_id}`);
  return { ok: true as const };
}

/** Types used by the edit modal payload */
export type EditPropertyPayload = {
  property_id: string;
  headline: string | null;
  price_usd: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  interior_sqft: number | null;
  property_type:
    | "single_family"
    | "multi_family"
    | "condo"
    | "townhouse"
    | "land"
    | "coop"
    | "manufactured"
    | string
    | null;
  market_status: z.infer<typeof MarketStatusEnum> | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type EditImageRow = {
  image_id: string;
  image_url: string;
  sort_order: number | null;
};

/** Narrow the row from Supabase to avoid GenericStringError unions */
type RawPropertyRow = {
  property_id: string;
  headline: string | null;
  price_usd: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  interior_sqft: number | null;
  property_type: EditPropertyPayload["property_type"];
  market_status: z.infer<typeof MarketStatusEnum> | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state_region: string | null;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
};

/** getListingForEdit — fully typed return (no `any`) */
export async function getListingForEdit(property_id: string): Promise<
  | {
      ok: true;
      data: {
        property: EditPropertyPayload;
        images: EditImageRow[];
        price_history: Array<{
          price_usd: number;
          noted_at: string;
          source: string;
          is_estimate: boolean | null;
        }>;
      };
    }
  | { error: string; data: null }
> {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();

  const { data: rawProperty, error: propErr } = await supabase
    .from("properties")
    .select(
      [
        "property_id",
        "headline",
        "price_usd",
        "bedrooms",
        "bathrooms",
        "interior_sqft",
        "property_type",
        "market_status",
        "address_line1",
        "address_line2",
        "city",
        "state_region",
        "postal_code",
        "latitude",
        "longitude",
      ].join(", ")
    )
    .eq("property_id", property_id)
    .eq("seller_user_id", user.id)
    .maybeSingle();

  if (propErr || !rawProperty) {
    return { error: propErr?.message ?? "Listing not found", data: null };
  }

  // Narrow unknown → RawPropertyRow safely
  const r = rawProperty as unknown as RawPropertyRow;

  const property: EditPropertyPayload = {
    property_id: String(r.property_id),
    headline: r.headline ?? null,
    price_usd: r.price_usd ?? null,
    bedrooms: r.bedrooms ?? null,
    bathrooms: r.bathrooms ?? null,
    interior_sqft: r.interior_sqft ?? null,
    property_type: (r.property_type ?? null) as EditPropertyPayload["property_type"],
    market_status: (r.market_status ?? null) as z.infer<typeof MarketStatusEnum> | null,
    address_line1: r.address_line1 ?? null,
    address_line2: r.address_line2 ?? null,
    city: r.city ?? null,
    state_region: r.state_region ?? null,
    postal_code: r.postal_code ?? null,
    latitude: r.latitude ?? null,
    longitude: r.longitude ?? null,
  };

  const { data: images } = await supabase
    .from("property_images")
    .select("image_id, image_url, sort_order")
    .eq("property_id", property_id)
    .order("sort_order", { ascending: true });

  const { data: prices } = await supabase
    .from("price_history")
    .select("price_usd, noted_at, source, is_estimate")
    .eq("property_id", property_id)
    .order("noted_at", { ascending: false })
    .limit(5);

  return {
    ok: true,
    data: {
      property,
      images: (images ?? []) as EditImageRow[],
      price_history:
        (prices ?? []) as Array<{
          price_usd: number;
          noted_at: string;
          source: string;
          is_estimate: boolean | null;
        }>,
    },
  };
}

/** Update images after editing — add & remove */
export async function updateListingImages(
  property_id: string,
  filesToAdd: File[],
  removeIds: string[]
) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();

  const { data: property, error: propErr } = await supabase
    .from("properties")
    .select("seller_user_id")
    .eq("property_id", property_id)
    .single();

  if (propErr || !property || property.seller_user_id !== user.id) {
    return { error: "Unauthorized access to this listing's images." };
  }

  if (removeIds.length) {
    const { error: delErr } = await supabase
      .from("property_images")
      .delete()
      .in("image_id", removeIds)
      .eq("property_id", property_id);

    if (delErr) return { error: delErr.message };
  }

  // Prefer addListingImages with URLs; keep compatibility no-op here
  if (filesToAdd.length) {
    // Upload should occur client-side to Storage.
  }

  revalidatePath("/dashboard/listings");
  revalidatePath(`/properties/${property_id}`);
  return { ok: true as const };
}

export async function addListingImages(property_id: string, urls: string[]) {
  await getUserOrRedirect();
  const supabase = await createSupabase();
  if (!urls?.length) return { ok: true as const };

  const { data: current } = await supabase
    .from("property_images")
    .select("sort_order")
    .eq("property_id", property_id)
    .order("sort_order", { ascending: false })
    .limit(1);

  const nextIndex = (current?.[0]?.sort_order ?? -1) + 1;
  const rows = urls.map((u, i) => ({
    property_id,
    image_url: u,
    sort_order: nextIndex + i,
  }));

  const { error } = await supabase.from("property_images").insert(rows);
  if (error) return { error: error.message };
  revalidatePath("/dashboard/listings");
  return { ok: true as const };
}

export async function removeListingImage(property_id: string, image_url: string) {
  await getUserOrRedirect();
  const supabase = await createSupabase();

  const { error } = await supabase
    .from("property_images")
    .delete()
    .eq("property_id", property_id)
    .eq("image_url", image_url);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/listings");
  return { ok: true as const };
}

export async function reorderListingImages(
  property_id: string,
  order: Array<{ image_id: string; sort_order: number }>
) {
  await getUserOrRedirect();
  const supabase = await createSupabase();
  if (!order?.length) return { ok: true as const };

  const { error } = await supabase.from("property_images").upsert(
    order.map((r) => ({ ...r, property_id })),
    { onConflict: "image_id" }
  );
  if (error) return { error: error.message };

  revalidatePath("/dashboard/listings");
  return { ok: true as const };
}

/** Toggle listing status; 'published' routes through publishListing() */
export async function setListingStatus(
  property_id: string,
  status: z.infer<typeof MarketStatusEnum>
) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();
  if (status === "published") return publishListing(property_id);

  const { error } = await supabase
    .from("properties")
    .update({ market_status: status })
    .eq("property_id", property_id)
    .eq("seller_user_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/listings");
  revalidatePath(`/properties/${property_id}`);
  return { ok: true as const };
}

/** Publish listing (5–30 images) */
export async function publishListing(property_id: string) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();

  const { count } = await supabase
    .from("property_images")
    .select("*", { head: true, count: "exact" })
    .eq("property_id", property_id);

  const n = count ?? 0;
  if (n < 5 || n > 30)
    return { error: "Publishing requires 5–30 photos. Please add more images." };

  const { error } = await supabase
    .from("properties")
    .update({ market_status: "published" })
    .eq("property_id", property_id)
    .eq("seller_user_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/listings");
  return { ok: true as const };
}

/** Listing visibility toggle (public/members_only) */
export async function setListingVisibility(
  property_id: string,
  visibility: z.infer<typeof VisibilityEnum>
) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();

  const { error } = await supabase
    .from("properties")
    .update({ listing_visibility: visibility })
    .eq("property_id", property_id)
    .eq("seller_user_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/listings");
  return { ok: true as const };
}

/** Delete listing safely — cascade cleanup */
export async function deleteListing(property_id: string) {
  const user = await getUserOrRedirect();
  const supabase = await createSupabase();

  // Delete images + price history first (DB metadata)
  await supabase.from("property_images").delete().eq("property_id", property_id);
  await supabase.from("price_history").delete().eq("property_id", property_id);

  // Delete property
  const { error } = await supabase
    .from("properties")
    .delete()
    .eq("property_id", property_id)
    .eq("seller_user_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/listings");
  return { ok: true as const };
}
