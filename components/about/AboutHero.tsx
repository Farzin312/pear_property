// app/components/sections/AboutHero.tsx
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, ScanSearch, ChevronRight } from "lucide-react";

export default function AboutHero() {
  return (
    <section
      className="relative"
      style={
        {
          ["--pear"]: "#73981D",
          ["--accent"]: "#D97913",
          ["--accent2"]: "#DC7B14",
          ["--ink"]: "#0F172A",
        } as React.CSSProperties
      }
    >
      {/* professional: clean white canvas */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-white" />

      <div className="mx-auto w-full max-w-7xl px-6 md:px-8 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* left: copy + CTAs */}
          <div className="md:col-span-6 lg:pr-10">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[color:var(--ink)]/70">
              <BadgeCheck className="h-4 w-4 text-[color:var(--pear)]" />
              Built on Property Pear — Real Estate
            </div>

            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[color:var(--ink)]">
              Get Connected to{" "}
              <span className="bg-[linear-gradient(90deg,var(--pear),var(--accent2))] bg-clip-text text-transparent">
                Buyers in Your Area
              </span>
            </h2>

            <p className="mt-4 text-[15px] leading-7 text-[color:var(--ink)]/80">
              <strong>We provide the buyers — no realtor necessary.</strong> At
              Property Pear, we match your home with the right buyer and guide
              you step-by-step so selling feels simple. No agent required — let
              the buyers come to you.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center justify-center rounded-xl bg-[color:var(--accent2)] px-5 py-3 text-sm font-semibold text-white shadow hover:bg-[color:var(--accent)] transition"
              >
                I am Selling
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Link>
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center justify-center rounded-xl border border-[color:var(--accent2)]/30 px-5 py-3 text-sm font-semibold text-[color:var(--ink)] hover:bg-[color:var(--accent2)]/10 transition"
              >
                I am Buying
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Link>
            </div>

            <p className="mt-3 text-xs text-[color:var(--ink)]/60">
              Sellers register their home <strong>100% free</strong>. Buyers
              access the network with a <strong>monthly membership</strong>.{" "}
              <Link
                href="/pricing"
                className="underline decoration-[color:var(--accent2)] underline-offset-4 hover:text-[color:var(--accent2)]"
              >
                See benefits &amp; pricing
              </Link>
              .
            </p>
          </div>

          {/* right visual */}
          <div className="md:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#0F172A1A] bg-white shadow-xl">
              <div className="absolute inset-0 bg-[radial-gradient(60%_45%_at_20%_10%,rgba(115,152,29,0.08),transparent_60%),radial-gradient(60%_45%_at_85%_0%,rgba(217,121,19,0.06),transparent_60%)]" />
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/images/about/closing-deal.jpg"
                  alt="Closing Deal"
                  fill
                  className="object-cover"
                  sizes="(max-width:500px) 100vw, 50vw"
                  priority
                  unoptimized
                />
                <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-[#0F172A1A] bg-white/90 px-3 py-1.5 text-xs font-medium text-[color:var(--ink)] shadow-md backdrop-blur">
                  <ScanSearch className="h-4 w-4 text-[color:var(--pear)]" />
                  Any Property. Any Condition.
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/30 to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
