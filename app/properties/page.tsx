import type { Metadata } from "next";
import { z } from "zod";

import { Section } from "@/components/reusable/Section";
import ResultsGrid from "@/components/properties/ResultsGrid";
import Pagination from "@/components/properties/Pagination";
import FiltersClient from "@/components/properties/FiltersClient";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth/viewer";
import type { PublicProperty } from "@/components/reusable/PropertyCard";

// ── SEO ────────────────────────────────────
export const metadata: Metadata = {
  title: "Browse Properties | Pear Property",
  description:
    "Discover New York properties across all five boroughs. Filter by price, beds, baths, and neighborhoods, then click through for full details.",
  alternates: { canonical: "/properties" },
};

// ── Helpers: preprocess numbers (handle "" safely) ─────────────
const intOptional = (min = 0, max?: number) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    max !== undefined
      ? z.number().int().min(min).max(max).optional()
      : z.number().int().min(min).optional()
  );

// ── Filters schema ─────────────────────────
const FiltersSchema = z
  .object({
    q: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.string().trim().max(120).optional()
    ),
    city: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.string().trim().max(80).optional()
    ),
    state: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.string().trim().max(10).optional()
    ),
    neighborhood: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.string().trim().max(80).optional()
    ),
    min_price: intOptional(0),
    max_price: intOptional(0),
    beds: intOptional(0, 12),
    baths: intOptional(0, 12),
    sort: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.enum(["trending", "price_low", "price_high"]).optional()
    ),
    page: intOptional(1),
    per_page: intOptional(1, 24),
  })
  .transform((v) => ({
    q: v.q ?? "",
    city: v.city ?? "",
    state: v.state ?? "",
    neighborhood: v.neighborhood ?? "",
    min_price: v.min_price,
    max_price: v.max_price,
    beds: v.beds,
    baths: v.baths,
    sort: v.sort ?? "trending",
    page: v.page ?? 1,
    per_page: v.per_page ?? 12,
  }));

type SearchParams = { [key: string]: string | string[] | undefined };
type PageProps = { searchParams: Promise<SearchParams> };

function nextUrl(
  searchParams: SearchParams,
  patch: Record<string, string | number | undefined>
) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) {
    if (Array.isArray(v)) v.forEach((x) => sp.append(k, x));
    else if (typeof v === "string") sp.set(k, v);
  }
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined || v === null || v === "") sp.delete(k);
    else sp.set(k, String(v));
  }
  const q = sp.toString();
  return q ? `/properties?${q}` : "/properties";
}

export default async function PropertiesPage({ searchParams }: PageProps) {
  // 🔑 Next.js 15+ hands this in as a Promise — await it first
  const rawSearchParams = await searchParams;

  const parsed = FiltersSchema.safeParse(rawSearchParams);
  const filters = parsed.success ? parsed.data : FiltersSchema.parse({});

  const {
    q,
    city,
    state,
    neighborhood,
    min_price,
    max_price,
    beds,
    baths,
    sort,
    page,
    per_page,
  } = filters;

  const supabase = await createSupabaseServerClient();
  const viewer = await getViewer();
  const canSeeDetails = viewer.isLoggedIn && viewer.buyerActive;

  // Base query (properties_public is still the safe source)
  let query = supabase
    .from("properties_public")
    .select(
      "property_id, property_url_key, headline, marketing_summary, price_usd, city, state_region, bedrooms, bathrooms, interior_sqft, favorite_count",
      { count: "exact" }
    );

  // Filters
  if (q) {
    const term = q.replace(/%/g, "").replace(/,/g, " ");
    query = query.or(
      `headline.ilike.%${term}%,city.ilike.%${term}%,marketing_summary.ilike.%${term}%`
    );
  }
  if (city) query = query.ilike("city", `%${city}%`);
  if (state) query = query.ilike("state_region", `%${state}%`);
  if (neighborhood)
    query = query.ilike("marketing_summary", `%${neighborhood}%`); // heuristic until neighborhoods are first-class
  if (typeof min_price === "number") query = query.gte("price_usd", min_price);
  if (typeof max_price === "number") query = query.lte("price_usd", max_price);
  if (typeof beds === "number" && canSeeDetails)
    query = query.gte("bedrooms", beds);
  if (typeof baths === "number" && canSeeDetails)
    query = query.gte("bathrooms", baths);

  // Sort
  if (sort === "price_low") {
    query = query.order("price_usd", { ascending: true, nullsFirst: true });
  } else if (sort === "price_high") {
    query = query.order("price_usd", { ascending: false, nullsFirst: false });
  } else {
    query = query
      .order("favorite_count", { ascending: false, nullsFirst: true })
      .order("price_usd", { ascending: true, nullsFirst: true });
  }

  // Page
  const from = (page - 1) * per_page;
  const to = from + per_page - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;
  if (error) console.error("[properties] supabase error:", error);

  const items = (data || []) as PublicProperty[];
  const total = count ?? 0;

  // First image per property
  let itemsWithImages: PublicProperty[] = items;
  if (items.length > 0) {
    const ids = items.map((p) => p.property_id);
    const { data: imgs, error: imgErr } = await supabase
      .from("property_images")
      .select("property_id,image_url,sort_order")
      .in("property_id", ids)
      .order("sort_order", { ascending: true });

    if (!imgErr) {
      const firstByProperty = new Map<string, string>();
      for (const row of imgs ?? []) {
        if (!firstByProperty.has(row.property_id) && row.image_url) {
          firstByProperty.set(row.property_id, row.image_url);
        }
      }
      itemsWithImages = items.map((p) => ({
        ...p,
        hero_image_url: firstByProperty.get(p.property_id) ?? null,
      }));
    }
  }

  const hasFilters =
    !!q ||
    !!city ||
    !!state ||
    !!neighborhood ||
    typeof min_price === "number" ||
    typeof max_price === "number" ||
    typeof beds === "number" ||
    typeof baths === "number";

  const title = hasFilters ? "Search results" : "Browse properties";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: itemsWithImages.map((p, idx) => ({
      "@type": "ListItem",
      position: from + idx + 1,
      url: `${
        process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com"
      }/properties/${p.property_url_key}`,
      name: p.headline,
    })),
    numberOfItems: itemsWithImages.length,
  };

  return (
    <Section
      id="properties"
      align="center"
      title={title}
      subtitle={
        hasFilters
          ? `${total.toLocaleString()} match${
              total === 1 ? "" : "es"
            } — refine filters below`
          : `Explore New York listings. ${total.toLocaleString()} available.`
      }
      emphasis="gradient"
      emphasizeFirst={1}
      className="relative"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 45% at 12% 0%, rgba(115,152,29,0.08), transparent 60%), radial-gradient(60% 45% at 92% 0%, rgba(217,121,19,0.07), transparent 62%)",
          maskImage: "linear-gradient(to bottom, white, transparent 92%)",
        }}
      />

      <FiltersClient initial={filters} disableBedsBaths={!canSeeDetails} />

      <ResultsGrid items={itemsWithImages} obfuscate={!canSeeDetails} />

      {itemsWithImages.length === 0 && (
        <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-[#0F172A14] bg-white p-6 text-center text-[#0F172A]/70">
          No properties found. Try widening your filters or clearing search.
        </div>
      )}

      {total > per_page && (
        <Pagination
          total={total}
          page={page}
          perPage={per_page}
          searchParams={rawSearchParams}
          makeUrl={nextUrl}
        />
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Section>
  );
}
