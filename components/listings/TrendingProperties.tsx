// components/TrendingProperties.tsx
import Image from "next/image";
import Link from "next/link";

const BRAND = {
  ink: "#0F172A",
  pear: "#73981D",
  accent: "#D97913",
  border: "rgba(15,23,42,0.10)",
};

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

const MOCK: PublicProperty[] = [
  {
    property_id: "p1",
    property_url_key: "stone-cottage-dusk-bk",
    headline: "Warm stone cottage near Prospect Park",
    marketing_summary:
      "Sun-drenched living, original wood beams, walkable block.",
    price_usd: 1195000,
    city: "Brooklyn",
    state_region: "NY",
    bedrooms: 3,
    bathrooms: 2,
    interior_sqft: 1480,
    favorite_count: 82,
    hero_image_url: "/images/hero/image2.jpg",
  },
  {
    property_id: "p2",
    property_url_key: "kitchen-loft-soho",
    headline: "SoHo loft with chef’s kitchen",
    marketing_summary:
      "Vaulted ceilings, custom millwork, south-facing windows.",
    price_usd: 2240000,
    city: "Manhattan",
    state_region: "NY",
    bedrooms: 2,
    bathrooms: 2,
    interior_sqft: 1650,
    favorite_count: 76,
    hero_image_url: "/images/hero/image3.jpg",
  },
  {
    property_id: "p3",
    property_url_key: "cozy-lic-waterfront",
    headline: "LIC waterfront 2-bed with skyline views",
    marketing_summary: "Private terrace, amenities, quick midtown access.",
    price_usd: 1289000,
    city: "Queens",
    state_region: "NY",
    bedrooms: 2,
    bathrooms: 2,
    interior_sqft: 1120,
    favorite_count: 69,
    hero_image_url: "/images/hero/image4.jpg",
  },
  {
    property_id: "p4",
    property_url_key: "townhouse-carroll-gardens",
    headline: "Carroll Gardens townhouse w/ garden",
    marketing_summary: "Brick façade, quiet street, flexible layout.",
    price_usd: 2895000,
    city: "Brooklyn",
    state_region: "NY",
    bedrooms: 4,
    bathrooms: 3,
    interior_sqft: 2360,
    favorite_count: 64,
    hero_image_url: "/images/hero/image5.jpg",
  },
];

function formatPrice(n?: number | null) {
  if (!n && n !== 0) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function bedsBaths(b?: number | null, ba?: number | null) {
  const bb: string[] = [];
  if (b) bb.push(`${b} bd`);
  if (ba) bb.push(`${ba} ba`);
  return bb.length ? bb.join(" • ") : "—";
}

function TrendingCard({ p }: { p: PublicProperty }) {
  const href = `/properties/${p.property_url_key}`;
  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-white"
      style={{
        borderColor: BRAND.border,
        boxShadow:
          "0 0 0 1px rgba(15,23,42,0.03), 0 10px 28px rgba(15,23,42,0.10)",
      }}
    >
      {/* ambient ring: now using Tailwind for hover (no styled-jsx) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 rounded-2xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{ boxShadow: "0 0 0 8px rgba(217,121,19,0.10)" }}
      />

      <Link
        href={href}
        className="focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        style={{ color: "inherit" }}
        aria-label={p.headline}
      >
        <div className="relative aspect-[16/11] overflow-hidden">
          <Image
            src={p.hero_image_url || "/images/hero/image1.jpg"}
            alt={p.headline}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            priority={false}
          />
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4">
          <h3
            className="line-clamp-2 text-[15px] font-semibold tracking-tight"
            style={{ color: BRAND.ink }}
          >
            {p.headline}
          </h3>
          <p
            className="line-clamp-2 text-[13px]"
            style={{ color: "rgba(15,23,42,0.65)" }}
          >
            {p.marketing_summary ??
              "Discover more details on the property page."}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold" style={{ color: BRAND.ink }}>
              {formatPrice(p.price_usd)}
            </span>
            <span aria-hidden className="text-[#0F172A]/25">
              •
            </span>
            <span className="text-[#0F172A]/70">
              {bedsBaths(p.bedrooms, p.bathrooms)}
            </span>
            {p.city && (
              <>
                <span aria-hidden className="text-[#0F172A]/25">
                  •
                </span>
                <span className="text-[#0F172A]/70">
                  {p.city}
                  {p.state_region ? `, ${p.state_region}` : ""}
                </span>
              </>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between text-xs text-[#0F172A]/60">
            <span>❤ {p.favorite_count ?? 0} saved</span>
            <span className="underline underline-offset-2">View details</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default async function TrendingProperties() {
  // TODO: replace MOCK with Supabase properties_public query (server-side).
  const items = MOCK;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `https://example.com/properties/${p.property_url_key}`,
      name: p.headline,
    })),
  };

  return (
    <section aria-labelledby="trending-heading" className="relative">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 "
      />
      <div aria-hidden className="absolute inset-0 -z-10" />

      <div className="mx-auto w-full max-w-7xl px-6 md:px-8">
        <div className="flex items-end justify-between gap-4 pt-4 md:pt-2">
          <div>
            <h2
              id="trending-heading"
              className="text-xl sm:text-2xl font-semibold tracking-tight"
              style={{ color: BRAND.ink }}
            >
              Trending in New York
            </h2>
            <p
              className="mt-1 text-sm"
              style={{ color: "rgba(15,23,42,0.65)" }}
            >
              Hot listings locals are saving right now.
            </p>
          </div>

          <Link
            href="/properties?tag=trending"
            className="inline-flex items-center rounded-[12px] border px-3 py-2 text-sm font-medium transition"
            style={{
              borderColor: BRAND.border,
              color: "#fff",
              backgroundColor: BRAND.accent,
            }}
          >
            See more
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {items.slice(0, 4).map((p) => (
            <TrendingCard key={p.property_id} p={p} />
          ))}
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </section>
  );
}
