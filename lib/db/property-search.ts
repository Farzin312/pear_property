
export type PropertyFilters = {
  q?: string;
  city?: string;
  state?: string;
  neighborhood?: string;
  min_price?: number;
  max_price?: number;
  beds?: number;
  baths?: number;
  sort?: "trending" | "price_low" | "price_high" | "latest";
  page?: number;
  per_page?: number;
};

/** Minimal chainable API we rely on (matches PostgrestFilterBuilder structurally) */
export interface ChainableQuery {
  ilike(column: string, pattern: string): this;
  gte(column: string, value: number): this;
  lte(column: string, value: number): this;
  order(
    column: string,
    opts?: { ascending?: boolean; nullsFirst?: boolean; nullsLast?: boolean }
  ): this;
  range(from: number, to: number): this;
  or(filter: string): this;
}

/** Normalizes a loose user query for both ILIKE and normalized-address matching */
export function normalizeLooseTerm(raw: string) {
  const term = raw.trim().replace(/%/g, "").replace(/[,]+/g, " ").replace(/\s+/g, " ");
  const norm = raw.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
  const maybeZip = raw.match(/\b\d{5}\b/)?.[0];
  return { term, norm, maybeZip };
}

/**
 * Applies the EXACT same search/filter/sort/paging rules used on the Properties page
 * to a Supabase Postgrest query builder, without executing it.
 *
 * Keep behavior identical across pages (Hero search, etc.) by reusing this.
 */
export function buildPropertiesQuery<T extends ChainableQuery>(
  base: T, // e.g. supabase.from('properties_public').select(..., { count: 'exact' })
  filters: PropertyFilters,
  opts: { canSeeDetails: boolean }
): T {
  const {
    q,
    city,
    state,
    neighborhood,
    min_price,
    max_price,
    beds,
    baths,
    sort = "trending",
    page = 1,
    per_page = 12,
  } = filters;

  let query = base;

  if (q && q.trim()) {
    const { term, norm, maybeZip } = normalizeLooseTerm(q);

    const orParts: string[] = [
      `headline.ilike.%${term}%`,
      `marketing_summary.ilike.%${term}%`,
      `city.ilike.%${term}%`,
      `state_region.ilike.%${term}%`,
      `address_line1.ilike.%${term}%`,
      `address_line2.ilike.%${term}%`,
      `full_address.ilike.%${term}%`,
      `full_address_norm.ilike.%${norm}%`,
    ];
    if (maybeZip) orParts.push(`postal_code.eq.${maybeZip}`);

    query = query.or(orParts.join(","));
  }

  if (city) query = query.ilike("city", `%${city}%`);
  if (state) query = query.ilike("state_region", `%${state}%`);
  if (neighborhood) query = query.ilike("marketing_summary", `%${neighborhood}%`);

  if (typeof min_price === "number" && opts.canSeeDetails) {
    query = query.gte("price_usd", min_price);
  }
  if (typeof max_price === "number" && opts.canSeeDetails) {
    query = query.lte("price_usd", max_price);
  }
  if (typeof beds === "number" && opts.canSeeDetails) {
    query = query.gte("bedrooms", beds);
  }
  if (typeof baths === "number" && opts.canSeeDetails) {
    query = query.gte("bathrooms", baths);
  }

  if (sort === "price_low") {
    query = query.order("price_usd", { ascending: true, nullsFirst: true });
  } else if (sort === "price_high") {
    query = query.order("price_usd", { ascending: false, nullsLast: false });
  } else if (sort === "latest") {
    query = query.order("created_at", { ascending: false, nullsFirst: false });
  } else {
    // trending
    query = query
      .order("favorite_count", { ascending: false, nullsFirst: true })
      .order("price_usd", { ascending: true, nullsFirst: true });
  }

  const perPage = per_page ?? 12;
  const currentPage = page ?? 1;
  const from = (currentPage - 1) * perPage;
  const to = from + perPage - 1;

  query = query.range(from, to);
  return query;
}
