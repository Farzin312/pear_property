// app/contact/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Map as MapIcon,
  Navigation,
  Clock3,
  MessageCircleMore,
} from "lucide-react";
import { Section } from "@/components/reusable/Section";
import { Button } from "@/components/reusable/Button";
import ContactForm from "@/components/reusable/ContactForm";
import CopyToClipboard from "@/components/reusable/CopyToClipboard";
import LocationMap from "@/components/contact/MapClient";

/** SEO */
export const metadata: Metadata = {
  title: "Contact Us | Property Pear",
  description:
    "Questions, partnerships, or support—reach Property Pear. We’ll get back within one business day.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Property Pear",
    description:
      "Questions, partnerships, or support—reach Property Pear. We’ll get back within one business day.",
    url: "https://example.com/contact",
    siteName: "Property Pear",
    type: "website",
  },
};

// ── Business details ──────────────────────────────────────────────────────────
const COMPANY_EMAIL = "Info@propertypear.com";
const COMPANY_PHONE = "(631) 532 8245";
const SUPPORT_HOURS = "Mon–Fri, 9am–6pm ET";
const HQ = { label: "New York, USA", lat: 40.7128, lng: -74.006 };

export default function ContactPage() {
  const appleMaps = `https://maps.apple.com/?q=${encodeURIComponent(
    HQ.label
  )}&ll=${HQ.lat},${HQ.lng}&z=16`;
  const googleMaps = `https://www.google.com/maps/search/?api=1&query=${HQ.lat},${HQ.lng}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Property Pear",
    url: "https://example.com",
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: COMPANY_EMAIL,
        telephone: "+1-631-532-8245",
        areaServed: "US",
        availableLanguage: ["English"],
      },
    ],
  };

  return (
    <main className="pb-24">
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ── Compact header (not a hero) ─────────────────────────────────────── */}
      <Section className="pt-8 md:pt-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
              Contact Property Pear
            </h1>
            <p className="mt-1 text-sm text-slate-600 md:text-base">
              We reply within one business day.{" "}
              <span className="inline-flex items-center gap-1">
                <Clock3 className="size-4" />
                {SUPPORT_HOURS}
              </span>
            </p>
          </div>

          {/* subtle trust pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3 py-1 text-xs text-slate-700 backdrop-blur">
            <ShieldCheck className="size-4 text-[#73981D]" />
            <span>Private & human support</span>
          </div>
        </div>
      </Section>

      {/* ── Above-the-fold: contact chips + Map (flows as one band) ──────────── */}
      <Section className="pt-4">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-5">
          {/* Left: colorful copy-first chips */}
          <aside className="md:col-span-2">
            <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(900px_280px_at_0%_0%,rgba(115,152,29,0.10),transparent_60%),radial-gradient(900px_280px_at_100%_100%,rgba(217,121,19,0.12),transparent_60%)]" />
              <h2 className="text-base font-semibold">Direct contacts</h2>
              <p className="mt-1 text-sm text-slate-600">
                Copy details and share with your team. No phone trees.
              </p>

              <ul className="mt-4 space-y-3">
                <li className="flex items-center justify-between gap-3 rounded-xl border border-[#D97913]/20 bg-[#D97913]/5 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#D97913]">
                      <Mail className="size-4" /> Email
                    </div>
                    <p className="truncate text-sm text-slate-700">
                      {COMPANY_EMAIL}
                    </p>
                  </div>
                  <CopyToClipboard
                    value={COMPANY_EMAIL}
                    label="Copy email"
                    className="shrink-0"
                  />
                </li>

                <li className="flex items-center justify-between gap-3 rounded-xl border border-slate-300/60 bg-slate-900/[0.03] p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                      <Phone className="size-4" /> Phone
                    </div>
                    <p className="truncate text-sm text-slate-700">
                      {COMPANY_PHONE}
                    </p>
                  </div>
                  <CopyToClipboard
                    value={COMPANY_PHONE}
                    label="Copy phone"
                    className="shrink-0"
                  />
                </li>

                <li className="flex items-center justify-between gap-3 rounded-xl border border-[#73981D]/20 bg-[#73981D]/5 p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#73981D]">
                      <MapPin className="size-4" /> HQ
                    </div>
                    <p className="truncate text-sm text-slate-700">
                      {HQ.label}
                    </p>
                  </div>
                  <CopyToClipboard
                    value={HQ.label}
                    label="Copy address"
                    className="shrink-0"
                  />
                </li>
              </ul>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-black/10 bg-white/60 p-4 text-sm">
                  <p className="font-medium">Response time</p>
                  <p className="text-slate-600">Within 24 hours (Mon–Fri).</p>
                </div>
                <div className="rounded-xl border border-black/10 bg-white/60 p-4 text-sm">
                  <p className="font-medium">Press & partnerships</p>
                  <p className="text-slate-600">
                    Include “Press” or “Partner” in the subject line.
                  </p>
                </div>
              </div>
            </div>
          </aside>

          {/* Right: Map card kept in-view */}
          <div className="md:col-span-3">
            <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
              <div
                className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3 py-1 text-xs"
                aria-label="Map source"
              >
                <MapIcon className="size-4" />
                <span>OpenStreetMap</span>
              </div>

              <LocationMap
                center={[HQ.lat, HQ.lng]}
                title="Property Pear — HQ"
                subtitle={HQ.label}
                roundedClass="rounded-xl"
              />

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <a
                  href={googleMaps}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button variant="primary" className="w-full gap-2">
                    <Navigation className="size-4" />
                    Directions (Google)
                  </Button>
                </a>
                <a
                  href={appleMaps}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button variant="neutral" className="w-full">
                    Open in Apple Maps
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* divider */}
        <div className="mx-auto mt-8 h-px w-full max-w-6xl bg-gradient-to-r from-transparent via-[#73981D33] to-transparent" />
      </Section>

      {/* ── Form + small CTA ─────────────────────────────────────────────────── */}
      <Section className="pt-6">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-5">
          <section className="md:col-span-3">
            <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(1200px_400px_at_0%_0%,rgba(0,200,255,0.08),transparent_60%),radial-gradient(1000px_400px_at_120%_20%,rgba(152,255,152,0.10),transparent_60%)]" />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">Send us a message</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Share your goals and timeline. The more context, the better.
                  </p>
                </div>
                <div
                  className="hidden items-center gap-2 rounded-full border border-black/10 bg-white/60 px-3 py-1 text-xs text-slate-700 md:inline-flex"
                  aria-label="Typical reply time"
                >
                  <MessageCircleMore className="size-4 text-[#73981D]" />
                  <span>Reply in &lt; 1 business day</span>
                </div>
              </div>

              <div className="mt-6">
                <ContactForm
                  toEmail={COMPANY_EMAIL}
                  successMessage="Thanks—your message was sent. We’ll get back to you shortly."
                />
              </div>

              <p className="mt-4 text-xs text-slate-500">
                By submitting, you agree to be contacted about your inquiry. We
                respect your privacy.
              </p>
            </div>
          </section>

          {/* Right: compact helpful links / CTA */}
          <aside className="md:col-span-2">
            <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
              <h3 className="text-base font-semibold">Helpful links</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    href="/listings"
                    className="text-[#73981D] underline-offset-2 hover:underline"
                  >
                    Browse active & off-market listings
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    className="text-[#73981D] underline-offset-2 hover:underline"
                  >
                    Learn how Pear matches buyers & sellers
                  </Link>
                </li>
              </ul>

              <div className="mt-4 rounded-xl border border-black/10 bg-gradient-to-r from-[#73981D0D] to-[#D979130D] p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-slate-700">
                    Ready to explore now?
                  </p>
                  <Link href="/listings" prefetch>
                    <Button variant="primary" className="gap-2">
                      Explore <ArrowRight className="size-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </main>
  );
}
