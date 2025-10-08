// app/properties/[slug]/page.tsx
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/auth/viewer";
import GoogleMapWidget, { MapMarker } from "@/components/maps/GoogleMapWidget";
import { Button } from "@/components/reusable/Button";
import type {
  PropertiesPublicRow,
  PropertyImageRow,
  ProfileRow,
  PriceHistoryRow,
} from "@/app/types/db";
import { FavoriteButton } from "@/components/properties/FavoriteButton";
import { ImageGallery } from "@/components/properties/ImageGallery";
import { AvatarOrInitials } from "@/components/reusable/AvatarOrInitials";
import { BackToResults } from "@/components/properties/BackToResults";
import { MessageSeller } from "@/components/properties/MessageSeller";
import { propertySlugParamSchema } from "@/lib/validation/property";
import SimilarHomesClient from "@/components/properties/SimilarHomesClient";
import PriceHistoryChart from "@/components/properties/PriceHistoryChart";
import MortgageEstimator from "@/components/properties/MortgageEstimator";
import ShareCard from "@/components/properties/ShareCard";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function fieldRow(label: string, value?: string | number | null) {
  const missing = value === null || value === undefined || value === "";
  return (
    <div className="flex items-center justify-between border-b border-[#0F172A14] py-2">
      <span className="text-sm text-[#0F172A]/70">{label}</span>
      <span className="text-sm font-medium text-[#0F172A]">
        {missing ? "Not provided" : value}
      </span>
    </div>
  );
}

function pill(text: string) {
  return (
    <span
      key={text}
      className="inline-flex items-center rounded-full border border-[#0F172A14] bg-white px-3 py-1 text-xs font-medium text-[#0F172A] shadow-sm"
    >
      {text}
    </span>
  );
}

function formatUsd(n: number | null | undefined) {
  if (n === null || n === undefined) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function StatTile({
  label,
  value,
  icon,
  emphasis = false,
}: {
  label: string;
  value: string | number | null | undefined;
  icon?: React.ReactNode;
  emphasis?: boolean;
}) {
  const missing = value === null || value === undefined || value === "";
  return (
    <div
      className="flex min-w-0 flex-col items-start rounded-xl border border-[#0F172A14] bg-white p-4 shadow-sm"
      role="group"
      aria-label={label}
    >
      <div className="mb-1 flex items-center gap-2">
        {icon && <span className="text-xl">{icon}</span>}
        <span className="text-xs font-medium uppercase tracking-wide text-[#475569]">
          {label}
        </span>
      </div>
      <div
        className={`${
          emphasis ? "text-lg" : "text-base"
        } min-w-0 font-semibold text-[#0F172A]`}
      >
        <span className="block break-words">
          {missing ? "Not provided" : value}
        </span>
      </div>
    </div>
  );
}

function MapLegend() {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
      <span className="inline-flex items-center gap-1 rounded-full border border-[#0F172A14] bg-white px-2 py-1">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ background: "#73981D" }}
        />
        This home
      </span>
      <span className="inline-flex items-center gap-1 rounded-full border border-[#0F172A14] bg-white px-2 py-1">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ background: "#D97913" }}
        />
        Nearby homes
      </span>
    </div>
  );
}

