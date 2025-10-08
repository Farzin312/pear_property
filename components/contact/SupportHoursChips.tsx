"use client";

import { useMemo, useState } from "react";
import { Clock3, ChevronDown } from "lucide-react";

type Hour = { label: string; open: string | null; close: string | null };
type Props = { hours: Hour[] };

function todayET(): number {
  const d = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/New_York" })
  );
  return d.getDay(); // 0..6
}

export default function SupportHoursChips({ hours }: Props) {
  const today = useMemo(() => todayET(), []);
  const [active, setActive] = useState<number>(today);

  const sel = hours[active];
  const text = sel.open && sel.close ? `${sel.open}–${sel.close}` : "Closed";

  return (
    <div>
      {/* Mobile: today prominent + collapsible weekly list */}
      <div className="sm:hidden">
        <div className="flex items-center gap-2 rounded-xl bg-slate-900/5 p-3">
          <Clock3 className="h-4 w-4" />
          <span className="text-sm">
            <strong>{hours[today].label}:</strong>{" "}
            {hours[today].open && hours[today].close
              ? `${hours[today].open}–${hours[today].close}`
              : "Closed"}{" "}
            <span className="text-slate-500">ET</span>
          </span>
        </div>

        <details className="group mt-2 rounded-xl border border-black/10 bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2 text-sm">
            Weekly hours
            <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
          </summary>
          <ul className="divide-y divide-black/5">
            {hours.map((d, i) => {
              const isToday = i === today;
              return (
                <li
                  key={d.label}
                  className="flex items-center justify-between px-3 py-2 text-sm"
                >
                  <span
                    className={
                      isToday
                        ? "font-semibold text-slate-900"
                        : "text-slate-700"
                    }
                  >
                    {d.label}
                  </span>
                  <span className={isToday ? "font-semibold" : ""}>
                    {d.open && d.close ? `${d.open}–${d.close}` : "Closed"}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="px-3 pb-3 pt-2 text-xs text-slate-500">
            Times shown in ET.
          </div>
        </details>
      </div>

      {/* Desktop: interactive chips + readout */}
      <div className="hidden sm:block">
        <div className="grid grid-cols-7 gap-1.5">
          {hours.map((d, i) => {
            const isToday = i === today;
            const isActive = i === active;
            const closed = !d.open;
            return (
              <button
                key={d.label}
                type="button"
                onClick={() => setActive(i)}
                className={[
                  "rounded-lg px-2 py-1.5 text-xs font-medium transition",
                  isActive
                    ? "bg-slate-900 text-white"
                    : "bg-white ring-1 ring-black/10 text-slate-700 hover:bg-slate-50",
                  closed ? "opacity-60" : "",
                  isToday && !isActive ? "ring-1 ring-[#73981D]" : "",
                ].join(" ")}
                title={closed ? "Closed" : `${d.open}–${d.close} ET`}
                aria-pressed={isActive}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-2 text-sm text-slate-700">
          <Clock3 className="h-4 w-4" />
          <span>
            <strong>{sel.label}:</strong> {text}{" "}
            <span className="text-slate-500">ET</span>
          </span>
        </div>
      </div>
    </div>
  );
}
