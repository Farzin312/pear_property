import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json([]);

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "10");
   url.searchParams.set("countrycodes", "us");

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": "PropertyPear/1.0 (contact@propertypear.com)" },
    cache: "no-store",
  });

  if (!res.ok) return NextResponse.json([]);

  interface LocationData {
    address?: {
      city?: string;
      town?: string;
      village?: string;
      hamlet?: string;
      neighbourhood?: string;
      state?: string;
      region?: string;
      state_district?: string;
      county?: string;
    };
    display_name?: string;
  }

  const data: LocationData[] = await res.json();

  const names = data.map((d) => {
    const a = d.address || {};
    // Prefer City, then Town/Village, then neighborhood, plus state/region if present
    const cityish = a.city || a.town || a.village || a.hamlet || a.neighbourhood || d.display_name?.split(",")[0];
    const state = a.state || a.region || a.state_district || a.county || "";
    return [cityish, state].filter(Boolean).join(", ");
  });

  // de-dup and trim empties
  const uniq = Array.from(new Set(names.filter(Boolean)));
  return NextResponse.json(uniq.slice(0, 8));
}
