import { NextResponse } from "next/server";

// Option A: hardcoded starter vocab (swap to DB later)
const VOCAB = [
  "Washer/Dryer", "Dishwasher", "Central Air", "Balcony",
  "Doorman", "Gym", "Elevator", "Hardwood Floors", "Garage",
  "Backyard", "Roof Deck", "Pet Friendly", "Pool", "Laundry Room",
  "Storage", "Fireplace", "Finished Basement", "In-Unit Laundry",
  "Garden", "Concierge", "Bike Storage", "Solar Panels"
];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  if (!q) return NextResponse.json([]);

  // simple rank: startsWith > includes
  const starts = VOCAB.filter(v => v.toLowerCase().startsWith(q));
  const includes = VOCAB.filter(v => !starts.includes(v) && v.toLowerCase().includes(q));
  const results = [...starts, ...includes].slice(0, 8);
  return NextResponse.json(results);
}
