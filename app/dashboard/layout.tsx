// app/dashboard/layout.tsx
import { ReactNode } from "react";
import { getUserOrRedirect } from "@/lib/auth/guard";
import DashboardNav from "@/components/dashboard/DashboardNav";
import { getProfileWithSubscription } from "@/app/data/dashboard";

export const metadata = {
  title: "Dashboard | Property Pear",
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getUserOrRedirect();
  const profile = await getProfileWithSubscription(user.id);

  return (
    <main className="min-h-[100dvh] bg-white">
      <div className="mx-auto max-w-7xl grid gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
        <aside className="lg:sticky lg:top-8">
          <DashboardNav
            userLabel={user.email ?? user.id}
            avatarUrl={profile?.avatar_url ?? ""}
          />
        </aside>
        <section aria-label="Dashboard content" className="space-y-6">
          {children}
        </section>
      </div>
    </main>
  );
}
