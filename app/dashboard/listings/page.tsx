// app/(dashboard)/dashboard/listings/page.tsx
import { getUserOrRedirect } from "@/lib/auth/guard";
import { getMySellerListingsPaged } from "@/app/data/dashboard";
import ListingsTable from "@/components/dashboard/ListingsTable";
import ListingCreateDialogTrigger from "@/components/dashboard/ListingCreateDialogTrigger";

export const metadata = { title: "Your Listings | Pear Property" };

export default async function ListingsPage(props: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await getUserOrRedirect();
  const sp = await props.searchParams;
  const page = Math.max(1, Number(sp?.page ?? 1));
  const pageSize = 20;

  // IMPORTANT: getMySellerListingsPaged must include all statuses (active + inactive).
  const { items, total } = await getMySellerListingsPaged(
    user.id,
    page,
    pageSize
  );

  return (
    <div className="space-y-4">
      <header>
        <section className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(600px_200px_at_20%_-20%,#73981D15,transparent),radial-gradient(400px_180px_at_90%_10%,#D9791312,transparent)]" />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A]">
                Your listings
              </h1>
              <p className="mt-1 text-sm text-[#475569]">
                Create, edit, publish, or set listings inactive.
              </p>
            </div>
            <ListingCreateDialogTrigger />
          </div>
        </section>
      </header>

      <ListingsTable
        items={items}
        page={page}
        pageSize={pageSize}
        total={total}
      />
    </div>
  );
}
