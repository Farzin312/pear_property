import Link from "next/link";
import { Button } from "./reusable/Button";
import {
  Search,
  TrendingUp,
  MapPin,
  Bell,
  Zap,
  ShieldCheck,
  Mail,
} from "lucide-react";
import DecoratedImage from "@/components/reusable/DecoratedImage";
import FreeAlert from "@/components/FreeAlert";

export default function Hero() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Pear Property",
    url: "https://example.com",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://example.com/search?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const nycChips = [
    "Manhattan, NY",
    "Brooklyn, NY",
    "Queens, NY",
    "Bronx, NY",
    "Staten Island, NY",
  ];

  // Match DecoratedImage “pear” vibe
  const pearGradient = "linear-gradient(135deg,#F4FAE9 0%, #FFFFFF 100%)";
  const pearRing = "rgba(217,121,19,0.18)";

  return (
    <section className="relative isolate overflow-hidden">
      {/* Brand wash + grid in one layer */}
      <div
        aria-hidden
        className={[
          "pointer-events-none absolute inset-0 -z-10",
          // 2 radial washes + 2 grid lines
          "bg-[radial-gradient(60%_45%_at_20%_10%,rgba(115,152,29,0.12),transparent_70%),radial-gradient(60%_45%_at_85%_0%,rgba(217,121,19,0.10),transparent_70%),linear-gradient(to_right,rgba(15,23,42,.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,.05)_1px,transparent_1px)]",
          "[background-size:100%_100%,100%_100%,28px_28px,28px_28px]",
          "[background-position:center,center,0_0,0_0]",
          // soft fade on the grid toward the bottom
          "[mask-image:linear-gradient(to_bottom,white_75%,transparent)]",
        ].join(" ")}
        style={
          {
            WebkitMaskImage:
              "linear-gradient(to bottom, white 75%, transparent)",
          } as React.CSSProperties
        }
      />
      <div className="sm:ml-10 sm:mr-10">
        <div className="mx-auto w-full max-w-7xl px-6 md:px-8">
          <div className="grid grid-cols-1 gap-y-14 gap-x-14 pb-20 pt-20 md:pt-24 lg:grid-cols-12 lg:pb-28">
            {/* Left */}
            <div
              className="lg:col-span-6 xl:pr-10 hero-enter-left"
              style={{ ["--d" as string]: "60ms" }}
            >
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#0F172A1A] bg-white/80 px-3 py-1 text-[11px] font-medium text-[#0F172A] shadow-sm backdrop-blur">
                <span className="inline-flex h-2 w-2 rounded-full bg-[#73981D]" />
                Best Market deals in New York
              </div>

              <h1 className="text-balance text-3xl font-semibold leading-tight tracking-tight text-[#0F172A] sm:text-4xl lg:text-5xl">
                Find New York properties others{" "}
                <span className="bg-[linear-gradient(90deg,#73981D,#D97913)] bg-clip-text text-transparent">
                  miss entirely
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-[15px] font-light leading-7 text-[#0F172A]/75 sm:text-base">
                We surface undervalued homes, brownstones, and multifamily deals
                across the five boroughs before they hit the feeds so you can
                move first
              </p>

              {/* Trust row */}
              <ul className="mt-5 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#0F172A]/75">
                <li className="inline-flex items-center gap-2 rounded-full border border-[#0F172A1A] bg-white px-3 py-1.5 shadow-sm">
                  <TrendingUp className="h-4 w-4" aria-hidden /> Local market
                  insights
                </li>
                <li className="inline-flex items-center gap-2 rounded-full border border-[#0F172A1A] bg-white px-3 py-1.5 shadow-sm">
                  <MapPin className="h-4 w-4" aria-hidden /> Five Borough Focus
                </li>
              </ul>

              {/* Search */}
              <form
                method="GET"
                action="/search"
                className="sm:mt-20 mt-5"
                aria-label="Search New York properties by location"
              >
                <div className="relative flex w-full max-w-xl items-center gap-2 rounded-2xl border border-[#0F172A1A] bg-white p-2 shadow-[0_4px_18px_rgba(0,0,0,0.06)]">
                  <label htmlFor="q" className="sr-only">
                    Borough, neighborhood, or ZIP
                  </label>
                  <Search
                    className="ml-2 h-5 w-5 shrink-0 text-[#0F172A]/40"
                    aria-hidden
                  />
                  <input
                    id="q"
                    name="q"
                    type="search"
                    autoComplete="off"
                    placeholder="Enter borough, neighborhood, or ZIP"
                    className="w-full bg-transparent px-3 py-3 text-[15px] text-[#0F172A] placeholder:text-[#0F172A]/50 outline-none"
                  />
                  <Button variant="primary" size="lg" className="mr-1.5">
                    Search
                  </Button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-sm">
                  {nycChips.map((city) => (
                    <Link
                      key={city}
                      href={`/search?q=${encodeURIComponent(city)}`}
                      className="rounded-full border border-[#0F172A1A] bg-white font-medium px-3 py-1.5 text-[#0F172A] shadow-sm transition hover:bg-white/90"
                    >
                      {city}
                    </Link>
                  ))}
                </div>
              </form>
            </div>

            {/* Right */}
            <div
              className="lg:col-span-6 hero-right-anim"
              style={{ ["--d"]: "120ms" } as Record<string, string>}
            >
              {/* ambient glow behind the cluster */}
              <div
                aria-hidden
                className="pointer-events-none absolute right-0 top-16 z-5 hidden h-[700px] w-[660px] rounded-full bg-[radial-gradient(closest-side,rgba(115,152,29,0.16),transparent_80%)] blur-2xl lg:block animate-hero-glow"
              />

              <div className="mx-auto w-full max-w-[760px]">
                {/* --- IMAGE GRID (unchanged) --- */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 items-start p-6">
                  <DecoratedImage
                    src="/images/hero/image2.jpg"
                    alt="Stone cottage at dusk"
                    priority
                    variant="pear"
                    objectPosition="60% 42%"
                    className="-rotate-2 -translate-y-1"
                    scale={1.03}
                    glow={1.15}
                  />
                  <DecoratedImage
                    src="/images/hero/image3.jpg"
                    alt="Bright kitchen interior"
                    variant="teal"
                    objectPosition="40% 55%"
                    className="rotate-1 translate-y-2"
                    scale={1.03}
                    glow={1.15}
                  />
                  <DecoratedImage
                    src="/images/hero/image4.jpg"
                    alt="Cozy living space"
                    variant="plum"
                    objectPosition="50% 40%"
                    className="-rotate-1 sm:-mt-3"
                    scale={1.03}
                    glow={1.15}
                  />
                  <DecoratedImage
                    src="/images/hero/image5.jpg"
                    alt="Charming townhouse exterior"
                    variant="sunset"
                    objectPosition="68% 50%"
                    className="rotate-2 -translate-y-1"
                    scale={1.03}
                    glow={1.15}
                  />
                  <DecoratedImage
                    src="/images/hero/image1.jpg"
                    alt="Classic home facade"
                    variant="pear"
                    objectPosition="55% 50%"
                    className="col-span-2 sm:col-span-2 -rotate-1 translate-y-1"
                    scale={0.97}
                    glow={1.12}
                  />
                </div>

                {/* --- CTA: matches DecoratedImage style & is mobile-first --- */}
                <div
                  className="mt-6 rounded-[26px] p-3 sm:p-3.5"
                  style={{ background: pearGradient } as React.CSSProperties}
                >
                  <div
                    className="relative rounded-2xl border border-[#0F172A1A] bg-white/95"
                    style={{
                      boxShadow: `
                      0 0 0 1px rgba(15,23,42,0.06),
                      0 14px 30px rgba(15,23,42,0.14),
                      0 0 0 8px ${pearRing}
                    `,
                    }}
                  >
                    <div className="grid gap-4 p-4 sm:p-5 sm:grid-cols-[1fr_auto] sm:items-center">
                      {/* Left copy */}
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-[#0F172A] sm:text-base flex items-center gap-2">
                          <Bell
                            className="h-5 w-5 text-[#73981D]"
                            aria-hidden
                          />
                          Smart alerts
                        </p>

                        {/* Short labels to prevent wrapping; responsive columns */}
                        <ul className="mt-2 grid grid-cols-2 gap-2 text-sm text-[#0F172A]/75 sm:grid-cols-3">
                          <li className="inline-flex items-center gap-2 whitespace-nowrap">
                            <Zap className="h-4 w-4" aria-hidden /> Matches
                          </li>
                          <li className="inline-flex items-center gap-2 whitespace-nowrap">
                            <TrendingUp className="h-4 w-4" aria-hidden /> Price
                            drops
                          </li>
                          <li className="inline-flex items-center gap-2 whitespace-nowrap">
                            <ShieldCheck className="h-4 w-4" aria-hidden />{" "}
                            1-click unsub
                          </li>
                        </ul>

                        <p className="mt-2 hidden text-xs text-[#0F172A]/60 sm:flex items-center gap-2">
                          <Mail className="h-4 w-4" aria-hidden /> Alerts hit
                          your inbox the moment a match appears.
                        </p>
                      </div>

                      {/* Right button */}
                      <FreeAlert
                        trigger={
                          <Button
                            variant="accent"
                            size="lg"
                            className="w-full justify-center shadow hover:shadow-md sm:w-auto"
                            aria-label="Create a free alert"
                          >
                            Create Alert
                          </Button>
                        }
                      />
                    </div>
                  </div>
                </div>
                {/* --- /CTA --- */}
              </div>
            </div>
          </div>

          {/* SEO JSON-LD */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        </div>
      </div>
    </section>
  );
}
