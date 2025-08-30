// components/TrendingProperties.tsx
import Link from "next/link";
import PropertyCard, {
  PublicProperty,
} from "@/components/reusable/PropertyCard";
import { Button } from "@/components/reusable/Button";

const BRAND = {
  ink: "#0F172A",
  pear: "#73981D",
  accent: "#D97913",
  border: "rgba(15,23,42,0.10)",
};

const MOCK: PublicProperty[] = [
  {
    property_id: "p1",
    property_url_key: "stone-cottage-dusk-bk",
    headline: "Warm stone cottage near Prospect Park",
    marketing_summary:
      "Sun-drenched living, original wood beams, walkable block",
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
      "Vaulted ceilings, custom millwork, south-facing windows",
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
    marketing_summary: "Private terrace, amenities, quick midtown access",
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
    headline: "Carroll Gardens townhouse with garden",
    marketing_summary: "Brick façade, quiet street, flexible layout",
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

export default async function TrendingProperties() {
  // TODO: replace MOCK with Supabase properties_public query (server-side)
  const items = MOCK;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `https://example.com/properties/${p.property_url_key}`, // update to your real domain
      name: p.headline,
    })),
  };

  return (
    <section aria-labelledby="trending-heading" className="relative">
      {/* Subtle top divider to connect from Hero */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(to right, transparent, rgba(15,23,42,0.08), transparent)",
        }}
      />

      {/* Brand wash — soft, professional, not a full grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 45% at 12% 0%, rgba(115,152,29,0.09), transparent 60%), radial-gradient(60% 45% at 92% 0%, rgba(217,121,19,0.08), transparent 62%)",
          maskImage: "linear-gradient(to bottom, white, transparent 86%)",
        }}
      />

      <div className="mx-auto w-full max-w-7xl px-6 md:px-8">
        {/* Header row */}
        <div className="flex flex-col items-start gap-3 pt-8 sm:flex-row sm:items-end sm:justify-between">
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
              Listings locals are saving right now
            </p>
          </div>

          <Link href="/properties?tag=trending" className="shrink-0">
            <Button variant="primary" size="lg" className="w-full sm:w-auto">
              See more
            </Button>
          </Link>
        </div>

        {/* Cards */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {items.slice(0, 4).map((p) => (
            <PropertyCard key={p.property_id} p={p} />
          ))}
        </div>
      </div>

      {/* JSON-LD for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </section>
  );
}
