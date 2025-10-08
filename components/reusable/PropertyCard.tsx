import Image from "next/image";
import Link from "next/link";

export type PublicProperty = {
  property_id: string;
  property_url_key: string;
  headline: string;
  marketing_summary?: string | null;
  price_usd?: number | null;
  city?: string | null;
  state_region?: string | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  interior_sqft?: number | null;
  favorite_count?: number | null;
  hero_image_url?: string | null;
};

const BRAND = {
  ink: "#0F172A",
  pear: "#73981D",
  accent: "#D97913",
  border: "rgba(15,23,42,0.10)",
};

function formatPrice(n?: number | null) {
  if (n === null || n === undefined) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}
function bedsBaths(b?: number | null, ba?: number | null) {
  const parts: string[] = [];
  if (b) parts.push(`${b} bd`);
  if (ba) parts.push(`${ba} ba`);
  return parts.length ? parts.join(" • ") : "—";
}

export default function PropertyCard({
  p,
  hrefPrefix = "/properties",
  hrefOverride,
  className = "",
  showFavorites = true,
  /** When true, blur EVERYTHING (image, text, price) */
  obfuscate = false,
  /** When true, card renders but link is disabled */
  disableLink = false,
}: {
  p: PublicProperty;
  hrefPrefix?: string;
  hrefOverride?: string;
  className?: string;
  showFavorites?: boolean;
  obfuscate?: boolean;
  disableLink?: boolean;
}) {
  const href = hrefOverride ?? `${hrefPrefix}/${p.property_url_key}`;

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white ${className}`}
      style={{
        borderColor: BRAND.border,
        boxShadow:
          "0 0 0 1px rgba(15,23,42,0.03), 0 10px 28px rgba(15,23,42,0.10)",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 rounded-2xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{ boxShadow: "0 0 0 8px rgba(217,121,19,0.10)" }}
      />

      <Link
        href={href}
        className={`focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
          disableLink ? "pointer-events-none" : ""
        }`}
        style={{ color: "inherit" }}
        aria-label={p.headline}
        tabIndex={disableLink ? -1 : 0}
        aria-disabled={disableLink || undefined}
      >
        <div className="relative aspect-[16/11] overflow-hidden">
          <Image
            src={p.hero_image_url || "/images/about/exterior.jpg"}
            alt={p.headline}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className={`object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              obfuscate ? "blur-[5px] brightness-[0.75] scale-[1.02]" : ""
            }`}
            priority={false}
            unoptimized
          />
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex flex-col gap-2 min-h-[120px]">
            <h3
              className={`line-clamp-2 text-[15px] font-semibold tracking-tight ${
                obfuscate ? "blur-[6px] select-none" : ""
              }`}
              style={{ color: BRAND.ink }}
            >
              {p.headline}
            </h3>

            {p.marketing_summary && (
              <p
                className={`line-clamp-2 text-[13px] ${
                  obfuscate ? "blur-[6px] select-none" : ""
                }`}
                style={{ color: "rgba(15,23,42,0.65)" }}
              >
                {p.marketing_summary}
              </p>
            )}
          </div>

          <div className="mt-auto text-sm">
            <span
              className={`font-semibold ${
                obfuscate ? "blur-[6px] select-none" : ""
              }`}
              style={{ color: BRAND.ink }}
            >
              {formatPrice(p.price_usd)}
            </span>

            {!obfuscate && (
              <>
                <span aria-hidden className="mx-2 text-[#0F172A]/25">
                  •
                </span>
                <span className="text-[#0F172A]/70">
                  {bedsBaths(p.bedrooms, p.bathrooms)}
                </span>
                {p.city && (
                  <>
                    <span aria-hidden className="mx-2 text-[#0F172A]/25">
                      •
                    </span>
                    <span className="text-[#0F172A]/70">
                      {p.city}
                      {p.state_region ? `, ${p.state_region}` : ""}
                    </span>
                  </>
                )}
              </>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between text-xs text-[#0F172A]/60">
            {showFavorites && !obfuscate ? (
              <span>❤ {p.favorite_count ?? 0} saved</span>
            ) : (
              <span />
            )}
            <span
              className={`underline underline-offset-2 ${
                obfuscate ? "blur-[6px] select-none" : ""
              }`}
            >
              View details
            </span>
          </div>
        </div>
      </Link>

      {obfuscate && (
        <div className="pointer-events-none absolute inset-0 flex items-start justify-end p-3">
          <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-[#0F172A] shadow-sm">
            Join to unlock details
          </span>
        </div>
      )}
    </article>
  );
}
