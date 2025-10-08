import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import EstimateFAQ from "@/components/sell/EstimateFAQ";
import PriceEstimateForm from "@/components/sell/PriceEstimateForm";
import SmoothScroll from "@/components/reusable/SmoothScroll";

const SITE_URL =
  process.env.NEXT_PUBLIC_URL?.replace(/\/$/, "") ||
  "https://pearproperty.example";

export const metadata: Metadata = {
  title: "Price Estimate (AI) | Pear Property",
  description: "Get an AI-assisted price range for your home today.",
  alternates: { canonical: `${SITE_URL}/sell/price-estimate` },
  openGraph: {
    title: "AI Price Estimate | Pear Property",
    description: "Answer a few questions and see a present-market range.",
    url: `${SITE_URL}/sell`,
    siteName: "Property Pear",
  },
};

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "AI Price Estimate",
    url: `${SITE_URL}/sell/price-estimate`,
    description:
      "Short form to generate an AI-assisted price estimate range for your property.",
  };

  return (
    <main className="relative isolate">
      {/* enable smooth scrolling on this page */}
      <SmoothScroll />

      {/* Decorative hero */}
      <section
        className="relative h-[360px] w-full sm:h-[420px] lg:h-[480px]"
        aria-label="Header"
      >
        <Image
          src="/images/sell/sell.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" aria-hidden />
        <div className="relative z-10 flex h-full items-center justify-center px-6 text-center">
          <div className="w-full max-w-6xl">
            <h1 className="text-balance text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
              What’s your home worth?
            </h1>
            <p className="mx-auto mt-3 max-w-3xl text-base leading-6 text-white/85">
              Fill out the{" "}
              <Link
                href="#estimate-form"
                className="font-semibold underline underline-offset-4 hover:opacity-90"
                aria-label="Jump to estimate form"
              >
                quick form below
              </Link>{" "}
              to see your present-market range.
            </p>
          </div>
        </div>
      </section>

      {/* Always-present form (with Google autocomplete helper) */}
      <PriceEstimateForm />

      {/* FAQ (harmonized styling + text link back to form) */}
      <section
        id="faq"
        className="mx-auto w-full max-w-6xl px-6 md:px-8 py-10 md:py-14"
      >
        <EstimateFAQ />
        <p className="mt-6 text-center text-sm text-[#0F172A]">
          Ready?{" "}
          <Link
            href="#estimate-form"
            className="font-semibold underline underline-offset-4 hover:opacity-90"
            aria-label="Back to estimate form"
          >
            Start your estimate
          </Link>
          .
        </p>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
