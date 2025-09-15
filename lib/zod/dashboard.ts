import { z } from "zod";

export const PropertyRow = z.object({
  property_id: z.string(),
  property_url_key: z.string(),
  headline: z.string(),
  price_usd: z.number().nullable(),
  city: z.string().nullable(),
  state_region: z.string().nullable(),
  bedrooms: z.number().nullable(),
  bathrooms: z.number().nullable(),
  interior_sqft: z.number().nullable(),
  favorite_count: z.number().nullable(),
  seller_user_id: z.string().nullable().optional(),
  hero_image_url: z.string().nullable().optional(),
});
export type PropertyRow = z.infer<typeof PropertyRow>;

export const MembershipStatus = z.object({
  is_buyer: z.boolean().nullable().optional(),
  status: z.string().nullable().optional(),
  current_period_end: z.string().nullable().optional(), // ISO
});
export type MembershipStatus = z.infer<typeof MembershipStatus>;

export const ConversationUpsertInput = z.object({
  property_id: z.string().min(1),
});

export const MailingPrefInput = z.object({
  opted_in: z.boolean(),
});
