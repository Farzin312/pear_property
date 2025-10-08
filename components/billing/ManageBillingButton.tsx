"use client";

import { useState } from "react";
import { Button } from "@/components/reusable/Button";

export default function ManageBillingButton({
  className = "",
}: {
  className?: string;
}) {
  const [loading, setLoading] = useState(false);
  const onClick = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const json = await res.json();
      if (json.url) window.location.href = json.url;
    } finally {
      setLoading(false);
    }
  };
  return (
    <Button
      variant="accent"
      onClick={onClick}
      className={className}
      aria-label="Manage billing in Stripe"
      disabled={loading}
    >
      {loading ? "Opening..." : "Manage Billing"}
    </Button>
  );
}
