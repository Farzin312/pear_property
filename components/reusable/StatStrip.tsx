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
  /** 0–5 rating; if omitted, the rating tile is hidden. */
  rating?: number;
  /** Title for the rating tile (e.g., "Member satisfaction"). */
  ratingLabel?: string;
  /** Additional stats after the rating tile. */
  items?: StatItem[];
  /** Tightens container padding. */
  compact?: boolean;
  /** Visual tone for the container. */
  variant?: "under-hero" | "surface";
};

/** Accent color classes for icon chips */
const chipBg = {
  pear: "bg-[rgba(115,152,29,0.12)] text-[#5f7e16]",
  orange: "bg-[rgba(217,121,19,0.12)] text-[#b86110]",
  ink: "bg-[rgba(15,23,42,0.10)] text-[#0F172A]",
} as const;

/**
 * Unified hover (orange theme):
 * - very light orange wash
 * - subtle orange border
 * - matching focus ring
 */
const unifiedHover =
  "transition-colors hover:bg-[#FFF4EA] hover:border-[#D9791333] focus-within:ring-2 focus-within:ring-[#D9791333]";

/** Gradient text utility (leans pear→orange; keeps brand look) */
const gradientNumber =
  "bg-[linear-gradient(90deg,#73981D,#D97913)] bg-clip-text text-transparent";

/** Fractional star renderer (0–5) with per-star clipping for partial fills */
function Stars({ rating }: { rating: number }) {
  const clamped = Math.max(0, Math.min(5, rating));
  return (
    <span className="inline-flex items-center">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, clamped - i));
        return (
          <span key={i} className="relative inline-block h-5 w-5">
            <StarIcon
              className="absolute inset-0 h-5 w-5 text-slate-300"
              aria-hidden
            />
            <span
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${fill * 100}%` }}
              aria-hidden
            >
              <StarIcon className="h-5 w-5 text-yellow-400" fill="#EEDF09E7" />
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function StatStrip({
  className = "",
  rating = 4.9,
  ratingLabel = "Member satisfaction",
  items = [
    {
      label: "Avg. reply time",
      value: "1 hr",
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
      className={`mx-auto w-full max-w-7xl px-6 lg:px-10 ${className}`}
    >
      <div
        className={[
          "relative rounded-[28px] border backdrop-blur shadow-[0_8px_32px_rgba(15,23,42,0.08)]",
          pad,
          variant === "under-hero"
            ? "border-[#0F172A14] bg-white/85"
            : "border-[#0F172A1A] bg-white/95",
        ].join(" ")}
      >
        {/* soft washes behind the card */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 rounded-[28px]"
          style={{
            background:
              "radial-gradient(65% 50% at 12% 8%, rgba(115,152,29,0.10), transparent 60%), radial-gradient(55% 45% at 88% 100%, rgba(217,121,19,0.10), transparent 60%)",
          }}
        />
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

        {/* Responsive grid; equal-height rows; clean gaps */}
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 items-stretch">
          {/* Rating tile - matches the stat tile layout (icon + label + value row) */}
          {Number.isFinite(rating) && (
            <li
              className={[
                "group rounded-2xl border border-[#0F172A14] bg-white p-4 sm:p-5 shadow-sm",
                "transition-all duration-200 hover:-translate-y-[2px] hover:shadow-md",
                unifiedHover,
                "min-h-[90px] sm:min-h-[110px] grid grid-cols-[auto_1fr] items-center gap-3 w-full",
              ].join(" ")}
            >
              {/* icon chip; brightens a touch on hover */}
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${chipBg.ink} transition-all group-hover:brightness-[1.08]`}
                aria-hidden
              >
                <StarIcon className="h-4 w-4" />
              </span>

              <div className="min-w-0">
                <div className="text-xs uppercase tracking-wide text-[#0F172A]/60">
                  {ratingLabel}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Stars rating={rating} />
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0F172A0D] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F172A]">
                    {rating.toFixed(1)}
                    <span className="opacity-60">/5</span>
                  </span>
                </div>
              </div>
            </li>
          )}

          {/* Remaining stat tiles */}
          {items.map((s) => (
            <li
              key={s.label}
              className={[
                "group rounded-2xl border border-[#0F172A14] bg-white p-4 sm:p-5 shadow-sm",
                "transition-all duration-200 hover:-translate-y-[2px] hover:shadow-md",
                unifiedHover,
                "min-h-[90px] sm:min-h-[110px] grid grid-cols-[auto_1fr] items-center gap-3 w-full",
              ].join(" ")}
            >
              <span
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  chipBg[s.accent || "ink"]
                } transition-all group-hover:brightness-[1.08]`}
                aria-hidden
              >
                {s.icon ?? <ShieldCheck className="h-4 w-4" />}
              </span>

              <div className="min-w-0">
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
          ))}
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
