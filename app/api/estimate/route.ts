import "server-only";
import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { EstimateInputSchema } from "@/lib/zod/estimate";

export const runtime = "nodejs";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const BodySchema = z.object({ input: EstimateInputSchema });
const clamp = (n: number) => Math.max(50_000, Math.min(n, 50_000_000));

/** Base PPSF by area (NYC-ish) */
function basePpsfByCity(str: string) {
  const city = (str || "").toLowerCase();
  if (city.includes("manhattan")) return 1200;
  if (city.includes("brooklyn")) return 800;
  if (city.includes("queens")) return 600;
  if (city.includes("bronx")) return 420;
  if (city.includes("staten")) return 380;
  return 500;
}

/** Simple PPSF heuristic (property-adjusted) */
function heuristicRange(input: z.infer<typeof EstimateInputSchema>) {
  const base = basePpsfByCity(input.city);

  const typeFactor =
    input.propertyType === "Condo" ? 1.15 :
    input.propertyType === "Co-op" ? 0.95 :
    input.propertyType === "Multi-family" ? 1.05 :
    input.propertyType === "Townhouse" ? 1.10 : 1;

  const conditionFactor =
    input.condition === "Excellent" ? 1.15 :
    input.condition === "Good" ? 1.05 :
    input.condition === "Needs work" ? 0.85 : 1;

  const sizeFactor = input.interiorSqft > 2000 ? 0.93 : input.interiorSqft < 700 ? 1.07 : 1;

  const ppsf = base * typeFactor * conditionFactor * sizeFactor;
  const mid = ppsf * input.interiorSqft;
  const spread = /kitchen|bath|reno|renovat|updated|gut/i.test(input.recentRenovations) ? 0.10 : 0.14;

  const low = clamp(Math.round(mid * (1 - spread)));
  const high = clamp(Math.round(mid * (1 + spread)));

  return {
    low,
    high,
    rationale:
      "Range estimated from typical NYC price-per-square-foot for your area and adjusted for property type, size, and condition.",
  };
}

/** Neighborhood/Borough baseline (gentler adjustments) */
function areaBaseline(input: z.infer<typeof EstimateInputSchema>) {
  const base = basePpsfByCity(input.city);
  // keep it gentler than property-specific range
  const gentleType =
    input.propertyType === "Condo" ? 1.05 :
    input.propertyType === "Townhouse" ? 1.05 :
    input.propertyType === "Co-op" ? 0.98 :
    input.propertyType === "Multi-family" ? 1.03 : 1;

  const ppsf = base * gentleType;
  const mid = ppsf * (Number.isFinite(input.interiorSqft) ? input.interiorSqft : 1200);
  const spread = 0.10; // tighter neighborhood band

  const low = clamp(Math.round(mid * (1 - spread)));
  const high = clamp(Math.round(mid * (1 + spread)));

  // label (use provided city; allow boroughs)
  const label = input.city ? `${input.city} typical` : "Neighborhood typical";

  return { label, low, high };
}

export async function POST(req: Request) {
  try {
    const { input } = BodySchema.parse(await req.json());

    const systemPrompt =
      `Estimate a PRESENT-MARKET list price RANGE for a USA property using ONLY the user details.\n` +
      `Respond STRICTLY as JSON with keys: low (number), high (number), rationale (string).\n` +
      `Be conservative but useful. Avoid legal/appraisal language.`;

    const userPrompt = [
      `Address: ${input.streetAddress}, ${input.city}, ${input.state} ${input.postalCode}`,
      `Type: ${input.propertyType}`,
      `Beds/Baths: ${input.bedrooms}/${input.bathrooms}`,
      `Interior Sq Ft: ${input.interiorSqft}`,
      `Condition: ${input.condition}`,
      `Renovations: ${input.recentRenovations || "None"}`,
      input.yearBuilt ? `Year Built: ${input.yearBuilt}` : null,
      input.notes ? `Notes: ${input.notes}` : null,
      ``,
      `Return JSON ONLY.`,
    ].filter(Boolean).join("\n");

    let low: number | undefined, high: number | undefined, rationale: string | undefined;

    try {
      const completion = await openai.chat.completions.create({
        // pick a model you actually have
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" as const },
        max_tokens: 500,
      });

      const raw = completion.choices?.[0]?.message?.content ?? "{}";
      const parsed = JSON.parse(raw);

      low = Number(parsed?.low);
      high = Number(parsed?.high);
      rationale = typeof parsed?.rationale === "string" ? parsed.rationale : undefined;
    } catch {
      // swallow model errors; fallback below
    }

    const area = areaBaseline(input);

    // Validate; if not good, fallback
    if (
      typeof low !== "number" ||
      typeof high !== "number" ||
      !isFinite(low) ||
      !isFinite(high) ||
      low <= 0 ||
      high <= 0 ||
      high < low ||
      !rationale
    ) {
      const h = heuristicRange(input);
      return NextResponse.json({ low: h.low, high: h.high, rationale: h.rationale, area });
    }

    return NextResponse.json({
      low: clamp(Math.round(low)),
      high: clamp(Math.round(high)),
      rationale: rationale.slice(0, 1200),
      area,
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("Estimate API error:", err);
    // final guard: return heuristic if request included valid input
    try {
      const { input } = await req.json();
      const parsed = EstimateInputSchema.safeParse(input);
      if (parsed.success) {
        const h = heuristicRange(parsed.data);
        const area = areaBaseline(parsed.data);
        return NextResponse.json({ low: h.low, high: h.high, rationale: h.rationale, area });
      }
    } catch {}
    return NextResponse.json({ error: "Estimate temporarily unavailable." }, { status: 500 });
  }
}
