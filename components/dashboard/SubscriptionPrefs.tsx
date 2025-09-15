"use client";

import { useState, useTransition } from "react";
import { updateMailingPref } from "@/app/utils/mailing-prefs";
import { Button } from "@/components/reusable/Button";

export default function SubscriptionPrefs({
  initialOptIn,
}: {
  initialOptIn: boolean;
}) {
  const [optIn, setOptIn] = useState<boolean>(initialOptIn);
  const [isPending, start] = useTransition();

  const save = (next: boolean) => {
    start(async () => {
      const fd = new FormData();
      fd.append("opted_in", String(next));
      const res = await updateMailingPref(fd);
      if (!res.ok) {
        alert(res.error ?? "Failed to save preference.");
        return;
      }
      setOptIn(next);
    });
  };

  return (
    <div className="rounded-2xl border bg-white/70 p-5 shadow-sm backdrop-blur">
      <h2 className="text-base font-semibold text-slate-900">
        Email Subscription
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Receive curated matches and market tips.
      </p>

      <div className="mt-4 flex items-center gap-3">
        <div
          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs ${
            optIn
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-slate-50 text-slate-700 border-slate-200"
          }`}
        >
          {optIn ? "Opted in" : "Opted out"}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant={optIn ? "accent" : "primary"}
            onClick={() => save(!optIn)}
            disabled={isPending}
          >
            {optIn ? "Opt out" : "Opt in"}
          </Button>
        </div>
      </div>

      {/* Note to future devs — this is a passive toggle only; no sending occurs here */}
      <p className="mt-2 text-[11px] text-slate-500">
        This setting is stored in your account. We won’t send emails until the
        service is enabled.
      </p>
    </div>
  );
}
