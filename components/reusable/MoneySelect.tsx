// components/reusable/MoneySelect.tsx
"use client";
import * as React from "react";

const PRESETS = [150000, 250000, 350000, 500000, 750000, 1000000] as const;
const CUSTOM = "custom";

export default function MoneySelect({
  label = "Price",
  value,
  onChange,
  required,
  className,
}: {
  label?: string;
  value: number | null;
  onChange: (v: number | null) => void;
  required?: boolean;
  className?: string;
}) {
  const [mode, setMode] = React.useState<string>(
    value && PRESETS.includes(value as (typeof PRESETS)[number])
      ? String(value)
      : CUSTOM
  );
  const [custom, setCustom] = React.useState<string>(
    value && !PRESETS.includes(value as (typeof PRESETS)[number])
      ? String(value)
      : ""
  );

  React.useEffect(() => {
    if (mode === CUSTOM) {
      const n = Number(custom.replace(/[^\d]/g, ""));
      onChange(Number.isFinite(n) && n > 0 ? n : null);
    } else {
      onChange(Number(mode));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, custom]);

  return (
    <div className={className}>
      <label className="mb-1 block text-sm text-[#475569]">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="flex gap-2">
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="w-40 rounded-xl border border-black/10 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-[#73981D]"
          required={required && mode !== CUSTOM}
        >
          <option value="">Select</option>
          {PRESETS.map((p) => (
            <option key={p} value={p}>
              {p.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 0,
              })}
            </option>
          ))}
          <option value={CUSTOM}>Custom…</option>
        </select>

        {mode === CUSTOM && (
          <input
            inputMode="numeric"
            value={custom
              .replace(/[^\d]/g, "")
              .replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Enter amount"
            className="flex-1 rounded-xl border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-[#73981D]"
            required={required}
            aria-label="Custom price"
          />
        )}
      </div>
    </div>
  );
}
