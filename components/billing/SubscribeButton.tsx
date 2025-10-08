"use client";

import { useState } from "react";
import { Button } from "@/components/reusable/Button";

export default function SubscribeButton({
  label = "Start Membership",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);

  const onClick = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const json = await res.json();
      if (json.url) window.location.href = json.url;
      else throw new Error(json.error || "Unable to create checkout session");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={onClick}
      className={className}
      aria-label="Start buyer membership"
      disabled={loading}
    >
      {loading ? "Redirecting..." : label}
    </Button>
  );
}
