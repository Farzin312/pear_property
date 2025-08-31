"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/reusable/Button";

type Props = {
  primaryHref: string;
  primaryLabel: string;
  primaryVariant?: "primary" | "accent" | "neutral";
  secondaryHref?: string;
  secondaryLabel?: string;
  secondaryVariant?: "primary" | "accent" | "neutral";
  size?: "sm" | "md" | "lg";
  className?: string;
};

export default function ClientCTA({
  primaryHref,
  primaryLabel,
  primaryVariant = "primary",
  secondaryHref,
  secondaryLabel,
  secondaryVariant = "neutral",
  size = "lg",
  className = "",
}: Props) {
  const router = useRouter();
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <Button
        variant={primaryVariant}
        size={size}
        onClick={() => router.push(primaryHref)}
      >
        {primaryLabel}
      </Button>
      {secondaryHref && secondaryLabel ? (
        <Button
          variant={secondaryVariant}
          size={size}
          onClick={() => router.push(secondaryHref)}
        >
          {secondaryLabel}
        </Button>
      ) : null}
    </div>
  );
}
