import { ReactNode } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getViewer } from "@/lib/auth/viewer";

export const metadata = {
  title: "Dashboard | Property Pear",
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const viewer = await getViewer();
  // Require sign-in (not admin-only)
  if (!viewer?.isLoggedIn) redirect("/auth/login");

  const userLabel = viewer.email ?? viewer.userId ?? "You";

  return (
    <main className="min-h-screen isolate bg-[radial-gradient(60%_45%_at_12%_0%,rgba(115,152,29,0.07),transparent_60%),radial-gradient(60%_45%_at_92%_0%,rgba(217,121,19,0.06),transparent_62%)]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[280px_1fr] lg:px-8">
        {/* SideNav (inline so no extra deps) */}
        <aside className="sticky top-6 h-fit rounded-2xl border border-black/10 bg-white/80 p-4 shadow-sm backdrop-blur">
          <div className="mb-4 rounded-lg border border-black/10 bg-white/70 p-3 text-xs text-slate-700">
            Signed in as
            <div className="truncate font-semibold text-slate-900">
              {userLabel}
            </div>
          </div>

          <nav aria-label="Dashboard navigation" className="grid gap-1">
            {[
              { href: "/dashboard", label: "Overview" },
              { href: "/messages", label: "Messages" },
              { href: "/sell/new", label: "Create listing" },
              { href: "/account", label: "Account" },
            ].map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 ring-1 ring-black/5 hover:bg-[#73981D0D] hover:text-slate-900"
              >
                {i.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Content column */}
        <section className="space-y-6">
          {/* Topbar (kept simple + brand-consistent) */}
          <div className="sticky top-0 z-10 -mt-2 rounded-xl border border-black/5 bg-white/70 px-4 py-3 shadow-sm backdrop-blur">
            <div className="flex items-center justify-between">
              <h1 className="text-base font-semibold text-slate-900">
                Your Dashboard
              </h1>
              <Link
                href="/properties"
                className="rounded-md px-3 py-1.5 text-xs font-semibold text-[#73981D] ring-1 ring-[#73981D33] hover:bg-[#73981D0D]"
              >
                Explore listings
              </Link>
            </div>
          </div>

          {children}
        </section>
      </div>
    </main>
  );
}
