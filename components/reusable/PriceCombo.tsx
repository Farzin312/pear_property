"use client";

import * as React from "react";
import ComboInput from "./ComboInput";
import { buildPriceSteps } from "@/app/data/priceSteps";

function formatUSD(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function parseCurrencyToNumber(input: string): number | "" {
  const digits = input.replace(/[^\d]/g, "");
  if (!digits) return "";
  // avoid leading zeros weirdness
  const n = Number(digits);
  return Number.isNaN(n) ? "" : n;
}

type Props = {
  id: string;
  name: string;
  label: string;
  value: number | "";
  onChange: (v: number | "") => void;
  step?: number; // default 25k
  max?: number; // default 5M
  min?: number; // default 0
  disabled?: boolean;
};

export default function PriceCombo({
  id,
  name,
  label,
  value,
  onChange,
  step = 25_000,
  max = 5_000_000,
  min = 0,
  disabled,
}: Props) {
  const options = React.useMemo(
    () =>
      buildPriceSteps({ min, max, step }).map((v) => ({
        label: formatUSD(v),
        value: v,
      })),
    [min, max, step]
  );

  // Display formatted string; still pass clean numbers upward
  const display = value === "" ? "" : formatUSD(value);

  return (
    <ComboInput
      id={id}
      name={name}
      label={label}
      placeholder="$"
      value={display}
      onChange={(raw) => {
        const parsed = parseCurrencyToNumber(raw);
        onChange(parsed);
      }}
      options={options}
      // text mode for nicer UX (no arrows); still numeric keyboard on mobile
      type="text"
      inputMode="numeric"
      disabled={disabled}
    />
  );
}
