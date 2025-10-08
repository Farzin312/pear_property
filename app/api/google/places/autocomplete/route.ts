// app/api/google/places/autocomplete/route.ts
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 30;

type AutocompleteOut = Array<{ id: string; placeId: string; label: string }>;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const input = (searchParams.get("input") || "").trim();
  const sessionToken = (searchParams.get("session_token") || "").trim();

  if (input.length < 3) return NextResponse.json<AutocompleteOut>([]);

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) return NextResponse.json<AutocompleteOut>([], { status: 500 });

  const url = "https://places.googleapis.com/v1/places:autocomplete";
  const body = {
    input,
    sessionToken: sessionToken || undefined,
    includeQueryPredictions: false, // keep strict
    locationBias: {
      rectangle: {
        low: { latitude: 40.477399, longitude: -74.25909 },
        high: { latitude: 40.917577, longitude: -73.700272 },
      },
    },
    // types: ["street_address"], // optional narrowing
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "X-Goog-Api-Key": apiKey,
      // IMPORTANT: v1 returns `suggestions[].placePrediction`
      "X-Goog-FieldMask":
        "suggestions.placePrediction.placeId,suggestions.placePrediction.text",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    next: { revalidate },
  });

  if (!res.ok) return NextResponse.json<AutocompleteOut>([]);

  type ApiResp = {
    suggestions?: Array<{
      placePrediction?: {
        placeId?: string;
        text?: { text?: string };
      };
    }>;
  };

  const data = (await res.json()) as ApiResp;

  const out: AutocompleteOut =
    data.suggestions
      ?.map((s, i) => {
        const p = s.placePrediction;
        return {
          id: p?.placeId || String(i),
          placeId: p?.placeId || "",
          label: p?.text?.text || "",
        };
      })
      .filter((x) => x.placeId && x.label) ?? [];

  return NextResponse.json(out.slice(0, 8));
}
