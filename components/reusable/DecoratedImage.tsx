// components/reusable/DecoratedImage.tsx
import Image from "next/image";
import clsx from "clsx";
import type React from "react";

type DecoratedImageProps = {
  src: string;
  alt: string;
  priority?: boolean;
  variant?: "pear" | "sunset" | "teal" | "plum";
  objectPosition?: string;
  /** Extra classes passed to the IMAGE element (e.g., aspect ratio) */
  className?: string;
  meta?: React.ReactNode;
  /** "attached" shows a bottom section; "overlay" keeps badge-on-photo (not used here) */
  metaPlacement?: "attached" | "overlay";
  tape?: boolean;
};

const VARIANTS: Record<
  NonNullable<DecoratedImageProps["variant"]>,
  { from: string; to: string; ring: string }
> = {
  pear: { from: "#F4FAE9", to: "#FFFFFF", ring: "rgba(115,152,29,0.18)" },
  sunset: { from: "#FFF3E8", to: "#FFFFFF", ring: "rgba(217,121,19,0.18)" },
  teal: { from: "#E8FBFF", to: "#FFFFFF", ring: "rgba(0,150,170,0.18)" },
  plum: { from: "#F7EDFF", to: "#FFFFFF", ring: "rgba(128,70,175,0.18)" },
};

export default function DecoratedImage({
  src,
  alt,
  priority,
  variant = "pear",
  objectPosition = "50% 50%",
  className,
  meta,
  metaPlacement = "attached",
  tape = false,
}: DecoratedImageProps) {
  const { from, to, ring } = VARIANTS[variant];

  return (
    <div
      className={clsx(
        "group relative rounded-[26px] p-3 sm:p-3.5",
        "shadow-[0_10px_30px_rgba(0,0,0,0.08)]"
      )}
      style={
        {
          background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
        } as React.CSSProperties
      }
    >
      {tape && (
        <span
          aria-hidden
          className="absolute left-1/2 top-2 h-3 w-24 -translate-x-1/2 rounded-[4px] opacity-90"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,255,255,.9) 0%, rgba(255,255,255,.7) 100%)",
            boxShadow:
              "0 2px 6px rgba(0,0,0,.08), inset 0 -1px 0 rgba(0,0,0,.05)",
          }}
        />
      )}

      {/* Card shell */}
      <div
        className="relative w-full overflow-hidden rounded-2xl bg-white"
        style={{
          boxShadow: `
            0 0 0 1px rgba(15,23,42,0.06),
            0 16px 36px rgba(15,23,42,0.16),
            0 0 0 10px ${ring}
          `,
        }}
      >
        {/* Optional overlay meta */}
        {meta && metaPlacement === "overlay" && (
          <div
            className={clsx(
              "absolute left-4 top-4 z-10 rounded-xl border border-[#0F172A1A]",
              "bg-white/95 backdrop-blur px-3 py-2 shadow-[0_6px_16px_rgba(15,23,42,0.06)]"
            )}
          >
            {meta}
          </div>
        )}

        {/* Photo — aspect ratio comes from className on the Image */}
        <Image
          src={src}
          alt={alt}
          width={2400}
          height={1500}
          className={clsx(
            "block h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]",
            className
          )}
          style={{ objectPosition }}
          priority={priority}
          unoptimized
        />

        {/* Attached meta panel */}
        {meta && metaPlacement === "attached" && (
          <div className="border-t border-[#0F172A14] bg-white/98 px-4 py-3 sm:px-5 sm:py-3.5">
            {meta}
          </div>
        )}
      </div>
    </div>
  );
}
