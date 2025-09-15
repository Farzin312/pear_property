// components/TrendingProperties.tsx
import Link from "next/link";
import PropertyCard, {
  PublicProperty,
} from "@/components/reusable/PropertyCard";
import { Button } from "@/components/reusable/Button";
import { Section } from "./reusable/Section";
import { ArrowRight } from "lucide-react";
import { getViewer } from "@/lib/auth/viewer";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import {
  attachFirstImages,
  type BareProperty,
} from "@/lib/db/property-helpers";

/** Exact columns we select from `properties_public` */
type DbPropertyRow = BareProperty & {
  property_url_key: string;
  headline: string;
  marketing_summary: string | null;
  price_usd: number | null;
  city: string | null;
  state_region: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  interior_sqft: number | null;
  favorite_count: number | null;
};

export default async function TrendingProperties() {
  // 🔐 Only buyers see full details
  const viewer = await getViewer();
  const canSeeDetails = viewer.isLoggedIn && viewer.buyerActive;

  let items: PublicProperty[] = [];

  try {
    const supabase = await createSupabaseServerClient();

    // Trending = favorites desc, tiebreak price asc
    const { data, error } = await supabase
      .from("properties_public")
      .select(
        "property_id, property_url_key, headline, marketing_summary, price_usd, city, state_region, bedrooms, bathrooms, interior_sqft, favorite_count"
      )
      // .eq("market_status", "active") // ← uncomment if you only want active
      .order("favorite_count", { ascending: false, nullsFirst: true })
      .order("price_usd", { ascending: true, nullsFirst: true })
      .limit(8);

    if (error) {
      console.error("[trending] supabase error:", error);
      throw error;
    }

    const rows = (data ?? []) as DbPropertyRow[];

    const withImages = await attachFirstImages<DbPropertyRow>(supabase, rows);

    // Adapt to PropertyCard’s shape with strict fallback values
    items = withImages.map<PublicProperty>((p) => ({
      property_id: p.property_id,
      property_url_key: p.property_url_key,
      headline: p.headline,
      marketing_summary: p.marketing_summary ?? "",
      price_usd: p.price_usd ?? 0,
      city: p.city ?? "",
      state_region: p.state_region ?? "",
      bedrooms: p.bedrooms ?? 0,
      bathrooms: p.bathrooms ?? 0,
      interior_sqft: p.interior_sqft ?? 0,
      favorite_count: p.favorite_count ?? 0,
      hero_image_url: p.hero_image_url ?? "/images/hero/image2.jpg",
    }));
  } catch (e) {
    // Keep the home page stable even if Supabase is unreachable/misconfigured
    console.error("[trending] client/init error:", e);
    items = [];
  }

  // Keep your 4-card layout
  items = items.slice(0, 4);

  // JSON-LD (support both env names you’ve used)
  const baseUrl =
    process.env.NEXT_PUBLIC_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "https://example.com";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${baseUrl}/properties/${p.property_url_key}`,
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
          {items.map((p) => (
            <PropertyCard
              key={p.property_id}
              p={p}
              obfuscate={!canSeeDetails} // blur all but image + price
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
