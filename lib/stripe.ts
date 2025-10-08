import Stripe from "stripe";
import { Env } from "./zod/env";

export const stripe = new Stripe(Env.STRIPE_SECRET_KEY, {
  // Use the version bundled with the SDK; omit explicit apiVersion for safety.
});
