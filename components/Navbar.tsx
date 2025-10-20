// components/layout/Navbar.tsx (SERVER — keeps SEO)
import NavLogo from "@/components/reusable/NavLogo";
import DesktopPrimaryNav, { type NavItem } from "./navbar/DesktopPrimaryNav";
import MobileMenu from "./navbar/MobileMenu";
import { createClient } from "@/lib/supabase/server";
import AuthButtons from "./navbar/AuthButtons"; // 👈 tiny client island

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/aboutus" },
  { label: "Properties", href: "/properties" },
  { label: "Sell", href: "/sell" },
  { label: "Contact", href: "/contact" },
  { label: "Dashboard", href: "/dashboard" },
];

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const initialLoggedIn = !!session?.user;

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
        <NavLogo />
        <DesktopPrimaryNav items={NAV_ITEMS} />

        {/* Desktop actions (client island handles live flipping) */}
        <div className="hidden lg:flex items-center gap-3">
          <AuthButtons initialLoggedIn={initialLoggedIn} />
        </div>

        {/* Mobile menu: pass initial state; it can render AuthButtons inside too */}
        <MobileMenu items={NAV_ITEMS} loggedIn={initialLoggedIn} />
      </div>
    </header>
  );
}