export default async function PropertyDetailsPage(props: PageProps) {
  const { slug } = propertySlugParamSchema.parse(await props.params);
  const sp = await props.searchParams;
  const allowPreview = sp.preview === "1";

  const supabase = await createSupabaseServerClient();
  const viewer = await getViewer();
  const isBuyer = viewer.isLoggedIn && viewer.buyerActive;

  // ---- Load the public row first -------------------------------------------------------
  const { data: rowData, error: rowErr } = await supabase
    .from("properties_public")
    .select(
      `
      property_id, property_url_key, headline, marketing_summary, price_usd,
      address_line1, address_line2, city, state_region, postal_code,
      latitude, longitude, bedrooms, bathrooms, interior_sqft, amenities,
      market_status, published_at, created_at, updated_at, favorite_count,
      full_address
    `
    )
    .eq("property_url_key", slug)
    .limit(1)
    .maybeSingle();

  if (rowErr || !rowData) {
    console.error("[property details] fetch error:", rowErr);
    redirect("/properties");
  }
  const row = rowData as PropertiesPublicRow;

  // ---- Seller-ownership probe ----------------------------------------------------------
  let isSellerViewer = false;
  let sellerUserIdFinal: string | null = null;

  if (viewer.isLoggedIn) {
    const { data: ownRow } = await supabase
      .from("properties")
      .select("seller_user_id, property_id")
      .eq("property_id", row.property_id)
      .eq("seller_user_id", viewer.userId)
      .maybeSingle();

    if (ownRow) {
      isSellerViewer = true;
      sellerUserIdFinal = ownRow.seller_user_id as string;
    }
  }

  // ---- Gate: if neither buyer nor seller, require login --------------------------------
  const allowPublicPreview = allowPreview === true;

  if (!isBuyer && !isSellerViewer && !allowPublicPreview) {
    redirect(
      `/auth/login?redirectTo=${encodeURIComponent(`/properties/${slug}`)}`
    );
  }

  // ---- Images --------------------------------------------------------------------------
  const { data: images } = await supabase
    .from("property_images")
    .select("image_id, property_id, image_url, sort_order, created_at")
    .eq("property_id", row.property_id)
    .order("sort_order", { ascending: true })
    .limit(30);
  const gallery = (images ?? []) as PropertyImageRow[];

  // ---- Base extras ---------------------------------------------------------------------
  let yearBuilt: number | null = null;
  let lotSqft: number | null = null;
  let propertyType:
    | "single_family"
    | "multi_family"
    | "condo"
    | "townhouse"
    | "land"
    | "coop"
    | "manufactured"
    | string
    | null = null;

  {
    const { data: base } = await supabase
      .from("properties")
      .select("seller_user_id, year_built, lot_sqft, property_type")
      .eq("property_id", row.property_id)
      .maybeSingle();

    sellerUserIdFinal =
      sellerUserIdFinal ??
      (base?.seller_user_id as string | null | undefined) ??
      null;
    yearBuilt = (base?.year_built as number | null | undefined) ?? null;
    lotSqft = (base?.lot_sqft as number | null | undefined) ?? null;
    propertyType = (base?.property_type as typeof propertyType) ?? null;
  }

  // ---- Seller profile ------------------------------------------------------------------
  let seller: ProfileRow | null = null;
  if (sellerUserIdFinal) {
    const { data: sellerRow } = await supabase
      .from("profiles")
      .select("user_id, display_name, avatar_url, is_seller")
      .eq("user_id", sellerUserIdFinal)
      .maybeSingle();
    seller = (sellerRow ?? null) as ProfileRow | null;
  }

  // ---- City average (simple mean) ------------------------------------------------------
  let cityAvg: number | null = null;
  if (row.city && row.state_region) {
    const { data: avgAgg } = await supabase
      .from("properties_public")
      .select("price_usd")
      .eq("city", row.city)
      .eq("state_region", row.state_region)
      .not("price_usd", "is", null);

    if (avgAgg && avgAgg.length > 1) {
      const sum = avgAgg.reduce((a, b) => a + (b.price_usd ?? 0), 0);
      cityAvg = Math.round(sum / avgAgg.length);
    }
  }

  // ---- Price history -------------------------------------------------------------------
  const { data: ph } = await supabase
    .from("price_history")
    .select("price_history_id, price_usd, source, noted_at")
    .eq("property_id", row.property_id)
    .order("noted_at", { ascending: false })
    .limit(24);

  const priceHistory = (ph ?? []) as Pick<
    PriceHistoryRow,
    "price_history_id" | "price_usd" | "source" | "noted_at"
  >[];

  // ---- Presentation helpers ------------------------------------------------------------
  const fullAddr =
    row.full_address ||
    [
      row.address_line1,
      row.address_line2,
      row.city,
      row.state_region,
      row.postal_code,
    ]
      .filter(Boolean)
      .join(", ");

  const lat = row.latitude ?? null;
  const lng = row.longitude ?? null;

  // ---- Nearby markers ------------------------------------------------------------------
  let nearbyMarkers: MapMarker[] = [];
  if (lat !== null && lng !== null) {
    const { data: nearbyIds } = await supabase.rpc("nearby_properties", {
      _property_id: row.property_id,
    });

    const ids: string[] = Array.isArray(nearbyIds)
      ? (nearbyIds as { property_id: string }[]).map((n) => n.property_id)
      : [];

    if (ids.length) {
      const { data: nearProps } = await supabase
        .from("properties_public")
        .select("property_id, property_url_key, headline, latitude, longitude")
        .in("property_id", ids)
        .limit(20);

      nearbyMarkers =
        (nearProps ?? [])
          .filter((p) => p.latitude !== null && p.longitude !== null)
          .map((p) => {
            const href = isBuyer
              ? `/properties/${p.property_url_key}`
              : allowPreview
              ? `/auth/login?from=${encodeURIComponent(
                  `/properties/${p.property_url_key}`
                )}`
              : "/auth/login";
            return {
              id: p.property_id as string,
              title: (p.headline as string) ?? "Nearby home",
              position: {
                lat: p.latitude as number,
                lng: p.longitude as number,
              },
              href,
            } as MapMarker;
          }) ?? [];
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: row.headline,
    description: row.marketing_summary ?? undefined,
    offers: row.price_usd
      ? { "@type": "Offer", price: row.price_usd, priceCurrency: "USD" }
      : undefined,
    address: fullAddr || undefined,
  };

  const mapsKeyPresent = !!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  // comparison vs city average
  const diffPct =
    row.price_usd && cityAvg
      ? ((row.price_usd - cityAvg) / cityAvg) * 100
      : null;

  return (
    <section className="sm:ml-10 sm:mr-10">
      <div className="mx-auto w-full max-w-6xl px-6 md:px-8 py-10">
        <div className="mb-6">
          <BackToResults className="inline-flex items-center gap-2 rounded-full border border-[#0F172A14] bg-white px-3 py-1 text-sm text-[#0F172A] shadow-sm transition hover:bg-[#F9FBF4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D]" />
        </div>

        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold text-[#0F172A]">
            {row.headline}
          </h1>
          <p className="text-[#0F172A]/70">
            {fullAddr || "Not provided by seller"}
          </p>
        </header>

        {/* Gallery */}
        <div className="mt-6">
          <ImageGallery
            images={gallery.map((g) => ({ id: g.image_id, src: g.image_url }))}
            headline={row.headline}
            maxThumbs={8}
          />
        </div>

        {/* At a glance */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          <StatTile
            label="Price"
            value={formatUsd(row.price_usd)}
            emphasis
            icon={
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                className="text-[#73981D]"
              >
                <path
                  fill="currentColor"
                  d="M12 1a3 3 0 013 3v1h2a2 2 0 012 2v3h-2V7H7v3H5V7a2 2 0 012-2h2V4a3 3 0 013-3m-7 9h14v10a2 2 0 01-2 2H7a2 2 0 01-2-2V10zm4 3v6h2v-6H9m4 0v6h2v-6h-2z"
                />
              </svg>
            }
          />
          <StatTile
            label="Bedrooms"
            value={row.bedrooms ?? "—"}
            icon={
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                className="text-[#D97913]"
              >
                <path
                  fill="currentColor"
                  d="M7 7h10a3 3 0 013 3v7h-2v-2H6v2H4v-7a3 3 0 013-3m0 2a1 1 0 00-1 1v2h12v-2a1 1 0 00-1-1H7z"
                />
              </svg>
            }
          />
          <StatTile
            label="Bathrooms"
            value={row.bathrooms ?? "—"}
            icon={
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                className="text-[#73981D]"
              >
                <path
                  fill="currentColor"
                  d="M7 3a3 3 0 013 3v5h8v2h-1a4 4 0 01-8 0H7v-2h1V6a1 1 0 10-2 0v1H4V6a3 3 0 013-3z"
                />
              </svg>
            }
          />
          <StatTile
            label="Interior (sqft)"
            value={row.interior_sqft ?? "—"}
            icon={
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                className="text-[#D97913]"
              >
                <path fill="currentColor" d="M3 3h18v18H3V3m2 2v14h14V5H5z" />
              </svg>
            }
          />
          <StatTile
            label="Year built"
            value={yearBuilt ?? "Not provided"}
            icon={
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                className="text-[#73981D]"
              >
                <path fill="currentColor" d="M12 3l9 7h-3v9H6v-9H3l9-7z" />
              </svg>
            }
          />
          <StatTile
            label="Lot (sqft)"
            value={lotSqft ?? "Not provided"}
            icon={
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                className="text-[#D97913]"
              >
                <path fill="currentColor" d="M4 4h16v16H4V4m2 2v12h12V6H6z" />
              </svg>
            }
          />
        </div>

        {/* Main grid (12-col on lg, stack below) */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left/content */}
          <div className="space-y-6 lg:col-span-8">
            {/* About */}
            <section className="rounded-2xl border border-[#0F172A14] bg-white p-5">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                About this home
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#0F172A]/80">
                {row.marketing_summary || "Not provided by seller"}
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {fieldRow("Property type", propertyType ?? "—")}
                {fieldRow(
                  "Market status",
                  row.market_status
                    ? row.market_status.replaceAll("_", " ")
                    : "—"
                )}
                {fieldRow(
                  "Published",
                  row.published_at
                    ? new Date(row.published_at).toLocaleDateString()
                    : ""
                )}
                {fieldRow(
                  "Last updated",
                  row.updated_at
                    ? new Date(row.updated_at).toLocaleDateString()
                    : ""
                )}
              </div>
            </section>

            {/* Amenities */}
            <section className="rounded-2xl border border-[#0F172A14] bg-white p-5">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Amenities
              </h2>
              {Array.isArray(row.amenities) && row.amenities.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {row.amenities.map((a) => pill(a))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-[#0F172A]/70">
                  Not provided by seller.
                </p>
              )}
            </section>

            {/* Location */}
            <section className="rounded-2xl border border-[#0F172A14] bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#0F172A]">
                  Location
                </h2>
                {!mapsKeyPresent && (
                  <span className="text-xs text-[#0F172A]/60">
                    Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY for embedded map.
                  </span>
                )}
              </div>

              {/* ALWAYS show a map if we have either lat/lng or an address */}
              {lat !== null && lng !== null ? (
                <GoogleMapWidget
                  center={{ lat, lng }}
                  zoom={16}
                  markers={[
                    {
                      id: row.property_id,
                      position: { lat, lng },
                      title: row.headline,
                      href: "#",
                      primary: true,
                    },
                    ...nearbyMarkers,
                  ]}
                  enableGoogle
                  className="h-[360px] w-full rounded-xl border border-[#0F172A14]"
                />
              ) : fullAddr ? (
                <GoogleMapWidget
                  centerQuery={fullAddr}
                  zoom={16}
                  // no markers yet (we don’t have lat/lng), widget will pin the geocoded center
                  markers={[]}
                  enableGoogle
                  className="h-[360px] w-full rounded-xl border border-[#0F172A14]"
                />
              ) : (
                <div className="flex h-[240px] items-center justify-center rounded-xl border border-[#0F172A14] bg-[linear-gradient(135deg,#F4FAE9,#fff)] text-[#0F172A]/70">
                  Location not provided by seller
                </div>
              )}

              <MapLegend />

              {/* City average — clamped to container with an average tick */}
              <div className="mt-4 rounded-lg border border-[#0F172A14] bg-white p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-[#0F172A]/70">City average</div>
                  <div className="text-base font-semibold text-[#0F172A]">
                    {cityAvg
                      ? new Intl.NumberFormat("en-US", {
                          style: "currency",
                          currency: "USD",
                          maximumFractionDigits: 0,
                        }).format(cityAvg)
                      : "—"}
                  </div>
                </div>

                <div className="mt-2">
                  <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                    {/* average tick at 100% */}
                    <div
                      className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-[#9CA3AF]"
                      style={{ left: "100%" }}
                      aria-hidden
                    />
                    {/* this home position (clamped 0–100%) */}
                    {row.price_usd && cityAvg ? (
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-[#73981D]"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(100, (row.price_usd / cityAvg) * 100)
                          )}%`,
                        }}
                        aria-hidden
                      />
                    ) : null}
                  </div>

                  {row.price_usd && cityAvg ? (
                    <div className="mt-1 text-[11px] text-[#475569]">
                      This home is{" "}
                      <span
                        className={
                          diffPct && diffPct >= 0
                            ? "text-[#166534] font-medium"
                            : "text-[#9A3412] font-medium"
                        }
                      >
                        {diffPct
                          ? `${Math.abs(diffPct).toFixed(1)}% ${
                              diffPct >= 0 ? "above" : "below"
                            }`
                          : "—"}
                      </span>{" "}
                      the city average.
                    </div>
                  ) : null}
                </div>
              </div>
            </section>

            {/* Price history — full width for readability */}
            <section className="rounded-2xl border border-[#0F172A14] bg-white p-5">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Price history
              </h2>
              <div className="mt-3">
                <PriceHistoryChart history={priceHistory} />
              </div>
            </section>
          </div>

          {/* Right/sidebar */}
          <aside className="space-y-6 lg:col-span-4 lg:sticky lg:top-24 self-start">
            <div className="rounded-2xl border border-[#0F172A14] bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-[#0F172A]">
                Listed by
              </h3>
              <div className="mt-3 flex items-center gap-3">
                <AvatarOrInitials
                  name={seller?.display_name ?? "Owner"}
                  src={seller?.avatar_url ?? null}
                  className="h-11 w-11"
                />
                <div>
                  <div className="text-sm font-medium text-[#0F172A]">
                    {seller?.display_name || "Owner (name not provided)"}
                  </div>
                  <div className="text-xs text-[#0F172A]/60">
                    {seller?.is_seller ? "Verified seller" : "Seller"}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-2">
                {viewer.isLoggedIn ? (
                  <>
                    <MessageSeller
                      propertyId={row.property_id}
                      sellerUserId={sellerUserIdFinal}
                    />
                    <FavoriteButton
                      propertyId={row.property_id}
                      ownerUserId={sellerUserIdFinal}
                    />
                  </>
                ) : (
                  <Link
                    href={`/auth/login?redirectTo=${encodeURIComponent(
                      `/properties/${row.property_url_key}`
                    )}`}
                  >
                    <Button className="w-full" variant="accent">
                      Sign in to message or favorite
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            {/* Mortgage estimator fills the previous empty space nicely */}
            <MortgageEstimator price={row.price_usd} />

            {/* Facts & features */}
            <div className="rounded-2xl border border-[#0F172A14] bg-white p-5">
              <h4 className="text-sm font-semibold text-[#0F172A]">
                Facts & features
              </h4>
              <div className="mt-2">
                {fieldRow("Type", propertyType ?? "—")}
                {fieldRow("Market status", row.market_status)}
                {fieldRow(
                  "Published",
                  row.published_at
                    ? new Date(row.published_at).toLocaleDateString()
                    : ""
                )}
                {fieldRow(
                  "Last updated",
                  row.updated_at
                    ? new Date(row.updated_at).toLocaleDateString()
                    : ""
                )}
                {fieldRow("Favorites", row.favorite_count ?? 0)}
              </div>
            </div>

            {/* Share/Copy link */}
            <ShareCard />
          </aside>
        </div>

        {/* FULL-WIDTH Similar Homes section (after the grid) */}
        <div className="mt-8">
          <SimilarHomesClient
            propertyId={row.property_id}
            isBuyer={isBuyer}
            city={row.city ?? null}
            stateRegion={row.state_region ?? null}
            className="rounded-2xl border border-[#0F172A14] bg-white p-6"
          />
        </div>

        {/* JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </div>
    </section>
  );
}
