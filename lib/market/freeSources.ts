// lib/market/freeSources.ts
// Utilities to fetch free nationwide signals: ACS medians (tract/place/county/state) + FHFA HPI via FRED.
// All functions strictly typed; no `any`.

type Fips = { state: string; county?: string; tract?: string; place?: string };

export type MedianValue = {
  geography: "tract" | "place" | "county" | "state";
  fips: Fips;
  year: number; // ACS 5-year vintage year (e.g., 2023)
  median_value_usd: number | null;
};

export type HpiObservation = { date: string; value: number };
export type HpiSeries = {
  id: string;
  title: string;
  unit: string;
  freq: string;
  observations: HpiObservation[];
};

const ACS_YEAR_DEFAULT = 2023;

// Simple fetch wrapper
async function j<T>(url: string): Promise<T> {
  const res = await fetch(url, { next: { revalidate: 60 * 60 * 24 } }); // cache 1 day
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return (await res.json()) as T;
}

// Convert lat/lon to state/county/tract via FCC
export async function fccBlockFromLatLon(lat: number, lon: number): Promise<{
  state: string;
  county: string;
  tract: string;
}> {
  const url = `https://geo.fcc.gov/api/census/block/find?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lon)}&format=json`;
  const data = await j<{
    County: { FIPS: string };
    State: { FIPS: string };
    Block: { FIPS: string };
  }>(url);

  const state = data.State.FIPS.slice(0, 2);
  const county = data.County.FIPS.slice(2, 5);
  const tract = data.Block.FIPS.slice(5, 11); // 6-digit tract
  return { state, county, tract };
}

// Optionally find Place FIPS (city/borough) via Census Geocoder
export async function censusPlaceFromLatLon(lat: number, lon: number): Promise<{ place?: string; state?: string }> {
  const url = `https://geocoding.geo.census.gov/geocoder/geographies/coordinates?x=${encodeURIComponent(
    lon
  )}&y=${encodeURIComponent(
    lat
  )}&benchmark=2020&vintage=2020&format=json`;
  const data = await j<{
    result: { geographies: { Places?: { GEOID: string }[]; States?: { STATES?: string }[] } };
  }>(url);

  const placeGeo = data?.result?.geographies?.Places?.[0];
  const place = placeGeo?.GEOID;
  return place ? { place, state: place.slice(0, 2) } : {};
}

function parseAcsNumber(s: string | null | undefined): number | null {
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

// ACS median (B25077_001E): owner-occupied housing median value
export async function acsMedianBy(
  level: "tract" | "place" | "county" | "state",
  fips: Fips,
  year: number = ACS_YEAR_DEFAULT
): Promise<MedianValue> {
  const base = `https://api.census.gov/data/${year}/acs/acs5`;
  const cols = "B25077_001E";
  let url = "";

  if (level === "state" && fips.state) {
    url = `${base}?get=${cols}&for=state:${fips.state}`;
  } else if (level === "county" && fips.state && fips.county) {
    url = `${base}?get=${cols}&for=county:${fips.county}&in=state:${fips.state}`;
  } else if (level === "place" && fips.state && fips.place) {
    url = `${base}?get=${cols}&for=place:${fips.place}&in=state:${fips.state}`;
  } else if (level === "tract" && fips.state && fips.county && fips.tract) {
    url = `${base}?get=${cols}&for=tract:${fips.tract}&in=state:${fips.state}+county:${fips.county}`;
  } else {
    throw new Error("Missing FIPS for requested level");
  }

  const rows = await j<[string, string[]] | string[][]>(url);
  // first row is header
  const arr = rows as string[][];
  const v = parseAcsNumber(arr[1]?.[0]);
  return { geography: level, fips, year, median_value_usd: v };
}

// FRED search for a suitable HPI series for a state (fallback to state-wide)
// We keep it simple: search “House Price Index for <STATE_NAME>” and pick first.
export async function fredHpiForState(
  stateName: string
): Promise<HpiSeries | null> {
  const key = process.env.FRED_API_KEY;
  if (!key) return null;

  // 1) search
  const q = encodeURIComponent(`House Price Index for ${stateName}`);
  const searchUrl = `https://api.stlouisfed.org/fred/series/search?search_text=${q}&api_key=${key}&file_type=json`;
  const search = await j<{ seriess?: { id: string; title: string; frequency_short: string; units_short: string }[] }>(
    searchUrl
  );

  const hit = search.seriess?.find((s) => /House Price Index/i.test(s.title));
  if (!hit) return null;

  // 2) observations
  const obsUrl = `https://api.stlouisfed.org/fred/series/observations?series_id=${encodeURIComponent(
    hit.id
  )}&api_key=${key}&file_type=json`;
  const obs = await j<{ observations: { date: string; value: string }[] }>(obsUrl);

  return {
    id: hit.id,
    title: hit.title,
    unit: hit.units_short,
    freq: hit.frequency_short,
    observations: obs.observations
      .map((o) => ({ date: o.date, value: Number(o.value) }))
      .filter((o) => Number.isFinite(o.value)),
  };
}
