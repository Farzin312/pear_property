// app/api/properties/similar/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import type { PropertiesPublicRow, PropertyImageRow } from "@/app/types/db";

const qpSchema = z.object({
  property_id: z.string().uuid(),
});

export async function GET(req: Request) {
  const url = new URL(req.url);
  // ✅ client sends ?property_id=..., keep it that way
  const parsed = qpSchema.safeParse({
    property_id: url.searchParams.get("property_id"),
  });

  if (!parsed.success) {
    return NextResponse.json({ items: [] }, { status: 200 });
  }

  const supabase = await createSupabaseServerClient();

  // ✅ RPC expects _property_id (note the underscore)
  const { data: nearby, error: rpcErr } = await supabase.rpc(
    "nearby_properties",
    { _property_id: parsed.data.property_id }
  );

  if (rpcErr) {
    console.warn("[/api/properties/similar] nearby_properties error:", rpcErr);
  }

  const ids: string[] = Array.isArray(nearby)
    ? (nearby as { property_id: string }[]).map((n) => n.property_id)
    : [];

  if (ids.length === 0) {
    return NextResponse.json({ items: [] }, { status: 200 });
  }

  // ✅ Query real column names
  const { data: propsData, error: propsErr } = await supabase
    .from("properties_public")
    .select(
      "property_id, property_url_key, headline, marketing_summary, price_usd, city, state_region, bedrooms, bathrooms, interior_sqft, favorite_count"
    )
    .in("property_id", ids)
    .limit(24);

  if (propsErr) {
    console.warn("[/api/properties/similar] properties_public error:", propsErr);
  }

  type PubPick = Pick<
    PropertiesPublicRow,
    | "property_id"
    | "property_url_key"
    | "headline"
    | "marketing_summary"
    | "price_usd"
    | "city"
    | "state_region"
    | "bedrooms"
    | "bathrooms"
    | "interior_sqft"
    | "favorite_count"
  >;

  const props = (propsData ?? []) as PubPick[];

  if (props.length === 0) {
    return NextResponse.json({ items: [] }, { status: 200 });
  }

  // First image per property
  const { data: imgs, error: imgsErr } = await supabase
    .from("property_images")
    .select("image_id, property_id, image_url, sort_order")
    .in("property_id", props.map((p) => p.property_id))
    .order("sort_order", { ascending: true });

  if (imgsErr) {
    console.warn("[/api/properties/similar] images error:", imgsErr);
  }

  const firstImageByProp = new Map<string, string>();
  (imgs ?? []).forEach((im) => {
    const row = im as PropertyImageRow;
    if (!firstImageByProp.has(row.property_id)) {
      firstImageByProp.set(row.property_id, row.image_url);
    }
  });

  const items = props.map((p) => ({
    property_id: p.property_id,
    property_url_key: p.property_url_key,
    headline: p.headline ?? "Member listing",
    marketing_summary: p.marketing_summary ?? null,
    price_usd: p.price_usd ?? null,
    city: p.city ?? null,
    state_region: p.state_region ?? null,
    bedrooms: p.bedrooms ?? null,
    bathrooms: p.bathrooms ?? null,
    interior_sqft: p.interior_sqft ?? null,
    favorite_count: p.favorite_count ?? null,
    hero_image_url: firstImageByProp.get(p.property_id) ?? null,
  }));

  return NextResponse.json({ items }, { status: 200 });
}
