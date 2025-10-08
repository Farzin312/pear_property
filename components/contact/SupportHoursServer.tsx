// components/contact/SupportHoursServer.tsx
import SupportHoursChips from "./SupportHoursChips";

const HOURS: Array<{
  label: string;
  open: string | null;
  close: string | null;
}> = [
  { label: "Sun", open: null, close: null },
  { label: "Mon", open: "09:00", close: "18:00" },
  { label: "Tue", open: "09:00", close: "18:00" },
  { label: "Wed", open: "09:00", close: "18:00" },
  { label: "Thu", open: "09:00", close: "18:00" },
  { label: "Fri", open: "09:00", close: "18:00" },
  { label: "Sat", open: null, close: null },
];

/** Server-rendered, crawler-readable hours */
export default function SupportHoursServer() {
  return (
    <div>
      {/* Accessible server-rendered list the crawler can parse */}
      <ul className="sr-only">
        {HOURS.map((d) => (
          <li key={d.label}>
            {d.label}:{" "}
            {d.open && d.close ? `${d.open}–${d.close} ET` : "Closed"}
          </li>
        ))}
      </ul>

      {/* Visible UI (client-enhanced chips) */}
      <SupportHoursChips hours={HOURS} />
      <noscript>
        <p className="mt-3 text-sm text-slate-700">
          Mon–Fri: 09:00–18:00 ET · Sat–Sun: Closed
        </p>
      </noscript>
    </div>
  );
}
