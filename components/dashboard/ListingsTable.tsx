import Link from "next/link";
import { Button } from "@/components/reusable/Button";
import PropertyMiniCard from "./bits/PropertyMiniCard";
import ChatBadge from "./bits/ChatBadge";
import DataEmptyState from "./bits/DataEmptyState";
import { getSellerListingsWithChatCounts } from "@/lib/db/dashboard";

export default async function ListingsTable({ userId }: { userId: string }) {
  const rows = await getSellerListingsWithChatCounts(userId);

  if (rows.length === 0) {
    return (
      <DataEmptyState
        title="No listings yet"
        subtitle="Create your first listing to start getting interest from local buyers."
        action={
          <Button variant="primary">
            <Link href="/sell/new">Create a listing</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {rows.map(({ property, conversation_count }) => (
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
            <ChatBadge count={conversation_count} />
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
