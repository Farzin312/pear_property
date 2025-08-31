import type { Metadata } from "next";
import Hero from "@/components/Hero";
import { TrendingUp, Building2, Image as Photo } from "lucide-react";
import TrendingProperties from "@/components/TrendingProperties";
import { Section } from "@/components/reusable/Section";
import { PricingCard } from "@/components/reusable/PricingCard";
import { StatStrip } from "@/components/reusable/StatStrip";
import Services from "@/components/Services";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";

export const metadata: Metadata = {
  title: "Find Your Perfect Match: Buyers & Sellers Meet Here",
  description:
    "Any property. Any condition. Connect with buyers and sellers in your area — no realtor necessary.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <>
      <section id="hero" aria-label="Intro">
        <Hero />
      </section>
      <section id="stats" aria-label="Key metrics">
        <section
          id="stats"
          aria-label="Key metrics"
          className="mt-4 sm:ml-10 sm:mr-10"
        >
          <StatStrip
            variant="under-hero"
            compact
            rating={4.9}
            ratingLabel="Member satisfaction"
            items={[
              {
                label: "New deals/week",
                value: "120+",
                icon: <TrendingUp className="h-4 w-4" />,
                accent: "pear",
              },
              {
                label: "NYC listings",
                value: "3.2k",
                icon: <Building2 className="h-4 w-4" />,
                accent: "ink",
              },
              {
                label: "Verified photos",
                value: "100%",
                icon: <Photo className="h-4 w-4" />,
                accent: "orange",
              },
            ]}
          />
        </section>
      </section>

      <section id="trending" aria-label="Trending properties" className="mt-12">
        <TrendingProperties />
      </section>
      <section id="services" aria-label="Our services">
        <Services />
      </section>
      <article id="testimonials" aria-label="Testimonials">
        <Testimonials />
      </article>

      <section id="pricing" aria-label="Pricing plans">
        <Section
          title="Simple & Fair"
          subtitle="Sellers list for free. Buyers unlock direct messaging and listing details with a transparent monthly plan."
          align="center"
          className="reveal-up"
          emphasis="gradient"
          emphasizeLast={2}
        >
          <div className="mx-auto grid w-full max-w-5xl grid-cols-1 md:gap-x-10 gap-6  md:grid-cols-2">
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
              primaryVariant="primary"
              secondaryHref="/browse"
              secondaryLabel="Browse First"
              secondaryVariant="accent"
              footnote="Cancel anytime. Access continues until the end of your current period."
              highlight={true}
            />
          </div>
        </Section>
      </section>
      <article id="faq" aria-label="Frequently Asked Questions">
        <FAQ />
      </article>
    </>
  );
}
