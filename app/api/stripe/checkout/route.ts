import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { Env } from "@/lib/zod/env";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
// Ensure cookies are read at request-time (not cached)
export const dynamic = "force-dynamic";

export async function POST() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data: existing } = await supabase
    .from("buyer_subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const successUrl = `${Env.NEXT_PUBLIC_URL}/account/billing?status=success`;
  const cancelUrl  = `${Env.NEXT_PUBLIC_URL}/pricing?canceled=1`;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: Env.STRIPE_PRICE_BUYER_MONTHLY, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    customer: existing?.stripe_customer_id ?? undefined,
    customer_email: existing?.stripe_customer_id ? undefined : user.email ?? undefined,
    allow_promotion_codes: true,
    billing_address_collection: "auto",
    client_reference_id: user.id,
    subscription_data: { metadata: { user_id: user.id } },
    metadata: { user_id: user.id },
    //automatic_tax: { enabled: true },
  });

  return NextResponse.json({ url: session.url }, { status: 200 });
}
