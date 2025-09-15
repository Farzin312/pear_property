import { getViewer } from "@/lib/auth/viewer";
import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";
import MembershipStatus from "@/components/dashboard/MembershipStatus";
import ListingsTable from "@/components/dashboard/ListingsTable";
import FavoritesTable from "@/components/dashboard/FavoritesTable";
import SubscriptionPrefs from "@/components/dashboard/SubscriptionPrefs";
import {
  getBuyerFavoritesWithSellers,
  getMailingPref,
} from "@/lib/db/dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const viewer = await getViewer();
  if (
    !viewer ||
    typeof viewer.userId !== "string" ||
    typeof viewer.isLoggedIn !== "boolean"
  ) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-2xl font-bold text-slate-900">Please sign in</h1>
      </main>
    );
  }
  if (!viewer?.isLoggedIn) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-2xl font-bold text-slate-900">Please sign in</h1>
      </main>
    );
  }

  const supabase = await createSupabaseServerClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_buyer,is_seller")
    .eq("user_id", viewer.userId)
    .maybeSingle();

  const [mailing, favorites] = await Promise.all([
    getMailingPref(viewer.userId),
    getBuyerFavoritesWithSellers(viewer.userId),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-slate-900">Your Dashboard</h1>
        <p className="text-slate-600">
          Manage your plan, listings, favorites, and alerts.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {profile?.is_seller ? (
            <section aria-labelledby="your-listings" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2
                  id="your-listings"
                  className="text-base font-semibold text-slate-900"
                >
                  Your listings
                </h2>
                <a
                  href="/sell/new"
                  className="text-sm font-medium text-[#73981D] hover:underline"
                >
                  + New listing
                </a>
              </div>
              {/* @ts-expect-error Async Server Component */}
              <ListingsTable userId={viewer.id} />
            </section>
          ) : null}

          <section aria-labelledby="favorites" className="space-y-3">
            <h2
              id="favorites"
              className="text-base font-semibold text-slate-900"
            >
              Your saved homes
            </h2>
            <FavoritesTable
              items={favorites.map((p) => ({
                property_id: p.property_id,
                property_url_key: p.property_url_key,
                headline: p.headline,
                price_usd: p.price_usd,
                city: p.city,
                state_region: p.state_region,
                bedrooms: p.bedrooms,
                bathrooms: p.bathrooms,
                interior_sqft: p.interior_sqft,
              }))}
            />
          </section>
        </div>

        <aside className="space-y-6">
          {/* @ts-expect-error Async Server Component */}
          <MembershipStatus userId={viewer.id} />
          <SubscriptionPrefs initialOptIn={Boolean(mailing.opted_in)} />
        </aside>
      </div>
    </main>
  );
}
