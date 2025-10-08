// app/api/properties/[url_key]/quickview/route.ts
import { NextResponse, type NextRequest } from "next/server";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Record<string, string | string[]>;
};

export async function GET(_req: NextRequest, ctx: RouteContext) {
  const raw = ctx.params["url_key"];
  const url_key = Array.isArray(raw) ? raw[0] : raw;

  if (!url_key) {
    return NextResponse.json({ error: "Missing url_key" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();

  // 1) Load the subject property
  const { data: rows, error } = await supabase
    .from("properties_public")
    .select(
      "property_id, property_url_key, headline, marketing_summary, price_usd, bedrooms, bathrooms, interior_sqft, city, state_region, postal_code, latitude, longitude, favorite_count"
    )
    .eq("property_url_key", url_key)
    .limit(1);

  if (error || !rows?.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const p = rows[0];

  // 2) Images
  const { data: imgs } = await supabase
    .from("property_images")
    .select("image_url, sort_order")
    .eq("property_id", p.property_id)
    .order("sort_order", { ascending: true });

  // 3) Nearby (simple bbox ~1–1.5km)
  let nearby:
    | {
        property_url_key: string;
        price_usd: number | null;
        city: string | null;
        state_region: string | null;
        lat: number;
        lng: number;
      }[]
    | [] = [];

  if (p.latitude !== null && p.longitude !== null) {
    const delta = 0.015;
    const { data: near } = await supabase
      .from("properties_public")
      .select(
        "property_url_key, price_usd, city, state_region, latitude, longitude"
      )
      .neq("property_id", p.property_id)
      .gte("latitude", p.latitude - delta)
      .lte("latitude", p.latitude + delta)
      .gte("longitude", p.longitude - delta)
      .lte("longitude", p.longitude + delta)
      .order("price_usd", { ascending: true, nullsFirst: true })
      .limit(20);

    nearby = (near ?? [])
      .filter((n) => n.latitude !== null && n.longitude !== null)
      .map((n) => ({
        property_url_key: n.property_url_key!,
        price_usd: n.price_usd ?? null,
        city: n.city ?? null,
        state_region: n.state_region ?? null,
        lat: n.latitude as number,
        lng: n.longitude as number,
      }));
  }

  // 4) Neighborhood “avg” (simple)
  let neighborhood_avg_price: number | null = null;

  if (p.postal_code) {
    const { data: avgRows } = await supabase
      .from("properties_public")
      .select("price_usd")
      .eq("postal_code", p.postal_code)
      .not("price_usd", "is", null)
      .limit(500);

    const vals = (avgRows ?? []).map((r) => r.price_usd as number);
    if (vals.length > 2) {
      neighborhood_avg_price = Math.round(
        vals.reduce((a, b) => a + b, 0) / vals.length
      );
    }
  } else if (p.city) {
    const { data: avgRows } = await supabase
      .from("properties_public")
      .select("price_usd")
      .ilike("city", p.city) // change to `%${p.city}%` if partial match desired
      .not("price_usd", "is", null)
      .limit(500);

    const vals = (avgRows ?? []).map((r) => r.price_usd as number);
    if (vals.length > 2) {
      neighborhood_avg_price = Math.round(
        vals.reduce((a, b) => a + b, 0) / vals.length
      );
    }
  }

  const payload = {
    ...p,
    images: (imgs ?? []).map((i) => ({ image_url: i.image_url })),
    nearby,
    neighborhood_avg_price,
  };

  return NextResponse.json(payload);
}
