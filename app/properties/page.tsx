import type { Metadata } from "next";
import { z } from "zod";
import { Section } from "@/components/reusable/Section";
import ResultsGrid from "@/components/properties/ResultsGrid";
import Pagination from "@/components/properties/Pagination";
import FiltersClient from "@/components/properties/FiltersClient";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth/viewer";
import type { PublicProperty } from "@/components/reusable/PropertyCard";
import { getLatestProperties } from "@/app/data/properties";
import { buildPropertiesQuery } from "@/lib/db/property-search";

// ── SEO ────────────────────────────────────
export const metadata: Metadata = {
  title: "Browse Properties | Property Pear",
  description:
    "Discover New York properties across all five boroughs. Filter by price, beds, baths, and neighborhoods, then click through for full details.",
  alternates: { canonical: "/properties" },
};

// ── Helpers: preprocess numbers ────────────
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
      z.enum(["trending", "price_low", "price_high", "latest"]).optional()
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

/** Resolve a Supabase Storage public URL from either a full URL or a bare object path */
function toPublicUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return "";
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  return base
    ? `${base}/storage/v1/object/public/${pathOrUrl.replace(/^\/+/, "")}`
    : pathOrUrl;
}

export default async function PropertiesPage({ searchParams }: PageProps) {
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

  // Determine if we should use cached landing query
  const hasFiltersExplicit =
    !!q ||
    !!city ||
    !!state ||
    !!neighborhood ||
    typeof min_price === "number" ||
    typeof max_price === "number" ||
    typeof beds === "number" ||
    typeof baths === "number";

  const isLandingState =
    !hasFiltersExplicit &&
    (sort === "latest" || !sort || sort === "trending") &&
    (page ?? 1) === 1 &&
    (per_page ?? 12) === 12;

  let itemsWithImages: PublicProperty[] = [];
  let total = 0;

  if (isLandingState) {
    const { items, total: t } = await getLatestProperties();
    itemsWithImages = items;
    total = t;
  } else {
    // Build base select
    const base = supabase
      .from("properties_public")
      .select(
        "property_id, property_url_key, headline, marketing_summary, price_usd, city, state_region, bedrooms, bathrooms, interior_sqft, favorite_count, full_address, full_address_norm, created_at",
        { count: "exact" }
      );

    // Apply the exact same search/filters/sort/paging via the reusable helper
    const query = buildPropertiesQuery(
      base,
      {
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
      },
      { canSeeDetails }
    );

    const { data, count, error } = await query;
    if (error) console.error("[properties] supabase error:", error);

    const items = (data || []) as (PublicProperty & {
      created_at?: string | null;
    })[];
    total = count ?? 0;

    // Attach first image URL
    itemsWithImages = items;
    if (items.length > 0) {
      const ids = items.map((p) => p.property_id);
      const { data: imgs, error: imgErr } = await supabase
        .from("property_images")
        .select("property_id,image_url,sort_order")
        .in("property_id", ids)
        .order("sort_order", { ascending: true });

      if (!imgErr && imgs) {
        const firstByProperty = new Map<string, string>();
        for (const row of imgs) {
          if (!firstByProperty.has(row.property_id) && row.image_url) {
            firstByProperty.set(row.property_id, toPublicUrl(row.image_url));
          }
        }
        itemsWithImages = items.map((p) => ({
          ...p,
          hero_image_url: firstByProperty.get(p.property_id) ?? null,
        }));
      }
    }
  }

  const title = hasFiltersExplicit ? "Search results" : "Browse properties";

  const currentPage = filters.page ?? 1;
  const perPage = filters.per_page ?? 12;
  const from = (currentPage - 1) * perPage;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: itemsWithImages.map((p, idx) => ({
      "@type": "ListItem",
      position: from + idx + 1,
      url: `${
        process.env.NEXT_PUBLIC_URL ?? "https://pear-property.vercel.app/"
      }/properties/${p.property_url_key}`,
      name: p.headline,
    })),
    numberOfItems: itemsWithImages.length,
  };

  return (
    <Section
      id="Properties"
      align="center"
      title={title}
      subtitle={
        hasFiltersExplicit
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

      {/* 🔒 Lock ALL filters (except Search) for non-buyers */}
      <FiltersClient initial={filters} locked={!canSeeDetails} />

      <ResultsGrid
        items={itemsWithImages}
        obfuscate={!canSeeDetails}
        canSeeDetails={canSeeDetails}
      />

      {itemsWithImages.length === 0 && (
        <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-[#0F172A14] bg-white p-6 text-center text-[#0F172A]/70">
          No properties found. Try widening your filters or clearing search.
        </div>
      )}

      {total > perPage && (
        <Pagination
          total={total}
          page={currentPage}
          perPage={perPage}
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
