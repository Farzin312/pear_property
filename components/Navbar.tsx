import Link from "next/link";
import Logo from "@/components/reusable/Logo";
import DesktopPrimaryNav, { type NavItem } from "./navbar/DesktopPrimaryNav";
import MobileMenu from "./navbar/MobileMenu";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";

const NAV_ITEMS: NavItem[] = [
  { label: "About Us", href: "/aboutus" },
  { label: "Properties", href: "/properties" },
  { label: "Contact", href: "/contact" },
  { label: "Dashboard", href: "/dashboard" },
];

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  return (
    <header
      className="sticky top-0 z-[50] border-b border-slate-200 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/70 shadow-sm assemble-child"
      style={
        {
          "--primary": "#73981D",
          "--accent": "#D97913",
        } as React.CSSProperties
      }
      aria-label="Site header"
    >
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Logo />

        {/* Desktop nav */}
        <DesktopPrimaryNav items={NAV_ITEMS} />

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          {!user ? (
            <>
              <Link
                href="/auth/login"
                className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
                style={{ backgroundColor: "var(--primary)" }}
              >
                Login
              </Link>
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
                style={{ backgroundColor: "var(--accent)" }}
              >
                Get Started
              </Link>
            </>
          ) : (
            <LogoutButton />
          )}
        </div>

        {/* Mobile hamburger + panel */}
        <MobileMenu items={NAV_ITEMS} loggedIn={!!user} />
      </div>
    </header>
  );
}
