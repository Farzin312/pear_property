// app/dashboard/favorites/page.tsx
import { getUserOrRedirect } from "@/lib/auth/guard";
import { getMyFavoritesWithConversationFlags } from "@/app/data/dashboard";
import FavoriteGrid from "@/components/dashboard/FavoriteGrid";

export const metadata = { title: "Your Favorites | Pear Property" };

export default async function FavoritesPage() {
  const user = await getUserOrRedirect();
  const items = await getMyFavoritesWithConversationFlags(user.id);
  return (
    <div className="space-y-4">
      <header>
        <section className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-[#0F172A]">Your favorites</h1>
          <p className="text-sm text-[#475569]">
            See which favorites you’ve already messaged the seller about.
          </p>
        </section>
      </header>
      <FavoriteGrid
        items={items}
        emptyLabel="You haven’t favorited any listings yet."
      />
    </div>
  );
}
