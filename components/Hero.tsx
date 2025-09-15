// components/Hero.tsx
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
import type React from "react";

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

  // Keep only two images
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
    <section className="relative isolate overflow-hidden">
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
          {/* ↑ Left-weighted split: lg 7/5, xl 6/6 */}
          <div className="grid grid-cols-1 gap-y-14 gap-x-14 pb-20 pt-20 md:pt-24 lg:grid-cols-12 lg:pb-28">
            {/* LEFT — increased visual weight */}
            <div
              className="lg:col-span-7 xl:col-span-6 xl:pr-12 hero-enter-left" // CHANGED
              style={{ ["--d" as string]: "60ms" }}
            >
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#0F172A1A] bg-white/80 px-3 py-1 text-[11px] font-medium text-[#0F172A] shadow-sm backdrop-blur">
                <span className="inline-flex h-2 w-2 rounded-full bg-[#73981D]" />
                Best Market deals in New York
              </div>

              {/* Slightly larger, tighter line-height to anchor the left column */}
              <h1 className="text-balance text-[34px] font-semibold leading-[1.05] tracking-tight text-[#0F172A] sm:text-5xl">
                Find New York properties others{" "}
                <span className="bg-[linear-gradient(90deg,#73981D,#D97913)] bg-clip-text text-transparent">
                  miss entirely
                </span>
              </h1>

              {/* Wider max-w so copy breathes yet still feels substantial */}
              <p className="mt-5 max-w-2xl text-[15px] font-light leading-7 text-[#0F172A]/75 sm:text-base">
                We surface undervalued homes, brownstones, and multifamily deals
                across the five boroughs before they hit the feeds so you can
                move first.
              </p>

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
                <div className="relative flex w-full max-w-2xl items-center gap-2 rounded-2xl border border-[#0F172A1A] bg-white p-2 shadow-[0_4px_18px_rgba(0,0,0,0.06)]">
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

            {/* RIGHT — two images, slightly narrower + more “reason to explore” */}
            <div
              className="lg:col-span-5 xl:col-span-6 relative hero-right-anim" // CHANGED
              style={{ ["--d"]: "120ms" } as Record<string, string>}
            >
              {/* Ambient glow */}
              <div
                aria-hidden
                className="pointer-events-none absolute right-0 top-16 z-5 hidden h-[640px] w-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(115,152,29,0.16),transparent_80%)] blur-2xl lg:block animate-hero-glow"
              />

              {/* Make image column a bit narrower: reduce max-w */}
              <div className="mx-auto w-full max-w-[860px] xl:max-w-[940px]">
                {" "}
                {/* CHANGED */}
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
                        // Slightly less wide feeling via aspect + contained badge style
                        className="aspect-[16/9] md:aspect-[17/9]" // CHANGED (narrower)
                        metaPlacement="attached"
                        meta={<BadgeMeta borough={t.borough} range={t.range} />}
                      />
                    ))}
                  </div>
                </div>
                <p className="px-6 md:px-8 mt-5 text-xs text-[#0F172A]/55">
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
                    <div className="grid gap-4 p-4 sm:p-5 sm:grid-cols-[1fr_auto] sm:items-center">
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-[#0F172A] sm:text-base flex items-center gap-2">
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
                        <p className="mt-2 hidden text-xs text-[#0F172A]/60 sm:flex items-center gap-2">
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

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        </div>
      </div>
    </section>
  );
}

/** Friendly, professional chips */
function BadgeMeta({ borough, range }: { borough: string; range: string }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#0F172A14] bg-white px-3 py-1.5 shadow-sm">
          <MapPin className="h-4 w-4 text-[#73981D]" aria-hidden />
          <span className="truncate text-[13px] font-medium text-[#0F172A]">
            {borough}
          </span>
        </div>
      </div>
      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#73981D2e] bg-[#F4FAE9] px-3 py-1.5">
        <Tag className="h-4 w-4 text-[#73981D]" aria-hidden />
        <span className="text-[13px] font-semibold text-[#0F172A]">
          {range}
        </span>
      </div>
    </div>
  );
}
