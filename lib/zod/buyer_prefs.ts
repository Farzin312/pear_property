// lib/zod/buyer_prefs.ts
import { z } from "zod";

export const BuyerPrefsSchema = z.object({
  price_min: z.number().int().min(0).nullable(),
  price_max: z.number().int().min(0).nullable(),
  bedrooms_min: z.number().int().min(0).nullable(),
  bathrooms_min: z.number().int().min(0).nullable(),
  preferred_locations: z.array(z.string().min(1)).nullable(),
  desired_amenities: z.array(z.string().min(1)).nullable(),
});

export type BuyerPrefsInput = z.infer<typeof BuyerPrefsSchema>;
