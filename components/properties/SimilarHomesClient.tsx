"use client";

import * as React from "react";
import Spinner from "@/components/properties/Spinner";
import PropertyCard, {
  PublicProperty,
} from "@/components/reusable/PropertyCard";
import LockedCardClient from "@/components/properties/LockedCardClient";
import Link from "next/link";
import { Button } from "@/components/reusable/Button";

export function SimilarHomesClient({
  propertyId,
  isBuyer,
  className = "",
  city,
  stateRegion,
}: {
  propertyId: string;
  isBuyer: boolean;
  className?: string;
  /** Optional context used for the Explore button */
  city?: string | null;
  stateRegion?: string | null;
}) {
  const [loading, setLoading] = React.useState(true);
  const [items, setItems] = React.useState<PublicProperty[]>([]);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `/api/properties/similar?property_id=${encodeURIComponent(
            propertyId
          )}`,
          { method: "GET", credentials: "same-origin" }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as { items: PublicProperty[] };
        if (!alive) return;
        setItems(json.items);
        setErr(null);
      } catch (e: unknown) {
        if (!alive) return;
        setErr(e instanceof Error ? e.message : "Failed to load similar homes");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [propertyId]);

  const exploreHref =
    city && stateRegion
      ? `/properties?city=${encodeURIComponent(
          city
        )}&state=${encodeURIComponent(stateRegion)}`
      : `/properties`;

  const headerSubtitle = isBuyer
    ? "Curated listings close to this home."
    : "Curated listings close to this home. Join to unlock full details.";

  const visibleCount = Math.min(items.length, 4);

  return (
    <section className={className}>
      {/* Header */}
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#0F172A]">
            Nearby Listings
          </h2>
          <p className="text-sm text-[#0F172A]/60">{headerSubtitle}</p>
        </div>

        {/* CTA shows for everyone.
            - Buyers: direct link with filters
            - Non-buyers/logged-out: same button wrapped to open membership modal */}
        {isBuyer ? (
          <Link href={exploreHref} className="self-start sm:self-auto">
            <Button variant="accent" className="px-5 py-2 text-sm">
              Explore more in {city ?? "this area"}
            </Button>
          </Link>
        ) : (
          <LockedCardClient>
            <Button
              variant="accent"
              className="font-medium rounded-full"
              aria-label="Join to explore more listings"
            >
              Explore more nearby
            </Button>
          </LockedCardClient>
        )}
      </div>

      {loading ? (
        <div className="flex h-[160px] items-center justify-center">
          <Spinner size={36} />
        </div>
      ) : err ? (
        <div className="rounded-lg border border-[#0F172A14] bg-[#FFF7ED] p-3 text-sm text-[#7C2D12]">
          {err}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-[#0F172A14] bg-white p-4 text-sm text-[#0F172A]/70">
          No nearby homes found.
        </div>
      ) : (
        <>
          {/* Show exactly up to 4 in a single row on large screens */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.slice(0, 4).map((p) => {
              const card = (
                <PropertyCard
                  key={p.property_id}
                  p={p}
                  obfuscate={!isBuyer}
                  disableLink={!isBuyer}
                  showFavorites={false}
                />
              );
              return !isBuyer ? (
                <LockedCardClient key={p.property_id}>{card}</LockedCardClient>
              ) : (
                card
              );
            })}
          </div>

          {/* Footnote row */}
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-[#0F172A]/60">
              Showing {visibleCount} of {items.length}
            </span>
            {/* Secondary CTA mirrors the header (helps when users scroll past the title) */}
            {isBuyer ? (
              <Link href={exploreHref}>
                <Button variant="accent" className="px-4 py-2 text-xs">
                  See all matches
                </Button>
              </Link>
            ) : (
              <LockedCardClient>
                <button
                  type="button"
                  className="rounded-full border border-[#0F172A14] bg-white px-4 py-2 text-xs font-medium text-[#0F172A] shadow-sm hover:bg-[#F9FBF4]"
                  aria-label="Join to see all matches"
                >
                  See all matches
                </button>
              </LockedCardClient>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default SimilarHomesClient;
