// components/dashboard/KpiStat.tsx
type Tone = "pear" | "accent" | "ink" | "slate";

export default function KpiStat({
  label,
  value,
  tone = "pear",
}: {
  label: string;
  value: number;
  tone?: Tone;
}) {
  const toneRing: Record<Tone, string> = {
    pear: "ring-[#73981D33]",
    accent: "ring-[#D9791333]",
    ink: "ring-[#0F172A22]",
    slate: "ring-[#47556922]",
  };
  const wash: Record<Tone, string> = {
    pear: "bg-[#73981D0D]",
    accent: "bg-[#D979130D]",
    ink: "bg-[#0F172A08]",
    slate: "bg-[#47556908]",
  };

  return (
    <div
      className={`rounded-2xl border border-black/10 bg-white p-4 shadow-sm ring-1 ${toneRing[tone]}`}
    >
      <div className="text-xs text-[#475569]">{label}</div>
      <div className="mt-1 inline-flex items-end gap-2">
        <div className="text-2xl font-bold text-[#0F172A]">{value}</div>
        <span
          className={`rounded-md px-1.5 py-0.5 text-[10px] ${wash[tone]} text-[#0F172A]`}
        >
          30-day view
        </span>
      </div>
    </div>
  );
}
