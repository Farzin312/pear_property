// app/api/stripe/webhook/route.ts
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import type Stripe from "stripe"; // 👈 import the Stripe type namespace
import { Env } from "@/lib/zod/env";
import { upsertBuyerSubscription } from "@/lib/db/subscriptions";

// Use Node runtime, and read the RAW body via req.text() for signature verification.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const sig = (await headers()).get("stripe-signature"); // 👈 added await
  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const raw = await req.text();
  let event: Stripe.Event; // 👈 use Stripe.Event type

  try {
    event = stripe.webhooks.constructEvent(raw, sig, Env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Invalid signature: ${errorMessage}` }, { status: 400 });
  }

  try {
    await handleEvent(event);
    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    if (err instanceof Error) {
      console.error("Webhook handler error:", err.message);
    } else {
      console.error("Webhook handler error:", err);
    }
    return NextResponse.json({ error: "Webhook handler error" }, { status: 500 });
  }
}

async function handleEvent(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed":
      await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
      break;

    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await handleSubscriptionUpdate(event.data.object as Stripe.Subscription);
      break;

    default:
      // No-op for other events
      break;
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : session.subscription?.id;

  const customerId =
    typeof session.customer === "string"
      ? session.customer
      : session.customer?.id;

  if (!subscriptionId || !customerId) return;

  const sub = await stripe.subscriptions.retrieve(subscriptionId) as Stripe.Subscription;

  const userId =
    sub.metadata?.user_id ||
    session.metadata?.user_id ||
    session.client_reference_id ||
    "";

  if (!userId) return;

  await upsertBuyerSubscription({
    user_id: userId,
    stripe_customer_id: customerId,
    stripe_subscription_id: sub.id,
    status: sub.status,
    current_period_end: "current_period_end" in sub && sub.current_period_end
      ? new Date(Number(sub.current_period_end) * 1000).toISOString()
      : null,
  });
}

async function handleSubscriptionUpdate(sub: Stripe.Subscription) {
  const userId = sub.metadata?.user_id;
  if (!userId) return;

  await upsertBuyerSubscription({
    user_id: userId,
    stripe_customer_id:
      typeof sub.customer === "string" ? sub.customer : sub.customer.id,
    stripe_subscription_id: sub.id,
    status: sub.status,
    current_period_end: "current_period_end" in sub && sub.current_period_end
      ? new Date(Number(sub.current_period_end) * 1000).toISOString()
      : null,
  });
}
