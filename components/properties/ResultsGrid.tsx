import PropertyCard, {
  type PublicProperty,
} from "@/components/reusable/PropertyCard";

export default function ResultsGrid({
  items,
  obfuscate = false,
}: {
  items: PublicProperty[];
  /** If true, blur details (used for non-buyer viewers) */
  obfuscate?: boolean;
}) {
  return (
    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 md:px-7">
      {items.map((p) => (
        <PropertyCard key={p.property_id} p={p} obfuscate={obfuscate} />
      ))}
    </div>
  );
}
