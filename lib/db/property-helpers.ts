import type { SupabaseClient } from "@supabase/supabase-js";

/** Minimal shape needed to attach hero images */
export type BareProperty = { property_id: string };

/** Image row shape used internally */
type ImageRow = {
  property_id: string;
  image_url: string | null;
  sort_order: number | null;
};

/**
 * For each property_id, pick the first image by lowest sort_order
 * and return items with `hero_image_url` attached (or null if none).
 */
export async function attachFirstImages<
  T extends BareProperty & Record<string, unknown>
>(
  supabase: SupabaseClient,
  items: T[]
): Promise<(T & { hero_image_url: string | null })[]> {
  if (items.length === 0) return items.map((p) => ({ ...p, hero_image_url: null }));

  const ids = items.map((p) => p.property_id);
  const { data, error } = await supabase
    .from("property_images")
    .select("property_id,image_url,sort_order")
    .in("property_id", ids)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("[attachFirstImages] property_images error:", error);
    return items.map((p) => ({ ...p, hero_image_url: null }));
  }

  const imgs = (data ?? []) as ImageRow[];

  const firstByProperty = new Map<string, string>();
  for (const row of imgs) {
    if (!row.image_url) continue;
    if (!firstByProperty.has(row.property_id)) {
      firstByProperty.set(row.property_id, row.image_url);
    }
  }

  return items.map((p) => ({
    ...p,
    hero_image_url: firstByProperty.get(p.property_id) ?? null,
  }));
}
