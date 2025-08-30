import * as React from "react";

type SpinnerProps = {
  size?: number; // px
  label?: string; // for screen readers
  className?: string; // extra tailwind classes
};

export default function Spinner({
  size = 56,
  label = "Loading",
  className = "",
}: SpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`relative inline-flex items-center justify-center ${className}`}
      style={
        {
          // brand variables (fallbacks if not set at a higher level)
          "--primary": "#73981D",
          "--accent": "#D97913",
        } as React.CSSProperties
      }
    >
      {/* Outer ring (SVG) */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        aria-hidden="true"
        className="animate-[spin_1.1s_linear_infinite]"
      >
        <defs>
          {/* Brand gradient — use fixed stops for wide SVG support */}
          <linearGradient id="pp-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#73981D" />
            <stop offset="100%" stopColor="#D97913" />
          </linearGradient>
        </defs>

        {/* Track */}
        <circle
          cx="22"
          cy="22"
          r="19"
          fill="none"
          stroke="rgba(15,23,42,0.08)" /* slate-900/8 */
          strokeWidth="4"
        />

        {/* Active arc */}
        <path
          d="M 22 3 A 19 19 0 0 1 41 22"
          fill="none"
          stroke="url(#pp-grad)"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      {/* Inner pulsing dot (uses your global pulse-scale keyframes) */}
      <span
        className="absolute h-2.5 w-2.5 rounded-full bg-[var(--primary)] animate-pulse-scale"
        aria-hidden="true"
      />

      {/* Screen-reader text */}
      <span className="sr-only">{label}</span>
    </div>
  );
}
