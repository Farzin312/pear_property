// components/dashboard/FavoriteGrid.tsx
import Link from "next/link";

type Card = {
  property_id: string;
  property_url_key: string;
  headline: string | null;
  price_usd: number | null;
  city: string | null;
  state_region: string | null;
  is_favorited?: boolean;
  has_conversation?: boolean;
};

export default function FavoriteGrid({
  items,
  emptyLabel,
}: {
  items: Card[];
  emptyLabel: string;
}) {
  if (!items.length) {
    return (
      <div className="rounded-2xl border border-black/10 bg-white p-5 text-sm text-[#475569]">
        {emptyLabel}
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((p) => (
        <article
          key={p.property_id}
          className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm"
        >
          <h3 className="line-clamp-1 text-sm font-semibold text-[#0F172A]">
            <Link
              href={`/properties/${p.property_url_key}`}
              className="hover:underline"
              prefetch
            >
              {p.headline ?? "Untitled Listing"}
            </Link>
          </h3>
          <div className="mt-2 text-sm text-[#475569]">
            {p.city}, {p.state_region}
          </div>
          <div className="mt-2 text-base font-bold text-[#0F172A]">
            {p.price_usd ? `$${p.price_usd.toLocaleString()}` : "—"}
          </div>
          {typeof p.has_conversation === "boolean" && (
            <div className="mt-3 text-xs">
              {p.has_conversation ? (
                <span className="rounded-full bg-[#73981D1A] px-2 py-1 text-[#0F172A]">
                  You’ve messaged this seller
                </span>
              ) : (
                <span className="rounded-full bg-black/5 px-2 py-1 text-[#475569]">
                  No conversation yet
                </span>
              )}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
