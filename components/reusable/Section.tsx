// components/reusable/Section.tsx
import { PropsWithChildren, ReactNode } from "react";

type SectionProps = PropsWithChildren<{
  id?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
  /** Optional: apply hero-style gradient to emphasized words */
  emphasis?: "gradient" | "none";
  /** Emphasize the last N words (kept for backward compatibility) */
  emphasizeLast?: number;
  /** NEW: Emphasize the first N words (start with gradient) */
  emphasizeFirst?: number;
  /** NEW: Right-aligned header action (e.g., a button) */
  rightAction?: ReactNode;
}>;

export function Section({
  id,
  eyebrow,
  title,
  subtitle,
  align = "left",
  className,
  emphasis = "none",
  emphasizeLast = 0,
  emphasizeFirst = 0,
  rightAction,
  children,
}: SectionProps) {
  const alignCls =
    align === "center"
      ? "text-center items-center mx-auto"
      : "text-left items-start";

  const renderTitle = () => {
    if (!title) return null;

    const gradientSpan = (text: string) => (
      <span className="bg-[linear-gradient(90deg,#73981D,#D97913)] bg-clip-text text-transparent">
        {text}
      </span>
    );

    if (
      emphasis !== "gradient" ||
      (emphasizeLast <= 0 && emphasizeFirst <= 0)
    ) {
      return (
        <h2 className="text-3xl font-semibold tracking-[-0.01em] text-[#0F172A] sm:text-4xl">
          {title}
        </h2>
      );
    }

    const words = title.trim().split(/\s+/);

    // First wins if both are set
    if (emphasizeFirst > 0) {
      const cut = Math.min(emphasizeFirst, words.length);
      const head = words.slice(0, cut).join(" ");
      const tail = words.slice(cut).join(" ");
      return (
        <h2 className="text-3xl font-semibold tracking-[-0.01em] text-[#0F172A] sm:text-4xl">
          {gradientSpan(head)} {tail}
        </h2>
      );
    }

    // Otherwise use emphasizeLast
    const cut = Math.max(0, words.length - emphasizeLast);
    const head = words.slice(0, cut).join(" ");
    const tail = words.slice(cut).join(" ");
    return (
      <h2 className="text-3xl font-semibold tracking-[-0.01em] text-[#0F172A] sm:text-4xl">
        {head} {gradientSpan(tail)}
      </h2>
    );
  };

  return (
    <section id={id} className={`w-full bg-white ${className || ""}`}>
      <div className="mx-auto w-full max-w-7xl px-6 py-12 sm:py-16">
        {(eyebrow || title || subtitle) && (
          <header className={`relative flex max-w-3xl flex-col ${alignCls}`}>
            {/* Optional eyebrow */}
            {eyebrow && (
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#0F172A1A] bg-white/85 px-3 py-1 text-[11px] font-semibold text-[#0F172A] backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-[#73981D]" />
                {eyebrow}
              </p>
            )}

            {renderTitle()}

            {subtitle && (
              <p className="mt-3 text-[15px] leading-7 text-[#0F172A]/75 sm:text-lg">
                {subtitle}
              </p>
            )}

            {/* NEW: right action — responsive */}
            {rightAction && (
              <div className="mt-4 flex justify-center sm:mt-0 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2">
                {rightAction}
              </div>
            )}
          </header>
        )}

        <div className={eyebrow || title || subtitle ? "mt-8" : ""}>
          {children}
        </div>
      </div>
    </section>
  );
}
