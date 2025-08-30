// components/reusable/DecoratedImage.tsx
import Image from "next/image";
import clsx from "clsx";

type DecoratedImageProps = {
  src: string;
  alt: string;
  priority?: boolean;
  scale?: number;
  glow?: number;
  /** Soft container tint */
  variant?: "pear" | "sunset" | "teal" | "plum";
  /** Offset focal point inside the photo (e.g., "60% 40%") */
  objectPosition?: string;
  /** Extra classes (rotation, translate, grid spans, etc.) */
  className?: string;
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
}: DecoratedImageProps) {
  const { from, to, ring } = VARIANTS[variant];

  return (
    <div
      className={clsx(
        "group relative rounded-[26px] p-3 sm:p-3.5",
        "shadow-[0_8px_28px_rgba(0,0,0,0.08)]",
        className
      )}
      style={
        {
          background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
        } as React.CSSProperties
      }
    >
      {/* top “tape” strip for a pinned-note vibe (no dots) */}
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

      {/* photo card with soft glow ring */}
      <div
        className="relative overflow-hidden rounded-2xl bg-white"
        style={{
          boxShadow: `
            0 0 0 1px rgba(15,23,42,0.06),
            0 12px 28px rgba(15,23,42,0.12),
            0 0 0 8px ${ring}
          `,
        }}
      >
        <Image
          src={src}
          alt={alt}
          width={1200}
          height={900}
          className="block w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          style={{ objectPosition }}
          priority={priority}
          unoptimized
        />
      </div>
    </div>
  );
}
