import Link from "next/link";
import { Button } from "@/components/reusable/Button";
import PropertyMiniCard from "./bits/PropertyMiniCard";
import ChatBadge from "./bits/ChatBadge";
import DataEmptyState from "./bits/DataEmptyState";

type FavoritesTableProps = Readonly<{
  items: ReadonlyArray<{
    property_id: string;
    property_url_key: string;
    headline: string;
    price_usd: number | null;
    city: string | null;
    state_region: string | null;
    bedrooms: number | null;
    bathrooms: number | null;
    interior_sqft: number | null;
  }>;
}>;
export default function FavoritesTable({ items }: FavoritesTableProps) {
  if (items.length === 0) {
    return (
      <DataEmptyState
        title="No favorites yet"
        subtitle="Save homes to your favorites to see them here."
        action={
          <Button variant="primary">
            <Link href="/browse">Browse homes</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((property) => (
        <div
          key={property.property_id}
          className="flex items-center justify-between gap-3 rounded-xl border bg-white/70 p-3 shadow-sm backdrop-blur"
        >
          <PropertyMiniCard
            href={`/property/${property.property_url_key}`}
            headline={property.headline}
            priceUsd={property.price_usd ?? null}
            city={property.city ?? undefined}
            state={property.state_region ?? undefined}
            meta={`${property.bedrooms ?? "?"} bd • ${
              property.bathrooms ?? "?"
            } ba • ${
              property.interior_sqft
                ? `${property.interior_sqft} sqft`
                : "size —"
            }`}
            className="flex-1"
          />
          <div className="flex shrink-0 items-center gap-2">
            <ChatBadge count={0} />
            <Button variant="primary">
              <Link href={`/messages?property=${property.property_id}`}>
                Open chats
              </Link>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
