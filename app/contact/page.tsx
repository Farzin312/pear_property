import type { Metadata } from "next";
import {
  Mail,
  Phone,
  MapPin,
  Map as MapIcon,
  Navigation,
  Clock3,
  Bot,
  ExternalLink,
  Smartphone,
  MousePointerClick,
} from "lucide-react";
import Link from "next/link";

import { Section } from "@/components/reusable/Section";
import { Button } from "@/components/reusable/Button";
import ContactForm from "@/components/reusable/ContactForm";
import CopyToClipboard from "@/components/reusable/CopyToClipboard";
import LocationMap from "@/components/contact/MapClient";
import ClientCTA from "@/components/about/ClientCTA";

// client islands
import ChatOpenButton from "@/components/contact/ChatOpenButton";
import SupportHoursServer from "@/components/contact/SupportHoursServer";
import PhoneCallButton from "@/components/contact/PhoneCallButton";

/** SEO */
export const metadata: Metadata = {
  title: "Contact Property Pear | Support & 24/7 Chatbot",
  description:
    "Talk to Property Pear. Phone during business hours, 24/7 chatbot, and email. Humans respond within one business day.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Property Pear",
    description:
      "Phone, email, and 24/7 chatbot support. Humans respond within one business day.",
    url: "https://example.com/contact",
    siteName: "Property Pear",
    type: "website",
  },
};

// ── Constants (server)
const COMPANY_EMAIL = "Info@propertypear.com";
const COMPANY_PHONE = "(631) 532 8245";
const TEL_HREF = "tel:+16315328245";
const HQ = { label: "New York, USA", lat: 40.7128, lng: -74.006 };

// ET hours (server)
const SUPPORT_SCHEDULE: Record<
  number,
  { open: string | null; close: string | null }
> = {
  0: { open: null, close: null },
  1: { open: "09:00", close: "18:00" },
  2: { open: "09:00", close: "18:00" },
  3: { open: "09:00", close: "18:00" },
  4: { open: "09:00", close: "18:00" },
  5: { open: "09:00", close: "18:00" },
  6: { open: null, close: null },
};

function nowInET(): Date {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/New_York" })
  );
}
function parseHM(hm: string) {
  const [h, m] = hm.split(":").map(Number);
  return { h, m };
}
function isOpenNowET() {
  const now = nowInET();
  const dow = now.getDay();
  const sched = SUPPORT_SCHEDULE[dow];
  if (!sched.open || !sched.close)
    return { open: false, until: null as string | null };

  const { h: oh, m: om } = parseHM(sched.open);
  const { h: ch, m: cm } = parseHM(sched.close);
  const openDate = new Date(now);
  openDate.setHours(oh, om, 0, 0);
  const closeDate = new Date(now);
  closeDate.setHours(ch, cm, 0, 0);

  if (now >= openDate && now < closeDate) {
    const until = closeDate.toLocaleTimeString("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
    });
    return { open: true, until };
  }
  if (now < openDate) {
    const when = openDate.toLocaleTimeString("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
    });
    return { open: false, until: `Opens today at ${when} ET` };
  }
  for (let i = 1; i <= 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const dd = d.getDay();
    const sc = SUPPORT_SCHEDULE[dd];
    if (sc.open) {
      const { h, m } = parseHM(sc.open);
      d.setHours(h, m, 0, 0);
      const label = d.toLocaleString("en-US", {
        timeZone: "America/New_York",
        weekday: "short",
        hour: "numeric",
        minute: "2-digit",
      });
      return { open: false, until: `Opens ${label} ET` };
    }
  }
  return { open: false, until: null };
}

