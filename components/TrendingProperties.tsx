// components/TrendingProperties.tsx
import Link from "next/link";
import PropertyCard, {
  PublicProperty,
} from "@/components/reusable/PropertyCard";
import { Button } from "@/components/reusable/Button";
import { Section } from "./reusable/Section";
import { ArrowRight } from "lucide-react";
import { getViewer } from "@/lib/auth/viewer"; // 🔐 check buyer status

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
  const items: PublicProperty[] = MOCK;

  // ✅ Only buyers see full details
  const viewer = await getViewer();
  const canSeeDetails = viewer.isLoggedIn && viewer.buyerActive;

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
    <section className="sm:ml-10 sm:mr-10">
      <Section
        id="trending"
        align="center"
        title="Trending in New York"
        subtitle="Listings locals are saving right now"
        emphasis="gradient"
        emphasizeFirst={2}
      >
        {/* Soft brand wash */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 45% at 12% 0%, rgba(115,152,29,0.09), transparent 60%), radial-gradient(60% 45% at 92% 0%, rgba(217,121,19,0.08), transparent 62%)",
            maskImage: "linear-gradient(to bottom, white, transparent 86%)",
          }}
        />

        <div className="flex justify-center sm:justify-end">
          <Link href="/properties?tag=trending">
            <Button
              variant="accent"
              size="lg"
              className="gap-2 text-[#0F172A] hover:bg-[#0F172A0D]"
              aria-label="See more trending properties"
            >
              See more
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </Link>
        </div>

        {/* Cards */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {items.slice(0, 4).map((p) => (
            <PropertyCard
              key={p.property_id}
              p={p}
              obfuscate={!canSeeDetails} // 👈 blur all but image + price
              showFavorites={canSeeDetails} // hide favorites for non-buyers
            />
          ))}
        </div>

        {/* JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Section>
    </section>
  );
}
