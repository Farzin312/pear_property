// components/dashboard/DashboardNav.tsx
"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useTransition } from "react";
import {
  Mail,
  Heart,
  Home,
  User2,
  MessageSquareText,
  type LucideIcon,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  rootOnly?: boolean;
};

export default function DashboardNav({
  userLabel,
  avatarUrl = "",
}: {
  userLabel: string;
  avatarUrl?: string;
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const nav: NavItem[] = [
    { href: "/dashboard", label: "Overview", icon: Home, rootOnly: true },
    { href: "/dashboard/profile", label: "Profile", icon: User2 },
    { href: "/dashboard/favorites", label: "Favorites", icon: Heart },
    { href: "/dashboard/listings", label: "Listings", icon: Mail },
    { href: "/dashboard/messages", label: "Messages", icon: MessageSquareText },
  ];

  const go = (href: string, e: React.MouseEvent) => {
    e.preventDefault();
    setPendingHref(href);
    startTransition(() => {
      router.push(href);
    });
  };

  return (
    <nav
      aria-label="Dashboard navigation"
      className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm"
    >
      <div className="mb-3 text-xs text-center sm:text-start font-medium text-[#475569]">
        Signed in as
      </div>
      <div className="mb-4 flex items-center justify-center gap-2 sm:justify-start">
        <span className="h-6 w-6 overflow-hidden rounded-full border border-black/10 bg-[#f1f5f9]">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : null}
        </span>
        <span className="truncate text-sm font-semibold text-[#0F172A]">
          {userLabel}
        </span>
      </div>

      <ul className="space-y-1">
        {nav.map(({ href, label, icon: Icon, rootOnly }) => {
          const active = rootOnly
            ? pathname === "/dashboard"
            : pathname === href || pathname.startsWith(href + "/");
          const pendingThis = isPending && pendingHref === href;

          return (
            <li key={href}>
              <Link
                href={href}
                prefetch
                onClick={(e) => go(href, e)}
                aria-current={active ? "page" : undefined}
                className={[
                  "group relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition focus:outline-none",
                  active
                    ? "text-[#0F172A] bg-[#73981D0D] ring-2 ring-[#73981D33]"
                    : pendingThis
                    ? "text-[#0F172A] bg-black/5"
                    : "text-[#0F172A] hover:bg-black/5 focus:ring-2 focus:ring-[#73981D33]",
                ].join(" ")}
              >
                <span
                  className={[
                    "absolute left-0 top-1/2 h-6 -translate-y-1/2 rounded-r-full transition-all",
                    active
                      ? "w-1.5 bg-[#73981D] shadow-[0_0_12px_2px_rgba(115,152,29,0.25)]"
                      : "w-0",
                  ].join(" ")}
                />
                <Icon className="size-4 shrink-0" />
                <span>{label}</span>
                {pendingThis && (
                  <span className="ml-auto text-[11px] text-[#475569]">
                    Loading…
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
