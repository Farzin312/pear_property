// app/data/properties.ts
import { cache } from "react";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import type { PublicProperty } from "@/components/reusable/PropertyCard";

function toPublicUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return "";
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  return base
    ? `${base}/storage/v1/object/public/${pathOrUrl.replace(/^\/+/, "")}`
    : pathOrUrl;
}

/** Latest 12 by created_at desc; returns hero_image_url and favorite_count */
export const getLatestProperties = cache(
  async (): Promise<{ items: PublicProperty[]; total: number }> => {
    const supabase = await createSupabaseServerClient();

    const query = supabase
      .from("properties_public")
      .select(
        "property_id, property_url_key, headline, marketing_summary, price_usd, city, state_region, bedrooms, bathrooms, interior_sqft, favorite_count, created_at",
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .range(0, 11);

    const { data, count, error } = await query;
    if (error) {
      console.error("[getLatestProperties] supabase error:", error);
      return { items: [], total: 0 };
    }

    const items = (data || []) as (PublicProperty & { created_at?: string | null })[];
    const total = count ?? 0;

    // Attach first image per property
    let itemsWithImages: PublicProperty[] = items;
    if (items.length > 0) {
      const ids = items.map((p) => p.property_id);
      const { data: imgs } = await supabase
        .from("property_images")
        .select("property_id,image_url,sort_order")
        .in("property_id", ids)
        .order("sort_order", { ascending: true });

      if (imgs) {
        const firstByProperty = new Map<string, string>();
        for (const row of imgs) {
          if (!firstByProperty.has(row.property_id) && row.image_url) {
            firstByProperty.set(row.property_id, toPublicUrl(row.image_url));
          }
        }
        itemsWithImages = items.map((p) => ({
          ...p,
          hero_image_url: firstByProperty.get(p.property_id) ?? null,
        }));
      }
    }

    return { items: itemsWithImages, total };
  }
);
