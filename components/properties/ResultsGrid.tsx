import PropertyCard, {
  type PublicProperty,
} from "@/components/reusable/PropertyCard";
import LockedCardClient from "@/components/properties/LockedCardClient";

export default function ResultsGrid({
  items,
  obfuscate = false,
  canSeeDetails,
}: {
  items: PublicProperty[];
  obfuscate?: boolean;
  /** true if viewer.isLoggedIn && viewer.buyerActive */
  canSeeDetails: boolean;
}) {
  return (
    <div className="mt-6 grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 md:px-7">
      {items.map((p, idx) => {
        const locked = obfuscate && idx > 0;
        const publicPreview =
          !canSeeDetails && !locked && obfuscate && idx === 0;
        const href = `/properties/${p.property_url_key}${
          publicPreview ? "?preview=1" : ""
        }`;

        const card = (
          <PropertyCard
            key={p.property_id}
            p={p}
            obfuscate={locked}
            showFavorites={!locked}
            disableLink={false}
            hrefOverride={href}
            className="h-full"
          />
        );

        return locked ? (
          <LockedCardClient key={p.property_id}>{card}</LockedCardClient>
        ) : (
          card
        );
      })}
    </div>
  );
}
