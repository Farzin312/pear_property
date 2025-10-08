"use client";

import { useMemo, useState } from "react";

export default function MortgageEstimator({
  price,
  className = "",
}: {
  price: number | null | undefined;
  className?: string;
}) {
  const [rate, setRate] = useState(6.9); // APR %
  const [downPct, setDownPct] = useState(20); // %
  const [years, setYears] = useState(30);

  const pmt = useMemo(() => {
    const p = Math.max(0, (price ?? 0) * (1 - downPct / 100));
    const n = Math.max(12, years * 12);
    const r = rate / 100 / 12;
    if (p === 0 || r === 0) return p / n;
    const a = r * Math.pow(1 + r, n);
    const b = Math.pow(1 + r, n) - 1;
    return p * (a / b);
  }, [price, rate, downPct, years]);

  const fmt = (n: number) =>
    n.toLocaleString(undefined, { maximumFractionDigits: 0 });

  return (
    <div
      className={`rounded-2xl border border-[#0F172A14] bg-white p-5 ${className}`}
    >
      <h3 className="text-base font-semibold text-[#0F172A]">
        Mortgage estimate
      </h3>

      <div className="mt-3 grid grid-cols-1 gap-3">
        <label className="flex items-center justify-between gap-3">
          <span className="text-sm text-[#475569]">Rate</span>
          <input
            type="range"
            min={3}
            max={10}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value))}
            className="w-40"
            aria-label="Interest rate"
          />
          <span className="w-14 text-right text-sm font-medium text-[#0F172A]">
            {rate.toFixed(1)}%
          </span>
        </label>

        <label className="flex items-center justify-between gap-3">
          <span className="text-sm text-[#475569]">Down</span>
          <input
            type="range"
            min={0}
            max={50}
            step={1}
            value={downPct}
            onChange={(e) => setDownPct(parseFloat(e.target.value))}
            className="w-40"
            aria-label="Down payment percent"
          />
          <span className="w-14 text-right text-sm font-medium text-[#0F172A]">
            {downPct}%
          </span>
        </label>

        <label className="flex items-center justify-between gap-3">
          <span className="text-sm text-[#475569]">Term</span>
          <input
            type="range"
            min={10}
            max={30}
            step={5}
            value={years}
            onChange={(e) => setYears(parseInt(e.target.value))}
            className="w-40"
            aria-label="Mortgage term in years"
          />
          <span className="w-14 text-right text-sm font-medium text-[#0F172A]">
            {years}y
          </span>
        </label>
      </div>

      <div className="mt-4 rounded-lg border border-[#0F172A14] bg-[#F9FAFB] p-3">
        <div className="text-[11px] uppercase tracking-wide text-[#475569]">
          Monthly (P&I)
        </div>
        <div className="text-lg font-semibold text-[#0F172A]">
          ${fmt(pmt || 0)}
        </div>
        <div className="mt-1 text-xs text-[#475569]">
          Est. on ${fmt((price ?? 0) * (1 - downPct / 100))} loan principal.
        </div>
      </div>
    </div>
  );
}
