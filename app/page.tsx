import type { Metadata } from "next";
import Hero from "@/components/Hero";
import AboutUs from "@/components/AboutUs";
import TrendingProperties from "@/components/listings/TrendingProperties";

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

      <section id="trending" aria-label="Trending properties">
        <TrendingProperties />
      </section>

      <section id="about" aria-label="About Property Pear">
        <AboutUs />
      </section>
    </>
  );
}