// ── Page (server)
export default function ContactPage() {
  const availability = isOpenNowET();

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
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How fast do you reply?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "We respond within one business day during office hours (Mon–Fri, 9am–6pm ET).",
        },
      },
      {
        "@type": "Question",
        name: "Is support available 24/7?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Our chatbot is available around the clock for instant answers.",
        },
      },
    ],
  };

  return (
    <main className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Header */}
      <Section
        title="Talk to Property Pear"
        align="center"
        subtitle="Fast, professional support. Use the form, call during business hours, or chat with us any time."
        emphasis="gradient"
        emphasizeLast={2}
        className="pt-2"
      >
        {/* Two-column content */}
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-5 md:grid-cols-5">
          {/* LEFT: Contact form */}
          <section className="md:col-span-3">
            <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(900px_300px_at_0%_0%,rgba(115,152,29,0.07),transparent_60%),radial-gradient(800px_280px_at_110%_10%,rgba(217,121,19,0.10),transparent_60%)]" />
              <h2 className="text-base font-semibold">Send us a message</h2>
              <p className="mt-1 text-sm text-slate-600">
                Tell us about your goals and timeline. A human will follow up
                within one business day.
              </p>

              <div className="mt-4">
                <ContactForm
                  toEmail={COMPANY_EMAIL}
                  successMessage="Thanks — we’ll reply shortly."
                  postUrl="/api/contact"
                />
              </div>

              <p className="mt-3 text-xs text-slate-500">
                We use your details only to respond to your request.
              </p>
            </div>
          </section>

          {/* RIGHT: Status banner + quick contacts + hours + chatbot */}
          <aside className="md:col-span-2 space-y-4">
            {/* Availability banner */}
            <div
              className={[
                "rounded-xl border px-3 py-3 sm:px-4",
                availability.open
                  ? "border-emerald-200 bg-emerald-50/70"
                  : "border-amber-200 bg-amber-50/70",
              ].join(" ")}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span
                    className={[
                      "inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1",
                      availability.open
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                        : "bg-amber-50 text-amber-700 ring-amber-200",
                    ].join(" ")}
                  >
                    <Clock3 className="size-3.5" />
                    {availability.open ? "Open" : "Closed"}
                  </span>
                  <p className="text-sm text-slate-800">
                    {availability.open
                      ? `Phone support until ${availability.until} ET`
                      : "See hours below"}
                  </p>
                </div>

                <div className="hidden sm:flex items-center gap-2">
                  {availability.open ? (
                    <PhoneCallButton href={TEL_HREF}>
                      <Button variant="accent" className="gap-2">
                        <Phone className="size-4" />
                        Call
                      </Button>
                    </PhoneCallButton>
                  ) : null}
                  <ChatOpenButton>
                    <Button variant="primary" className="gap-2">
                      <Bot className="size-4" />
                      Chat
                    </Button>
                  </ChatOpenButton>
                </div>
              </div>

              {/* Mobile CTA row */}
              <div className="mt-2 flex sm:hidden gap-2">
                {availability.open ? (
                  <PhoneCallButton href={TEL_HREF}>
                    <Button variant="accent" className="w-full gap-2">
                      <Phone className="size-4" />
                      Call
                    </Button>
                  </PhoneCallButton>
                ) : null}
                <ChatOpenButton>
                  <Button variant="primary" className="w-full gap-2">
                    <Bot className="size-4" />
                    Chat
                  </Button>
                </ChatOpenButton>
              </div>
            </div>

            {/* Quick contacts card */}
            <div className="overflow-hidden rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
              <h2 className="text-base font-semibold">Quick contacts</h2>
              <ul className="mt-3 space-y-2">
                <li className="flex items-center justify-between gap-3 rounded-xl border border-[#D97913]/25 bg-[#D97913]/5 p-3">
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

                <li className="flex items-center justify-between gap-3 rounded-xl border border-slate-300/60 bg-slate-900/[0.03] p-3">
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

                <li className="flex items-center justify-between gap-3 rounded-xl border border-[#73981D]/25 bg-[#73981D]/5 p-3">
                  <div className="min-w-screen">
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

              {/* Hours */}
              <div className="mt-4 rounded-xl border border-black/10 bg-white/70 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">
                    Support hours (ET)
                  </p>
                  <span
                    className={[
                      "inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px]",
                      availability.open
                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                        : "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
                    ].join(" ")}
                  >
                    <Clock3 className="size-3.5" />
                    {availability.open
                      ? `Open until ${availability.until}`
                      : "Closed"}
                  </span>
                </div>
                <SupportHoursServer />
              </div>
            </div>
          </aside>

          {/* MAP card */}
          <section className="md:col-span-5">
            <div className="relative isolate overflow-hidden rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
              {/* OSM badge */}
              <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3 py-1 text-xs">
                <MapIcon className="size-4" />
                OpenStreetMap
              </div>

              {/* Mini legend */}
              <div className="absolute right-4 top-4 hidden sm:flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3 py-1 text-[11px] font-medium text-slate-700">
                <MousePointerClick className="size-3.5" />
                Drag to move · Scroll to zoom
              </div>

              {/* Center the map */}
              <div className="mx-auto w-full max-w-5xl py-10">
                <LocationMap
                  center={[HQ.lat, HQ.lng]}
                  title="Property Pear — HQ"
                  subtitle={HQ.label}
                  roundedClass="rounded-xl"
                />
              </div>

              {/* Overlay pin card — anchored to bottom on mobile to avoid buttons */}
              {/* Overlay pin card */}
              <div className="pointer-events-none absolute inset-x-4 bottom-28 sm:bottom-24 mx-auto max-w-5xl z-30">
                <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-3 text-xs backdrop-blur supports-[backdrop-filter]:bg-white/60">
                  <MapPin className="size-4 animate-bounce [animation-duration:2.2s]" />
                  <span className="font-medium text-slate-800">
                    Property Pear — {HQ.label}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="ml-0 lg:ml-6 relative z-20 flex flex-col gap-2 sm:flex-row">
                <Link
                  href={googleMaps}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open Google Maps directions in a new tab"
                  className="group w-full sm:w-auto"
                >
                  <button
                    type="button"
                    className="w-full gap-2 bg-slate-500/5 hover:bg-slate-500/10 focus-visible:ring-slate-500/30 group inline-flex items-center rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition focus:outline-none focus-visible:ring-2 sm:w-auto"
                  >
                    <Navigation className="size-4" />
                    Directions (Google)
                    <ExternalLink className="ml-1 size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                </Link>

                <Link
                  href={appleMaps}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open Apple Maps in a new tab"
                  className="group w-full sm:w-auto"
                >
                  <button
                    type="button"
                    className="w-full gap-2 bg-slate-500/5 hover:bg-slate-500/10 focus-visible:ring-slate-500/30 group inline-flex items-center rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition focus:outline-none focus-visible:ring-2 sm:w-auto"
                  >
                    <Smartphone className="size-4" />
                    Open in Apple Maps
                    <ExternalLink className="ml-1 size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </Section>

      {/* Final CTA */}
      <Section
        align="center"
        className="pt-2"
        title="Explore listings or create an account"
        subtitle="Save favorites, set preferences, and message sellers."
        emphasis="gradient"
        emphasizeFirst={2}
      >
        <div className="mx-auto max-w-2xl">
          <ClientCTA
            className="mt-4 justify-center"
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
  );
}
