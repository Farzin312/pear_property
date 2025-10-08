import { z } from "zod";

/** DB enums */
export const PropertyTypeEnum = z.enum([
  "single_family",
  "multi_family",
  "condo",
  "townhouse",
  "land",
  "coop",
  "manufactured",
]);

export const MarketStatusEnum = z.enum([
  "published",
  "pending",
  "under_contract",
  "sold",
  "off_market",
]);

export const VisibilityEnum = z.enum(["public", "members_only"]);

const UrlSchema = z.string().url();

/** Create draft — explicit address pieces required (Google is autocomplete only) */
export const ListingDraftSchema = z.object({
  headline: z.string().min(3).max(160),
  price_usd: z.number().int().positive(),
  bedrooms: z.number().int().min(0).nullable(),     // no max cap
  bathrooms: z.number().int().min(0).nullable(),    // no max cap
  interior_sqft: z.number().int().min(0).nullable(),
  property_type: PropertyTypeEnum,
  amenities: z.array(z.string().trim()).max(50),
  image_urls: z.array(UrlSchema).max(30),
  listing_visibility: VisibilityEnum.default("public"),

  // Explicit address inputs (required)
  address_line1: z.string().min(1),
  address_line2: z.string().optional().nullable(),
  city: z.string().min(1),
  state_region: z.string().min(1),
  postal_code: z.string().min(1),

  // Coordinates are optional; map marker can be refined later
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
});

/** Update listing — partial updates OK */
export const ListingUpdateSchema = z.object({
  property_id: z.string().uuid(),
  headline: z.string().min(3).max(160).optional(),
  price_usd: z.number().int().positive().optional(),
  bedrooms: z.number().int().min(0).nullable().optional(),
  bathrooms: z.number().int().min(0).nullable().optional(),
  interior_sqft: z.number().int().min(0).nullable().optional(),
  property_type: PropertyTypeEnum.optional(),
  amenities: z.array(z.string().trim()).max(50).optional(),
  listing_visibility: VisibilityEnum.optional(),

  // Address pieces (editable individually)
  address_line1: z.string().nullable().optional(),
  address_line2: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  state_region: z.string().nullable().optional(),
  postal_code: z.string().nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
});

export type MarketStatus = z.infer<typeof MarketStatusEnum>;
export type Visibility = z.infer<typeof VisibilityEnum>;
export type PropertyType = z.infer<typeof PropertyTypeEnum>;
