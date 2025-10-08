import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 30;

/**
 * GET /api/google/places/details?place_id=...&session_token=...
 * Returns { streetAddress, city, state, postalCode }
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const placeId = (searchParams.get("place_id") || "").trim();
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;

  if (!apiKey) return NextResponse.json({ error: "Missing API key" }, { status: 500 });
  if (!placeId) return NextResponse.json({}, { status: 200 });

  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`;
  const headers = {
    "X-Goog-Api-Key": apiKey,
    "X-Goog-FieldMask": "id,formattedAddress,addressComponents",
  };

  const res = await fetch(url, { method: "GET", headers, next: { revalidate } });
  if (!res.ok) return NextResponse.json({}, { status: 200 });

  type AddressComponent = { longText?: string; shortText?: string; types?: string[] };
  type PlaceResp = { formattedAddress?: string; addressComponents?: AddressComponent[] };
  const data = (await res.json()) as PlaceResp;
  const comps = data.addressComponents || [];
  const byType = (t: string) => comps.find((c) => (c.types || []).includes(t)) || undefined;
  const getText = (c?: AddressComponent, pref: "short" | "long" = "short") =>
    pref === "short" ? c?.shortText || c?.longText || "" : c?.longText || c?.shortText || "";

  const streetNumber = getText(byType("street_number"), "long");
  const route = getText(byType("route"), "long");
  const postalCode = getText(byType("postal_code"), "short");
  const admin1 = getText(byType("administrative_area_level_1"), "short");
  const admin2 = getText(byType("administrative_area_level_2"), "long");
  const locality = getText(byType("locality"), "long");
  const sublocality = getText(byType("sublocality"), "long");
  const postalTown = getText(byType("postal_town"), "long");
  const neighborhood = getText(byType("neighborhood"), "long");

  const NYC_COUNTY_TO_BOROUGH: Record<string, string> = {
    "New York County": "Manhattan",
    "Kings County": "Brooklyn",
    "Queens County": "Queens",
    "Bronx County": "Bronx",
    "Richmond County": "Staten Island",
  };

  const streetAddress = [streetNumber, route].filter(Boolean).join(" ").trim();
  const city =
    locality || sublocality || neighborhood || postalTown || NYC_COUNTY_TO_BOROUGH[admin2] || "";

  const out = {
    streetAddress,
    city,
    state: admin1 || "",
    postalCode: postalCode || "",
  };

  if ((!out.city || !out.postalCode || !out.streetAddress) && data.formattedAddress) {
    const parsed = parseFromFormatted(data.formattedAddress, out.state);
    out.streetAddress ||= parsed.streetAddress;
    out.city ||= parsed.city;
    out.postalCode ||= parsed.postalCode;
  }

  return NextResponse.json(out);
}

function parseFromFormatted(
  formatted: string,
  stateFromApi: string
): { streetAddress: string; city: string; postalCode: string } {
  const raw = (formatted || "").replace(/\s+/g, " ").trim();
  const streetAddress = (raw.split(",")[0] || "").trim();
  const mZip = raw.match(/\b(\d{5})(-\d{4})?\b/);
  const postalCode = mZip ? mZip[1] : "";
  let city = "";
  const mState = raw.match(new RegExp(`,\\s*([^,]+)\\s+${stateFromApi}\\b`));
  if (mState && mState[1]) {
    city = mState[1].trim();
  } else {
    city = (raw.split(",")[1] || "").trim();
  }
  return { streetAddress, city, postalCode };
}
