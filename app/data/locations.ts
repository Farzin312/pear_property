export type CityKey = "Manhattan" | "Brooklyn" | "Queens" | "Bronx" | "Staten Island";

export const CITIES: CityKey[] = [
  "Manhattan",
  "Brooklyn",
  "Queens",
  "Bronx",
  "Staten Island",
];

// Starter neighborhoods (add more later)
export const NEIGHBORHOODS: Record<CityKey, string[]> = {
  Manhattan: ["Upper East Side", "Upper West Side", "Harlem", "Chelsea", "SoHo"],
  Brooklyn: ["Williamsburg", "Brooklyn Heights", "Park Slope", "Bushwick"],
  Queens: ["Astoria", "Long Island City", "Flushing", "Forest Hills"],
  Bronx: ["Riverdale", "Fordham", "Mott Haven"],
  "Staten Island": ["St. George", "Great Kills", "Tottenville"],
};
