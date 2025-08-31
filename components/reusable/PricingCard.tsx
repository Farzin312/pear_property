import ClientCTA from "@/components/about/ClientCTA";

type Props = {
  ribbon?: string;
  title: string;
  price: string;
  cadence: string;
  description: string;
  bullets: string[];
  footnote?: string;
  primaryHref: string;
  primaryLabel: string;
  primaryVariant?: "primary" | "accent" | "neutral";
  secondaryHref?: string;
  secondaryLabel?: string;
  secondaryVariant?: "primary" | "accent" | "neutral";
  highlight?: boolean;
  className?: string;
};

export function PricingCard({
  ribbon,
  title,
  price,
  cadence,
  description,
  bullets,
  footnote,
  primaryHref,
  primaryLabel,
  primaryVariant = "primary",
  secondaryHref,
  secondaryLabel,
  secondaryVariant = "neutral",
  highlight = false,
  className = "",
}: Props) {
  return (
    <article
      className={`relative flex h-full flex-col rounded-3xl border border-slate-200 bg-white shadow-sm ${className}`}
      style={{
        boxShadow: highlight ? "0 12px 40px rgba(115,152,29,0.12)" : undefined,
      }}
      aria-label={`${title} plan`}
    >
      {ribbon ? (
        <div className="absolute -top-3 left-4 z-10 rounded-full border border-[var(--pp-primary)] bg-white px-3 py-1 text-xs font-semibold text-[var(--pp-primary)] shadow-sm">
          {ribbon}
        </div>
      ) : null}

      {/* Glow wash */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 rounded-3xl"
        aria-hidden="true"
        style={{
          background: highlight
            ? "radial-gradient(70% 60% at 80% 0%, rgba(115,152,29,0.08), transparent 60%), radial-gradient(60% 50% at 0% 100%, rgba(217,121,19,0.08), transparent 60%)"
            : "radial-gradient(60% 50% at 10% 0%, rgba(115,152,29,0.06), transparent 60%)",
        }}
      />

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <header className="mb-4">
          <h3 className="text-lg font-semibold tracking-tight text-[var(--pp-ink)]">
            {title}
          </h3>
          <p className="mt-1 text-sm text-[var(--pp-sub)]">{description}</p>
        </header>

        <div className="mb-4 flex items-baseline gap-1">
          <span className="text-4xl font-bold leading-none text-[var(--pp-ink)]">
            {price}
          </span>
          {cadence ? (
            <span className="text-sm font-medium text-[var(--pp-sub)]">
              {cadence}
            </span>
          ) : null}
        </div>

        <ul className="mb-6 space-y-2 text-sm text-[var(--pp-ink)]">
          {bullets.map((b) => (
            <li key={b} className="flex items-start gap-2">
              <span
                className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: "var(--pp-primary)" }}
                aria-hidden="true"
              />
              <span className="leading-6 text-[var(--pp-sub)]">{b}</span>
            </li>
          ))}
        </ul>

        <ClientCTA
          primaryHref={primaryHref}
          primaryLabel={primaryLabel}
          primaryVariant={primaryVariant}
          secondaryHref={secondaryHref}
          secondaryLabel={secondaryLabel}
          secondaryVariant={secondaryVariant}
          className="mt-auto"
        />

        {footnote ? (
          <p className="mt-3 text-xs leading-5 text-slate-500">{footnote}</p>
        ) : null}
      </div>
    </article>
  );
}
