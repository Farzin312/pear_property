// app/api/market/summary/route.ts
import { NextRequest, NextResponse } from "next/server";
import {
  fccBlockFromLatLon,
  censusPlaceFromLatLon,
  acsMedianBy,
  fredHpiForState,
} from "@/lib/market/freeSources";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));
  const stateName = url.searchParams.get("stateName") ?? ""; // for HPI search
  const year = Number(url.searchParams.get("year") ?? 2023);

  if (!Number.isFinite(lat) || !Number.isFinite(lon))
    return NextResponse.json({ error: "lat and lon required" }, { status: 400 });

  try {
    const fcc = await fccBlockFromLatLon(lat, lon); // state, county, tract
    const placeMaybe = await censusPlaceFromLatLon(lat, lon);

    const [tract, place, county, state] = await Promise.all([
      acsMedianBy("tract", { state: fcc.state, county: fcc.county, tract: fcc.tract }, year).catch(() => null),
      placeMaybe.place
        ? acsMedianBy("place", { state: fcc.state, place: placeMaybe.place }, year).catch(() => null)
        : null,
      acsMedianBy("county", { state: fcc.state, county: fcc.county }, year).catch(() => null),
      acsMedianBy("state", { state: fcc.state }, year).catch(() => null),
    ]);

    const hpi = stateName
      ? await fredHpiForState(stateName).catch(() => null)
      : null;

    return NextResponse.json({ tract, place, county, state, hpi });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
