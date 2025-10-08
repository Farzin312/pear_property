// app/aboutus/page.tsx
import type { Metadata } from "next";
import Image from "next/image";
import { Section } from "@/components/reusable/Section";
import { ImageMosaic } from "@/components/about/ImageMosaic";
import { StatStrip } from "@/components/reusable/StatStrip";
import { InfoSection } from "@/components/about/InfoSection";
import ClientCTA from "@/components/about/ClientCTA";
import {
  CheckCircle2,
  MessageSquare,
  CalendarCheck2,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-static";

const SITE_URL =
  process.env.NEXT_PUBLIC_URL?.replace(/\/$/, "") ||
  "https://pearproperty.example";

export const metadata: Metadata = {
  title: "About Us | Property Pear",
  description:
    "We connect serious buyers and sellers with transparency, modern tech, and detail-oriented service. Learn how Pear Property puts your goals first.",
  alternates: { canonical: `${SITE_URL}/aboutus` },
  openGraph: {
    title: "About Us | Property Pear",
    description:
      "Your trusted partner in property investment—transparent by design and obsessively detail-focused.",
    url: `${SITE_URL}/aboutus`,
    siteName: "Property Pear",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Us | Property Pear",
    description:
      "Built on trust, clarity, and great UX. See how we make real estate feel effortless.",
  },
};

export default function AboutUsPage() {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Pear Property",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "About Us",
        item: `${SITE_URL}/aboutus`,
      },
    ],
  };

  const aboutPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Pear Property",
    url: `${SITE_URL}/aboutus`,
    description:
      "Pear Property helps buyers and sellers connect with transparency, innovative technology, and exceptional customer service.",
  };

  const features = [
    {
      title: "Verified photos & complete details",
      blurb: "Every listing checked—no guesswork.",
      Icon: CheckCircle2,
    },
    {
      title: "Clear messaging & scheduling",
      blurb: "Ask, answer, and book without chaos.",
      Icon: MessageSquare,
    },
    {
      title: "Smart matching to your preferences",
      blurb: "We surface places that actually fit.",
      Icon: CalendarCheck2,
    },
    {
      title: "No dark patterns, no hidden steps",
      blurb: "Plain language and predictable flows.",
      Icon: ShieldCheck,
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutPageJsonLd) }}
      />

      {/* Local brand tokens (safe inline scope) */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            :root{
              --pp-primary:#73981D; /* pear green */
              --pp-accent:#D97913;  /* orange */
              --pp-ink:#0F172A;
              --pp-sub:#475569;

              /* soft tints for fashionable cards */
              --pp-primary-06: rgba(115,152,29,0.06);
              --pp-accent-06:  rgba(217,121,19,0.06);
              --pp-primary-12: rgba(115,152,29,0.12);
              --pp-accent-12:  rgba(217,121,19,0.12);

              /* card gradient + subtle border tint */
              --pp-card-bg: linear-gradient(135deg, var(--pp-primary-06), var(--pp-accent-06));
              --pp-card-ring: color-mix(in oklab, var(--pp-ink) 8%, white);

              /* sheen + glow for hover */
              --pp-card-sheen: radial-gradient(90% 80% at 10% 10%, rgba(255,255,255,0.65), rgba(255,255,255,0) 60%);
              --pp-card-glow: 0 8px 24px rgba(15,23,42,0.12);
            }
          `,
        }}
      />

      <main id="main" className="bg-white mx-auto sm:mx-10">
        {/* ───────────────── HERO ───────────────── */}
        <Section align="left" className="reveal-up">
          {/* slightly wider right column to balance left image */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[0.85fr,1.05fr] md:gap-12 md:items-center">
            {/* LEFT: image */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 shadow-sm">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  background:
                    "radial-gradient(70% 60% at 30% 40%, rgba(115,152,29,0.08), transparent 70%), radial-gradient(60% 50% at 80% 70%, rgba(217,121,19,0.08), transparent 60%)",
                }}
              />
              <Image
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1800&auto=format&fit=crop"
                alt="Happy new homeowners receiving keys"
                width={1200}
                height={900}
                sizes="(max-width: 768px) 100vw, 48vw"
                className="h-[240px] w-full object-cover sm:h-[340px] md:h-[420px]"
                priority
                unoptimized
              />
            </div>

            {/* RIGHT: copy + features + CTA */}
            <div className="mx-auto max-w-2xl text-center md:max-w-[42rem]">
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.01em] text-[var(--pp-ink)] sm:text-4xl">
                Detail focused &{" "}
                <span className="bg-[linear-gradient(90deg,#73981D,#D97913)] bg-clip-text text-transparent">
                  transparent by design
                </span>
              </h2>

              <p className="mt-3 text-[16px] leading-7 text-[color:var(--pp-ink)]/80 sm:text-[17px] sm:leading-8">
                We pair buyers and sellers using clear information, crisp
                imagery, and a user experience that respects your time.
              </p>

              <p className="mt-2 text-[14.5px] leading-[1.7] text-[color:var(--pp-ink)]/70">
                Whether you’re buying your first place or maximizing a sale, we
                keep the process predictable: thorough listings, honest
                communication, and tools that cut noise—not corners.
              </p>

              {/* ── FEATURE CARDS (refined look) ── */}
              <ul
                className="
                  mt-5 grid grid-cols-1 gap-3
                  sm:[grid-template-columns:repeat(auto-fit,minmax(236px,1fr))]
                "
              >
                {features.map(({ title, blurb, Icon }) => (
                  <li
                    key={title}
                    className="
                      relative overflow-hidden rounded-2xl ring-1 p-3.5
                      transition-all duration-200
                      bg-white
                      hover:-translate-y-[2px]
                      focus-within:-translate-y-[2px]
                    "
                    style={{
                      background:
                        "linear-gradient(0deg, rgba(255,255,255,0.92), rgba(255,255,255,0.92)), var(--pp-card-bg)",
                      boxShadow:
                        "inset 0 0 0 1px var(--pp-card-ring), var(--pp-card-glow)",
                    }}
                  >
                    {/* sheen */}
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      style={{ background: "var(--pp-card-sheen)" }}
                    />

                    <div className="flex items-start gap-3">
                      {/* gradient chip */}
                      <span
                        className="
                          inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-xl
                          ring-1 ring-[color:var(--pp-card-ring)]
                        "
                        style={{
                          background:
                            "linear-gradient(135deg, var(--pp-primary), var(--pp-accent))",
                        }}
                      >
                        <Icon aria-hidden className="h-4.5 w-4.5 text-white" />
                      </span>

                      <div className="min-w-0 text-left">
                        {/* title with subtle gradient underline */}
                        <p className="text-[15px] font-semibold tracking-[-0.01em] text-[color:var(--pp-ink)]">
                          {title}
                        </p>
                        <p className="mt-1 text-[13px] leading-5 text-[color:var(--pp-ink)]/70">
                          {blurb}
                        </p>

                        {/* brand accent bar */}
                        <span
                          className="
                            mt-2 block h-[3px] w-8 rounded-full
                            transition-all duration-200
                            group-hover:w-14
                          "
                          style={{
                            background:
                              "linear-gradient(90deg, var(--pp-primary), var(--pp-accent))",
                            opacity: 0.9,
                          }}
                          aria-hidden
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="flex justify-center">
                <ClientCTA
                  className="mt-5"
                  primaryHref="/auth/sign-up"
                  primaryLabel="Get Started"
                  primaryVariant="primary"
                  secondaryHref="/contact"
                  secondaryLabel="Contact Us"
                  secondaryVariant="neutral"
                />
              </div>
            </div>
          </div>
        </Section>

        <StatStrip
          className="reveal-up"
          rating={4.9}
          ratingLabel="Customer reviews"
        />

        {/* MOSAIC — Section heading with gradient emphasis (no eyebrow) */}
        <Section
          align="center"
          title="What a better experience looks like"
          subtitle="Browse with confidence. Message sellers clearly. Schedule viewings that fit your life."
          emphasis="gradient"
          emphasizeFirst={3}
          className="reveal-up"
        >
          <ImageMosaic />
        </Section>

        <InfoSection className="reveal-up" />

        {/* CTA — simple heading with gradient on first word */}
        <Section
          align="center"
          title="Ready to explore?"
          subtitle="Create an account to save favorites, set preferences, and message sellers with confidence."
          emphasis="gradient"
          emphasizeFirst={1}
          className="reveal-up"
        >
          <div className="mx-auto max-w-2xl">
            <ClientCTA
              className="mt-5 justify-center"
              primaryHref="/auth/sign-up"
              primaryLabel="Create Account"
              primaryVariant="primary"
              secondaryHref="/browse"
              secondaryLabel="Browse Listings"
              secondaryVariant="accent"
            />
          </div>
        </Section>
      </main>
    </>
  );
}
