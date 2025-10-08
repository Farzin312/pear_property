import { z } from "zod";

export const EstimateInputSchema = z.object({
  streetAddress: z.string().min(3, "Please enter a valid street address."),
  city: z.string().min(2, "Enter a city."),
  state: z.string().min(2, "Enter a state."),
  postalCode: z.string().min(3, "Enter a ZIP code."),
  propertyType: z.enum(["House", "Condo", "Co-op", "Multi-family", "Townhouse"]),
  bedrooms: z.number().min(0).max(20),
  bathrooms: z.number().min(0).max(20),
  interiorSqft: z.number().min(100).max(30000),
  condition: z.enum(["Excellent", "Good", "Average", "Needs work"]),
  recentRenovations: z.string().default("None"),
  yearBuilt: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export type EstimateInput = z.infer<typeof EstimateInputSchema>;
