// app/dashboard/page.tsx
export const dynamic = "force-dynamic";

import { getUserOrRedirect } from "@/lib/auth/guard";
import {
  getOverviewStats,
  getRecentNotifications,
  getRecentConversations,
  getRecentFavoritesAffectingSeller,
  getProfileWithSubscription,
} from "@/app/data/dashboard";
import KpiStat from "@/components/dashboard/KpiStat";
import NotificationList from "@/components/dashboard/NotificationList";
import ConversationList from "@/components/dashboard/ConversationList";
import FavoriteGrid from "@/components/dashboard/FavoriteGrid";
import Link from "next/link";

function initials(nameOrEmail: string) {
  const s = nameOrEmail.trim();
  if (!s) return "PP";
  const parts = s.includes("@") ? s.replace(/@.*/, "") : s;
  return parts
    .split(/[.\s_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default async function DashboardHome() {
  const user = await getUserOrRedirect();
  const [profile, stats, notifications, convos, sellerFavs] = await Promise.all(
    [
      getProfileWithSubscription(user.id),
      getOverviewStats(user.id),
      getRecentNotifications(user.id),
      getRecentConversations(user.id, 5),
      getRecentFavoritesAffectingSeller(user.id, 6),
    ]
  );

  const greetingName = profile?.display_name?.trim() || "there";
  const avatarUrl = profile?.avatar_url || "";

  return (
    <>
      {/* Hero / Welcome panel */}
      <section
        className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-6 shadow-sm"
        aria-label="Welcome"
      >
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(600px_200px_at_20%_-20%,#73981D15,transparent),radial-gradient(400px_180px_at_90%_10%,#D9791312,transparent)]" />

        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-black/10 bg-[#f1f5f9] text-[#0F172A] grid place-items-center">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Your avatar"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-sm font-semibold">
                {initials(
                  profile?.display_name || user.email || "Pear Property"
                )}
              </span>
            )}
          </div>

          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Welcome back, {greetingName}
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Your account at a glance — messages, favorites, and listings.
            </p>
          </div>
        </div>

        {/* Quick actions */}
        <div className="mt-4 flex justify-center sm:justify-normal flex-wrap gap-2 ">
          <Link
            prefetch
            href="/dashboard/profile"
            className="rounded-xl border border-[#ab444433] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#d2999933] focus:outline-none focus:ring-2 focus:ring-[#73981D]"
          >
            Edit profile
          </Link>
          <Link
            prefetch
            href="/dashboard/favorites"
            className="rounded-xl border border-[#73981D33] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#73981D0D] focus:outline-none focus:ring-2 focus:ring-[#73981D]"
          >
            View favorites
          </Link>
          <Link
            prefetch
            href="/dashboard/listings"
            className="rounded-xl border border-[#D9791333] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#D979130D] focus:outline-none focus:ring-2 focus:ring-[#D97913]"
          >
            Manage listings
          </Link>
          <Link
            prefetch
            href="/dashboard/messages"
            className="rounded-xl border border-black/10 bg-white px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#0F172A]/20"
          >
            Open messages
          </Link>
        </div>
      </section>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStat label="New messages" value={stats.newMessages} tone="pear" />
        <KpiStat
          label="Active conversations"
          value={stats.activeConversations}
          tone="ink"
        />
        <KpiStat
          label="Favorites on your listings"
          value={stats.recentFavoritesOnSeller}
          tone="accent"
        />
        <KpiStat
          label="Your favorites"
          value={stats.myFavorites}
          tone="slate"
        />
      </div>

      {/* Notifications */}
      <section aria-label="Notifications" className="space-y-3">
        <h2 className="text-center sm:text-start text-lg font-semibold text-[#0F172A]">
          Notifications
        </h2>
        <NotificationList items={notifications} />
      </section>

      {/* Split: Conversations + Seller interest */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-label="Recent Conversations" className="space-y-3">
          <h2 className="text-center sm:text-start text-lg font-semibold text-[#0F172A]">
            Recent Conversations
          </h2>
          <ConversationList items={convos} />
        </section>

        <section aria-label="Potential Buyers" className="space-y-3">
          <h2 className="text-center sm:text-start text-lg font-semibold text-[#0F172A]">
            Potential Buyers
          </h2>
          <FavoriteGrid
            items={sellerFavs}
            emptyLabel="No recent interest yet."
          />
        </section>
      </div>
    </>
  );
}
