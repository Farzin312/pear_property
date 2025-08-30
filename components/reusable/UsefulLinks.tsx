import Link from "next/link";
import Script from "next/script";
import {
  Home,
  Phone,
  Building2,
  FileText,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Heart,
} from "lucide-react";

type NavItem = { label: string; href: string };
type ActionItem = { label: string; href: string; badge?: string };
type MoreItem = { label: string; href: string };

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Browse Properties", href: "/properties" },
  { label: "Neighborhoods", href: "/areas" },
  { label: "Contact", href: "/contact" },
];

/** Real-estate actions — aligned with your DB (properties, favorites, sellers) */
const ACTION_LINKS: ActionItem[] = [
  { label: "Browse Properties", href: "/properties", badge: "New" },
  { label: "Your Favorites", href: "/favorites", badge: "Saved" }, // favorites table
  { label: "List a Property", href: "/sell", badge: "Seller" }, // seller flow
  { label: "Call Us", href: "tel:9293810382", badge: "24/7" },
];

const MORE_LINKS: MoreItem[] = [
  { label: "FAQ", href: "/faq" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export type UsefulLinksProps = {
  market?: string;
  title?: string;
  brand?: {
    bg?: string; // section background
    surface?: string; // panel background
    primary?: string; // pear green
    accent?: string; // pear orange
    ink?: string; // text
    subtext?: string; // muted
    ring?: string; // focus ring
  };
  className?: string;
};

export default function UsefulLinks({
  market = "Your Market",
  title = "Useful Links",
  brand,
  className = "",
}: UsefulLinksProps) {
  // Pear palette defaults; override with `brand` if needed
  const palette = {
    bg: brand?.bg ?? "#ffffff",
    surface: brand?.surface ?? "#ffffff",
    primary: brand?.primary ?? "#73981D",
    accent: brand?.accent ?? "#D97913",
    ink: brand?.ink ?? "#0F172A",
    subtext: brand?.subtext ?? "#475569",
    ring: brand?.ring ?? "#73981D",
  };

  // JSON-LD (ItemList) for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: [
      ...NAV_ITEMS.map((i, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: i.label,
        url: i.href,
      })),
      ...ACTION_LINKS.map((i, idx) => ({
        "@type": "ListItem",
        position: NAV_ITEMS.length + idx + 1,
        name: i.label,
        url: i.href,
      })),
      ...MORE_LINKS.map((i, idx) => ({
        "@type": "ListItem",
        position: NAV_ITEMS.length + ACTION_LINKS.length + idx + 1,
        name: i.label,
        url: i.href,
      })),
    ],
  };

  return (
    <section
      aria-labelledby="useful-links-heading"
      className={[
        "mx-auto w-full max-w-6xl px-4 md:px-6 lg:px-8",
        className,
      ].join(" ")}
      style={
        {
          "--bg": palette.bg,
          "--surface": palette.surface,
          "--primary": palette.primary,
          "--accent": palette.accent,
          "--ink": palette.ink,
          "--sub": palette.subtext,
          "--ring": palette.ring,
        } as React.CSSProperties
      }
    >
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <h2
          id="useful-links-heading"
          className="text-2xl sm:text-3xl font-semibold tracking-tight"
          style={{ color: "var(--ink)" }}
        >
          {title}
        </h2>
        <p
          className="mt-2 max-w-2xl text-sm sm:text-base"
          style={{ color: "var(--sub)" }}
        >
          Quick access to essential pages for buyers, sellers, and renters in{" "}
          {market}.
        </p>
      </div>

      {/* Panel: Primary Links */}
      <section
        className="mb-8 rounded-2xl border border-slate-200/60 bg-[var(--surface)] p-6 shadow-sm"
        aria-labelledby="primary-links"
      >
        <header className="mb-4">
          <h3
            id="primary-links"
            className="text-lg font-semibold"
            style={{ color: "var(--ink)" }}
          >
            Primary Links
          </h3>
        </header>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center justify-between rounded-xl border border-slate-200/60 bg-[color:rgba(115,152,29,0.05)] px-4 py-3 text-sm font-semibold transition"
              style={{ color: "var(--ink)" }}
              aria-label={item.label}
            >
              <span className="truncate">{item.label}</span>
              <ArrowRight
                className="h-4 w-4 transition group-hover:translate-x-0.5"
                style={{ color: "var(--primary)" }}
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* Panel: Key Actions */}
      <section
        className="mb-8 rounded-2xl border border-slate-200/60 bg-[var(--surface)] p-6 shadow-sm"
        aria-labelledby="get-started"
      >
        <header className="mb-4">
          <h3
            id="get-started"
            className="text-lg font-semibold"
            style={{ color: "var(--ink)" }}
          >
            Get Started
          </h3>
          <p className="mt-1 text-sm" style={{ color: "var(--sub)" }}>
            Explore listings, manage favorites, list a property, or get in
            touch.
          </p>
        </header>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ACTION_LINKS.map((a) => {
            const isTel = a.href.startsWith("tel:");
            const bg = a.label.toLowerCase().includes("browse")
              ? "var(--primary)"
              : a.label.toLowerCase().includes("favorite")
              ? "var(--accent)"
              : a.label.toLowerCase().includes("list")
              ? "var(--accent)"
              : isTel
              ? "var(--primary)"
              : "var(--accent)";

            const Icon = a.label.toLowerCase().includes("browse")
              ? Home
              : a.label.toLowerCase().includes("favorite")
              ? Heart
              : a.label.toLowerCase().includes("list")
              ? Building2
              : Phone;

            const content = (
              <>
                <span className="truncate inline-flex items-center gap-2">
                  <Icon
                    className="h-4 w-4"
                    style={{ color: "#fff" }}
                    aria-hidden="true"
                  />
                  {isTel ? `${a.label} (929) 381-0382` : a.label}
                </span>
                {a.badge ? (
                  <span
                    className="ml-3 shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.18)",
                      borderColor: "rgba(255,255,255,0.3)",
                      color: "#fff",
                    }}
                  >
                    {a.badge}
                  </span>
                ) : null}
              </>
            );

            return isTel ? (
              <Link
                key={a.href}
                href={a.href}
                className="group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold shadow-sm transition"
                style={{ backgroundColor: bg, color: "#ffffff" }}
                aria-label={`${a.label} (929) 381-0382`}
              >
                {content}
              </Link>
            ) : (
              <Link
                key={a.href}
                href={a.href}
                className="group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold shadow-sm transition"
                style={{ backgroundColor: bg, color: "#ffffff" }}
                aria-label={a.label}
              >
                {content}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Panel: Policies & Info */}
      <section
        className="rounded-2xl border border-slate-200/60 bg-[var(--surface)] p-6 shadow-sm"
        aria-labelledby="policies"
      >
        <header className="mb-4">
          <h3
            id="policies"
            className="text-lg font-semibold"
            style={{ color: "var(--ink)" }}
          >
            Policies & Info
          </h3>
        </header>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MORE_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-start gap-3 rounded-xl border border-slate-200/60 p-4 transition"
              aria-label={item.label}
            >
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: "rgba(217,121,19,0.10)",
                  color: "var(--accent)",
                }}
              >
                {item.label.toLowerCase().includes("privacy") ||
                item.label.toLowerCase().includes("terms") ? (
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                ) : item.label.toLowerCase().includes("faq") ? (
                  <FileText className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <span className="flex-1">
                <span
                  className="block text-base font-medium leading-snug underline-offset-4 group-hover:underline"
                  style={{ color: "var(--ink)" }}
                >
                  {item.label}
                </span>
                <span
                  className="mt-1 block text-sm"
                  style={{ color: "var(--sub)" }}
                >
                  Learn more about {item.label.toLowerCase()}.
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* JSON-LD for SEO */}
      <Script
        id="useful-links-jsonld"
        type="application/ld+json"
        strategy="afterInteractive"
      >
        {JSON.stringify(jsonLd)}
      </Script>
    </section>
  );
}
