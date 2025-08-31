// app/aboutus/page.tsx
import type { Metadata } from "next";
import Image from "next/image";
import { Section } from "@/components/reusable/Section";
import { ImageMosaic } from "@/components/about/ImageMosaic";
import { StatStrip } from "@/components/reusable/StatStrip";
import { PricingCard } from "@/components/reusable/PricingCard";
import { InfoSection } from "@/components/about/InfoSection";
import ClientCTA from "@/components/about/ClientCTA";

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
            }
          `,
        }}
      />

      <main id="main" className="bg-white sm:mx-10">
        <Section align="left" className="reveal-up">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[1fr,0.95fr] md:gap-12 md:items-center">
            {/* LEFT: image (stacks on top for mobile) */}
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 shadow-sm">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10"
                style={{
                  background:
                    "radial-gradient(60% 50% at 10% 10%, rgba(115,152,29,0.08), transparent 60%), radial-gradient(50% 45% at 100% 100%, rgba(217,121,19,0.08), transparent 60%)",
                }}
              />
              <Image
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=1800&auto=format&fit=crop"
                alt="Happy new homeowners receiving keys"
                width={1200}
                height={900}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="h-[240px] w-full object-cover sm:h-[360px] md:h-[440px]"
                priority
                unoptimized
              />
            </div>

            {/* RIGHT: all text lives here (title, subtitle, body, CTA) */}
            <div className="max-w-xl md:max-w-[38rem] md:ml-auto">
              {/* Title with hero-matching gradient tail */}
              <h2 className="text-3xl font-semibold tracking-[-0.01em] text-[#0F172A] sm:text-4xl">
                Detail focused &
                <span className="bg-[linear-gradient(90deg,#73981D,#D97913)] bg-clip-text text-transparent">
                  {" "}
                  transparent by design
                </span>
              </h2>

              {/* Subtitle */}
              <p className="mt-3 text-[15px] leading-7 text-[#0F172A]/75 sm:text-lg">
                We pair buyers and sellers using clear information, crisp
                imagery, and a user experience that respects your time.
              </p>

              {/* Supporting copy */}
              <div className="mt-5 space-y-3 text-[15px] leading-7 text-[#0F172A]/80">
                <p>
                  Whether you’re buying your first place or maximizing a sale,
                  we keep the process predictable: thorough listings, honest
                  communication, and tools that cut noise—not corners.
                </p>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <li className="inline-flex items-start gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[#73981D]"
                      aria-hidden
                    />
                    <span>Verified photos & complete details</span>
                  </li>
                  <li className="inline-flex items-start gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[#73981D]"
                      aria-hidden
                    />
                    <span>Clear messaging & scheduling</span>
                  </li>
                  <li className="inline-flex items-start gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[#73981D]"
                      aria-hidden
                    />
                    <span>Smart matching to your preferences</span>
                  </li>
                  <li className="inline-flex items-start gap-2">
                    <span
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-[#73981D]"
                      aria-hidden
                    />
                    <span>No dark patterns, no hidden steps</span>
                  </li>
                </ul>
              </div>

              {/* CTA (uses your Button via ClientCTA; no server onClick) */}
              <ClientCTA
                className="mt-6"
                primaryHref="/auth/sign-up"
                primaryLabel="Get Started"
                primaryVariant="primary"
                secondaryHref="/contact"
                secondaryLabel="Contact Us"
                secondaryVariant="neutral"
              />
            </div>
          </div>
        </Section>

        {/* Credibility strip with STARS (uses lucide-react or text stars) */}
        <StatStrip
          className="reveal-up"
          rating={4.9}
          ratingLabel="Customer reviews"
        />

        {/* Visual story: homes + people (tilted board) */}
        <Section
          title="What a better experience looks like"
          subtitle="Browse with confidence. Message sellers clearly. Schedule viewings that fit your life."
          className="reveal-up"
        >
          <ImageMosaic />
        </Section>

        <InfoSection className="reveal-up" />

        {/* =====================  NEW: PRICING SECTION  ======================== */}
        <Section
          eyebrow="Pricing"
          title="Simple & Fair"
          subtitle="Sellers list for free. Buyers unlock direct messaging and listing details with a transparent monthly plan."
          align="center"
          className="reveal-up"
          emphasis="gradient"
          emphasizeLast={1}
        >
          <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 md:gap-x-10 md:grid-cols-2">
            {/* Sellers — Free */}
            <PricingCard
              ribbon="Free for Sellers"
              title="Seller"
              price="Free"
              cadence=""
              description="List properties at no cost. Reach serious buyers without paywalls."
              bullets={[
                "Create rich listings with verified photos",
                "Manage inquiries in one place",
                "View interest (favorites & replies)",
                "No fees to publish",
              ]}
              primaryHref="/auth/sign-up"
              primaryLabel="List Your Property"
              primaryVariant="primary"
              footnote="Publishing a listing is free. Optional premium boosts may be added in the future."
              highlight={false}
            />

            {/* Buyers — $20/mo */}
            <PricingCard
              ribbon="Most Popular"
              title="Buyer"
              price="$20"
              cadence="/month"
              description="Chat with sellers and unlock deeper listing details."
              bullets={[
                "Direct messaging with sellers",
                "Full listing details & media",
                "Save favorites & smart preferences",
                "Priority responses",
              ]}
              primaryHref="/auth/sign-up"
              primaryLabel="Start Membership"
              primaryVariant="accent"
              secondaryHref="/browse"
              secondaryLabel="Browse First"
              secondaryVariant="neutral"
              footnote="Cancel anytime. Access continues until the end of your current period."
              highlight={true}
            />
          </div>
        </Section>

        {/* Closing CTA (compact) */}
        <Section align="center" className="reveal-up">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-2xl font-bold text-[var(--pp-ink)] text-center">
              Ready to explore?
            </h2>
            <p className="mt-2 text-sm leading-6 text-[var(--pp-sub)] text-center">
              Create an account to save favorites, set preferences, and message
              sellers with confidence.
            </p>

            {/* REPLACED: onClick buttons (server) → Client wrapper */}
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
