// components/dashboard/SubscriptionPanel.tsx
"use client";

import { useTransition } from "react";
import { startBuyerCheckout, openBillingPortal } from "@/app/dashboard/actions";

type Sub = {
  status: string | null;
  current_period_end: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
} | null;

export default function SubscriptionPanel({
  subscription,
}: {
  subscription: Sub;
}) {
  const [pending, start] = useTransition();
  const active =
    subscription?.status === "active" || subscription?.status === "trialing";

  return (
    <section className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
      <div className="px-6 py-7 text-center">
        <h3 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
          Become a Member
        </h3>
        <p className="mx-auto mt-2 max-w-[50ch] text-sm leading-6 text-[#475569]">
          Unlock direct messages with sellers and view the complete members-only
          inventory tailored to your preferences.
        </p>

        {active ? (
          <div className="mx-auto mt-5 max-w-sm">
            <div className="rounded-xl border border-black/10 bg-[#f8fafc] px-4 py-2 text-sm text-[#0F172A]">
              Current status:{" "}
              <span className="font-medium">{subscription?.status}</span>
            </div>
            <button
              onClick={() =>
                start(async () => {
                  const url = await openBillingPortal();
                  if (url) window.location.href = url;
                })
              }
              disabled={pending}
              className="mt-4 w-full rounded-xl bg-[#73981D] px-4 py-2 text-sm font-semibold text-white outline-none ring-offset-2 hover:brightness-95 focus:ring-2 focus:ring-[#73981D]"
            >
              {pending ? "Opening…" : "Manage Billing"}
            </button>
          </div>
        ) : (
          <div className="mx-auto mt-5 max-w-sm">
            <button
              onClick={() =>
                start(async () => {
                  const url = await startBuyerCheckout();
                  if (url) window.location.href = url;
                })
              }
              disabled={pending}
              className="w-full rounded-xl bg-[#D97913] px-4 py-2 text-sm font-semibold text-white outline-none ring-offset-2 hover:brightness-95 focus:ring-2 focus:ring-[#D97913]"
            >
              {pending ? "Preparing…" : "Start Membership"}
            </button>
            <p className="mt-3 text-[11px] text-[#64748b]">
              Secure billing is handled by Stripe. Card details are never stored
              on our servers.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
