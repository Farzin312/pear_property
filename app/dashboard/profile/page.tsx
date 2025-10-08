// app/dashboard/profile/page.tsx
import { getUserOrRedirect } from "@/lib/auth/guard";
import {
  getProfileWithSubscription,
  getBuyerPrefs,
} from "@/app/data/dashboard";
import ProfileFormClient from "@/components/dashboard/ProfileFormClient";
import PreferencesFormClient from "@/components/dashboard/PreferencesFormClient";
import SubscriptionPanel from "@/components/dashboard/SubscriptionPanel";
import NewsLetterCard from "@/components/dashboard/NewsLetterCard";

export const metadata = { title: "Your Profile | Pear Property" };

export default async function ProfilePage() {
  const user = await getUserOrRedirect();
  const [profile, prefs] = await Promise.all([
    getProfileWithSubscription(user.id),
    getBuyerPrefs(user.id),
  ]);

  return (
    <div className="space-y-8">
      <header className="text-center sm:text-left">
        <section className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-[#0F172A]">Your profile</h1>
          <p className="text-sm text-[#475569]">
            Manage your public details, buyer preferences, and membership.
          </p>
        </section>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-[#0F172A]">
              Profile
            </h2>
            <ProfileFormClient initial={profile} userId={user.id} />
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-[#0F172A]">
              Buyer match preferences
            </h2>
            <PreferencesFormClient initial={prefs ?? null} />
          </div>
        </section>
        <aside className="space-y-6">
          <SubscriptionPanel subscription={profile.subscription} />
          <NewsLetterCard />
        </aside>
      </div>
    </div>
  );
}
