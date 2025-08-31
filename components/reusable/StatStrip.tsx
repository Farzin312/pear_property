// components/reusable/StatStrip.tsx
import {
  Star as StarIcon,
  Clock,
  ShieldCheck,
  Images as Photos,
  ListChecks,
} from "lucide-react";
import React from "react";

type StatItem = {
  label: string;
  value: string;
  icon?: React.ReactNode;
  accent?: "pear" | "orange" | "ink";
  ariaLabel?: string;
};

type Props = {
  className?: string;
  /** 0–5 rating; shown with stars. If omitted, the rating tile is hidden. */
  rating?: number; // e.g. 4.9
  ratingLabel?: string; // e.g. "Member satisfaction"
  /** Additional stats after the rating tile */
  items?: StatItem[];
  /** Tightens spacing */
  compact?: boolean;
  /**
   * Visual tone: "under-hero" soft glass + gradient rings that complement your hero,
   * or "surface" for neutral cards elsewhere (e.g., internal pages).
   */
  variant?: "under-hero" | "surface";
};

/** Accent color classes for icon chips */
const chipBg = {
  pear: "bg-[rgba(115,152,29,0.12)] text-[#5f7e16]",
  orange: "bg-[rgba(217,121,19,0.12)] text-[#b86110]",
  ink: "bg-[rgba(15,23,42,0.10)] text-[#0F172A]",
};

/** Gradient text for values to echo hero “miss entirely” look */
const gradientNumber =
  "bg-[linear-gradient(90deg,#73981D,#D97913)] bg-clip-text text-transparent";

/** Fractional star renderer (0–5) with per-star clipping for partial fills */
function Stars({ rating }: { rating: number }) {
  const clamped = Math.max(0, Math.min(5, rating));
  const stars = Array.from({ length: 5 }, (_, i) => {
    // amount to fill this star: 0..1
    const fill = Math.max(0, Math.min(1, clamped - i));
    return (
      <span key={i} className="relative inline-block h-5 w-5">
        {/* base (empty) */}
        <StarIcon
          className="absolute inset-0 h-5 w-5 text-slate-300"
          aria-hidden
        />
        {/* fill layer clipped by width */}
        <span
          className="absolute inset-0 overflow-hidden"
          style={{ width: `${fill * 100}%` }}
          aria-hidden
        >
          <StarIcon className="h-5 w-5 text-yellow-400" fill="#EEDF09E7" />
        </span>
      </span>
    );
  });

  return <span className="inline-flex items-center">{stars}</span>;
}

export function StatStrip({
  className = "",
  rating = 4.9,
  ratingLabel = "Customer reviews",
  items = [
    {
      label: "Avg. reply time",
      value: "< 1 hr",
      icon: <Clock className="h-4 w-4" />,
      accent: "ink",
    },
    {
      label: "Verified photos",
      value: "100%",
      icon: <Photos className="h-4 w-4" />,
      accent: "pear",
    },
    {
      label: "Listing completeness",
      value: "A+",
      icon: <ListChecks className="h-4 w-4" />,
      accent: "orange",
    },
  ],
  compact = false,
  variant = "under-hero",
}: Props) {
  const pad = compact ? "p-4" : "p-5 sm:p-6";

  return (
    <section
      aria-label="Pear Property at a glance"
      className={`mx-auto w-full max-w-7xl px-6 ${className}`}
    >
      <div
        className={[
          "relative rounded-[28px] border backdrop-blur shadow-[0_8px_32px_rgba(15,23,42,0.08)]",
          pad,
          variant === "under-hero"
            ? // softer glass that blends with hero
              "border-[#0F172A14] bg-white/85"
            : // neutral surface card style (e.g., about page)
              "border-[#0F172A1A] bg-white/95",
        ].join(" ")}
      >
        {/* subtle hero-complementing wash */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[28px]"
          style={{
            background:
              "radial-gradient(65% 50% at 12% 8%, rgba(115,152,29,0.10), transparent 60%), radial-gradient(55% 45% at 88% 100%, rgba(217,121,19,0.10), transparent 60%)",
          }}
        />
        {/* faint top grid line mask for depth (hero harmony) */}
        {variant === "under-hero" && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 rounded-[28px] [mask-image:linear-gradient(to_bottom,rgba(0,0,0,.6),transparent)]"
            style={{
              background:
                "linear-gradient(to right, rgba(15,23,42,.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,.05) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
        )}

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Rating tile */}
          {Number.isFinite(rating) && (
            <li className="flex items-center justify-between rounded-2xl border border-[#0F172A14] bg-white p-4 shadow-sm sm:justify-start sm:gap-4">
              <div
                className="flex items-center"
                aria-label={`${rating.toFixed(
                  1
                )} out of 5 ${ratingLabel.toLowerCase()}`}
              >
                <Stars rating={rating} />
                <span className="ml-2 text-bold font-normal text-[#0F172A]">
                  {rating.toFixed(1)}/5
                </span>
              </div>
              <span className="ml-3 text-xs font-medium text-[#0F172A]/70 sm:ml-0">
                {ratingLabel}
              </span>
            </li>
          )}

          {/* Remaining tiles */}
          {items.map((s) => {
            const accent = chipBg[s.accent || "ink"];
            return (
              <li
                key={s.label}
                className="flex items-center justify-between rounded-2xl border border-[#0F172A14] bg-white p-4 shadow-sm sm:justify-start sm:gap-4"
              >
                <span
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${accent}`}
                  aria-hidden
                >
                  {s.icon ?? <ShieldCheck className="h-4 w-4" />}
                </span>
                <div className="ml-3 sm:ml-0">
                  <div className="text-xs uppercase tracking-wide text-[#0F172A]/60">
                    {s.label}
                  </div>
                  <div
                    className={`text-lg font-semibold ${
                      s.accent ? gradientNumber : "text-[#0F172A]"
                    }`}
                  >
                    {s.value}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* bottom glow ring */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-6 bottom-0 -z-10 h-10 rounded-b-[28px]"
          style={{
            background:
              "radial-gradient(60% 55% at 50% 100%, rgba(217,121,19,0.18), transparent 60%)",
            filter: "blur(8px)",
          }}
        />
      </div>
    </section>
  );
}
