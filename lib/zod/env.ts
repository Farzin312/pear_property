import { z } from "zod";

const EnvSchema = z.object({
  // site
  NEXT_PUBLIC_URL: z.string().url(),

  // stripe
  STRIPE_SECRET_KEY: z.string().min(10),
  STRIPE_WEBHOOK_SECRET: z.string().min(10),
  // Must be a Stripe "price" id (price_...)
  STRIPE_PRICE_BUYER_MONTHLY: z.string().regex(/^price_/,
    "Expected a Stripe price id like price_123, not a Payment Link URL"),

  // supabase
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(10),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10), // server-only
});

const raw = {
  NEXT_PUBLIC_URL: process.env.NEXT_PUBLIC_URL?.replace(/\/+$/,""), // strip trailing slash
  STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
  STRIPE_PRICE_BUYER_MONTHLY: process.env.STRIPE_PRICE_BUYER_MONTHLY,

  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  // IMPORTANT: keep this name consistent everywhere
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SERVICE_ROLE_KEY,
};

export const Env = EnvSchema.parse(raw);

// Handy export if you build absolute URLs elsewhere
export const SITE_URL = Env.NEXT_PUBLIC_URL;
