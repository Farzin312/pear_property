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
  Tag,
} from "lucide-react";
import DecoratedImage from "@/components/reusable/DecoratedImage";
import FreeAlert from "@/components/FreeAlert";
import HeroEstimatorCTA from "@/components/sell/HeroEstimatorCTA";
import type React from "react";

/**
 * Hero — buyer-first flow:
 * Headline → proof pills → Search (floating label) → chips → Seller CTA (secondary)
 * Clean, responsive, and SEO-friendly with JSON-LD.
 */
export default function Hero() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Pear Property",
    url: "https://example.com",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://example.com/properties?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  };

  const nycChips = [
    "Manhattan, NY",
    "Brooklyn, NY",
    "Queens, NY",
    "Bronx, NY",
    "Staten Island, NY",
    "Suffolk County, NY",
    "Nassau County, NY",
  ];

  type Tile = {
    src: string;
    alt: string;
    borough: string;
    range: string;
    variant?: "pear" | "sunset" | "teal" | "plum";
    objectPosition?: string;
  };

  const lifestyleTiles: Tile[] = [
    {
      src: "/images/hero/queens.jpg",
      alt: "Tree-lined Queens street with low-rise homes",
      borough: "Queens, NY",
      range: "$450k–$800k",
      variant: "pear",
      objectPosition: "50% 55%",
    },
    {
      src: "/images/hero/staten.jpg",
      alt: "Quiet Staten Island street with detached homes and greenery",
      borough: "Staten Island, NY",
      range: "$400k–$750k",
      variant: "teal",
      objectPosition: "50% 50%",
    },
  ];

  const pearGradient = "linear-gradient(135deg,#F4FAE9 0%, #FFFFFF 100%)";
  const pearRing = "rgba(217,121,19,0.18)";

  return (
    <section
      className="relative isolate overflow-hidden"
      aria-labelledby="hero-heading"
    >
      {/* Brand wash + grid */}
      <div
        aria-hidden
        className={[
          "pointer-events-none absolute inset-0 -z-10",
          "bg-[radial-gradient(60%_45%_at_20%_10%,rgba(115,152,29,0.12),transparent_70%),radial-gradient(60%_45%_at_85%_0%,rgba(217,121,19,0.10),transparent_70%),linear-gradient(to_right,rgba(15,23,42,.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,.05)_1px,transparent_1px)]",
          "[background-size:100%_100%,100%_100%,28px_28px,28px_28px]",
          "[background-position:center,center,0_0,0_0]",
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
          {/* Left-weighted split: lg 7/5, xl 6/6 */}
          <div className="grid grid-cols-1 gap-y-12 gap-x-14 pb-20 pt-16 md:pt-20 lg:grid-cols-12 lg:pb-28">
            {/* LEFT */}
            <div
              className="lg:col-span-7 xl:col-span-6 xl:pr-12 hero-enter-left"
              style={{ ["--d" as string]: "60ms" }}
            >
              {/* Small credibility pill */}
              <div className="mb-4 text-center sm:text-left">
                <div className="inline-flex items-center justify-center gap-2 rounded-full border border-[#0F172A1A] bg-white/80 px-3 py-1 text-[11px] font-medium text-[#0F172A] shadow backdrop-blur-sm">
                  <span className="inline-flex h-2 w-2 rounded-full bg-[#73981D]" />
                  Best market deals in New York
                </div>
              </div>

              {/* Headline */}
              <h1
                id="hero-heading"
                className="text-balance text-center text-[32px] font-semibold leading-[1.07] tracking-tight text-[#0F172A] sm:text-left sm:text-5xl"
              >
                Find New York properties others{" "}
                <span className="bg-[linear-gradient(90deg,#73981D,#D97913)] bg-clip-text text-transparent">
                  miss entirely
                </span>
              </h1>

              {/* Subcopy */}
              <p className="mt-5 max-w-2xl text-center text-[15px] font-light leading-7 text-[#0F172A]/75 sm:text-left">
                We surface undervalued homes, brownstones, and multifamily deals
                across the five boroughs before they hit the feeds so you can
                move first.
              </p>

              {/* Proof chips */}
              <ul className="mt-3 flex flex-row items-center justify-center gap-1.5 text-[11px] text-[#0F172A]/75 sm:justify-start sm:gap-2 sm:text-sm">
                <li className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A1A] bg-white px-2.5 py-1 shadow-sm">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden /> Local
                  market insights
                </li>
                <li className="inline-flex items-center gap-1.5 rounded-full border border-[#0F172A1A] bg-white px-2.5 py-1 shadow-sm">
                  <MapPin className="h-3.5 w-3.5" aria-hidden /> Five Borough
                  Focus
                </li>
              </ul>

              {/* BUYER FIRST: Search immediately after proof */}
              <SearchBar nycChips={nycChips} />

              {/* SELLER SECONDARY: clearly separated & below chips */}
              <div className="mt-6 max-w-2xl">
                <HeroEstimatorCTA />
              </div>
            </div>

            {/* RIGHT — two images */}
            <div
              className="relative lg:col-span-5 xl:col-span-6 hero-right-anim"
              style={{ ["--d"]: "120ms" } as Record<string, string>}
            >
              {/* Ambient glow */}
              <div
                aria-hidden
                className="hero-glow-static pointer-events-none absolute right-0 top-16 z-5 hidden h-[640px] w-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(115,152,29,0.16),transparent_80%)] blur-2xl lg:block"
              />

              <div className="mx-auto w-full max-w-[860px] xl:max-w-[940px]">
                <div className="px-6 md:px-8">
                  <div className="space-y-8">
                    {lifestyleTiles.map((t, idx) => (
                      <DecoratedImage
                        key={t.borough}
                        src={t.src}
                        alt={t.alt}
                        priority={idx === 0}
                        variant={t.variant}
                        objectPosition={t.objectPosition}
                        className="aspect-[16/9] md:aspect-[17/9]"
                        metaPlacement="attached"
                        meta={<BadgeMeta borough={t.borough} range={t.range} />}
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-5 px-6 text-xs text-[#0F172A]/55 md:px-8">
                  *Sample neighborhoods & estimated ranges for illustration.
                  Sign in to view live properties and pricing.
                </p>

                {/* Smart Alerts CTA */}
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
                    <div className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-[15px] font-semibold text-[#0F172A] sm:text-base">
                          <Bell
                            className="h-5 w-5 text-[#73981D]"
                            aria-hidden
                          />
                          Smart alerts
                        </p>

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

                        <p className="mt-2 hidden items-center gap-2 text-xs text-[#0F172A]/60 sm:flex">
                          <Mail className="h-4 w-4" aria-hidden /> Alerts hit
                          your inbox the moment a match appears.
                        </p>
                      </div>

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
                {/* /CTA */}
              </div>
            </div>
          </div>

          {/* JSON-LD */}
          <script
            type="application/ld+json"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        </div>
      </div>
    </section>
  );
}

/** Mobile: stacked full-width.  sm+: two equal columns.  No awkward truncation. */
function BadgeMeta({ borough, range }: { borough: string; range: string }) {
  return (
    <div
      className="
        grid gap-2
        grid-cols-1
        sm:grid-cols-2 sm:[grid-template-columns:minmax(0,1fr)_minmax(0,1fr)]
      "
    >
      {/* Location */}
      <div className="min-w-0">
        <div
          className="
            flex w-full items-center gap-2 rounded-full
            border border-[#0F172A14] bg-white px-3 py-2.5 shadow-sm
            min-h-[44px]
          "
        >
          <MapPin className="h-4 w-4 text-[#73981D]" aria-hidden />
          <span
            className="
              text-[13px] font-medium text-[#0F172A]
              text-pretty  /* allow natural wrapping on mobile */
              sm:truncate  /* only truncate on larger screens */
            "
          >
            {borough}
          </span>
        </div>
      </div>

      {/* Price */}
      <div>
        <div
          className="
            flex w-full items-center gap-1.5 rounded-full
            border border-[#73981D2e] bg-[#F4FAE9] px-3 py-2.5
            min-h-[44px]
          "
        >
          <Tag className="h-4 w-4 text-[#96981d]" aria-hidden />
          <span className="text-[13px] font-semibold text-[#0F172A] text-pretty">
            {range}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Buyer-first search with floating label and chips (no eyebrow headings) */
function SearchBar({ nycChips }: { nycChips: string[] }) {
  return (
    <form
      role="search"
      method="GET"
      action="/properties"
      aria-label="Search New York properties by location"
      className="mt-6 sm:mt-8"
    >
      <div
        className={[
          "relative w-full max-w-2xl rounded-2xl border border-[#0F172A1A] bg-white/95 shadow-[0_4px_18px_rgba(0,0,0,0.06)]",
          "p-2 sm:p-2.5",
          "focus-within:border-[#73981D33] focus-within:shadow-[0_10px_28px_rgba(15,23,42,0.12)]",
        ].join(" ")}
        style={{
          background:
            "radial-gradient(140% 120% at 10% 0%, rgba(115,152,29,0.06), rgba(217,121,19,0.05) 35%, transparent 70%), #ffffff",
        }}
      >
        <div className="flex items-center">
          <Search
            aria-hidden
            className="ml-2 h-5 w-5 shrink-0 text-[#0F172A]/40 sm:ml-3"
          />

          {/* Floating label input */}
          <div className="relative flex-1">
            <input
              id="q"
              name="q" // properties page expects ?q=
              type="search"
              autoComplete="off"
              placeholder=" " // enable placeholder-shown for floating label
              className={[
                "peer w-full bg-transparent px-3 py-3 outline-none",
                "text-[15px] text-[#0F172A] placeholder:text-transparent",
                "sm:py-3.5 sm:text-base",
                "md:pr-40", // room for docked button
              ].join(" ")}
              aria-describedby="search-help"
            />
            <label
              htmlFor="q"
              className={[
                "pointer-events-none absolute left-3 top-2 text-[11px] font-medium text-[#0F172A]/60 transition-all",
                // when empty, center label inside like a placeholder
                "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-normal",
                // on focus/value, float to the top-left
                "peer-focus:top-0 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-medium",
              ].join(" ")}
            >
              Enter borough, neighborhood, or ZIP
            </label>
          </div>

          {/* Mobile inline; Desktop docked right */}
          <div className="ml-2 md:ml-0 md:absolute md:inset-y-2 md:right-2 md:flex md:items-center">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full md:w-auto md:px-6"
              aria-label="Search properties"
            >
              Search
            </Button>
          </div>
        </div>
      </div>

      <p id="search-help" className="sr-only">
        Search by any New York borough, neighborhood, or ZIP code.
      </p>

      {/* Quick chips */}
      <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm sm:justify-start">
        {nycChips.map((city) => (
          <Link
            key={city}
            href={`/properties?q=${encodeURIComponent(city)}`}
            className="rounded-full border border-[#0F172A1A] bg-white px-3 py-1.5 font-medium text-[#0F172A] shadow-sm transition hover:bg-white/90"
            aria-label={`Search ${city}`}
          >
            {city}
          </Link>
        ))}
      </div>
    </form>
  );
}
