import { Section } from "./reusable/Section";
import { ChevronDown, HelpCircle, Mail } from "lucide-react";
import CopyLink from "./reusable/CopyLink";
import clsx from "clsx";

type QAItem = { q: string; a: string };

const QA: QAItem[] = [
  {
    q: "Do I need a realtor to use Property Pear?",
    a: "No. Buyers and sellers connect directly on Property Pear. Buyers can message sellers, and sellers can meet verified local buyers—no agent required.",
  },
  {
    q: "How do buyers get matched with properties?",
    a: "Buyers set simple match preferences (budget, bedrooms, neighborhoods, amenities). When a listing fits, we notify you instantly so you can reach out first.",
  },
  {
    q: "I’m a seller—how do buyers find my home?",
    a: "Create a free listing with photos and a short summary. Our local buyer network and smart alerts bring serious buyers to your inbox for direct conversations.",
  },
  {
    q: "Is messaging safe?",
    a: "Yes. Profiles are authenticated, conversations are private to participants, and you can mute or report at any time. We never share your email publicly.",
  },
  {
    q: "What does it cost?",
    a: "Browsing is free. Buyers can upgrade for advanced alerts and direct-message initiation; sellers list for free. You only pay for optional upgrades.",
  },
];

// Stable, URL-safe ids for deep links
function toId(text: string) {
  return (
    "faq-" +
    text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
  );
}

export default function FAQ() {
  // JSON-LD for rich results — include ALL QAs
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: QA.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <Section
      id="faq"
      align="center"
      title="Questions, answered"
      subtitle="Everything you need to get started with Property Pear"
      emphasis="gradient"
      emphasizeFirst={1}
    >
      {/* Subtle brand wash behind the whole block */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -z-10 mx-auto h-[520px] max-w-7xl rounded-[28px]"
        style={{
          background:
            "radial-gradient(60% 50% at 15% 10%, rgba(115,152,29,0.10), transparent 70%), radial-gradient(50% 40% at 90% 0%, rgba(217,121,19,0.08), transparent 70%)",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9) 25%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9) 25%, transparent)",
        }}
      />

      {/* :target highlight + smooth anchor offset for sticky headers */}
      <style
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: `
          :root { scroll-behavior: smooth; }
          details[id] { scroll-margin-top: 96px; }
          details:target {
            outline: none;
            box-shadow:
              0 0 0 1px rgba(15,23,42,0.06),
              0 16px 36px rgba(15,23,42,0.16),
              0 0 0 10px rgba(115,152,29,0.15) !important;
          }
        `,
        }}
      />

      <div className="mx-auto w-full max-w-7xl">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: sticky intro card */}
          <aside className="lg:col-span-4">
            <div
              className="sticky top-24 rounded-3xl border border-[#0F172A14] bg-white/90 p-5 sm:p-6 shadow-[0_12px_32px_rgba(15,23,42,0.08)] backdrop-blur"
              style={{
                boxShadow:
                  "0 0 0 1px rgba(15,23,42,0.05), 0 20px 40px rgba(15,23,42,0.10)",
              }}
            >
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#0F172A14] bg-[#F4FAE9] px-3 py-1 text-xs font-medium text-[#0F172A]">
                <HelpCircle className="h-4 w-4 text-[#73981D]" aria-hidden />
                Quick help
              </div>

              <p className="text-[15px] leading-7 text-[#0F172A]/80">
                Browse the most common questions below. Each answer has a
                shareable link—click “Copy link” to place a direct URL on your
                clipboard and send teammates or customers straight to it.
              </p>

              <div className="mt-6 flex items-center gap-2 text-sm text-[#0F172A]/70">
                <Mail className="h-4 w-4 text-[#73981D]" aria-hidden />
                <span>
                  Need more help? Email{" "}
                  <span className="font-medium text-[#0F172A]">
                    Info@propertypear.com
                  </span>
                </span>
              </div>
            </div>
          </aside>

          {/* Right: two-column accordion grid with numbered chips and elevated hover */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
              {QA.map((item, idx) => {
                const id = toId(item.q);
                return (
                  <details
                    key={id}
                    id={id}
                    className={clsx(
                      "group rounded-3xl border border-[#0F172A14] bg-white shadow-[0_8px_22px_rgba(15,23,42,0.06)]",
                      "transition hover:shadow-[0_18px_42px_rgba(15,23,42,0.12)]"
                    )}
                  >
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-3 rounded-3xl px-4 py-4 text-left sm:px-5 sm:py-5">
                      <div className="flex items-start gap-3">
                        {/* Number chip */}
                        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4FAE9] text-[12px] font-semibold text-[#0F172A] ring-1 ring-[#73981D33]">
                          {idx + 1}
                        </span>
                        <h3 className="text-[15px] font-semibold leading-6 text-[#0F172A] sm:text-base">
                          {item.q}
                        </h3>
                      </div>
                      <span
                        className="ml-2 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#0F172A14] bg-white text-[#0F172A]/70 transition group-open:rotate-180"
                        aria-hidden
                      >
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </summary>

                    <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                      <p className="text-[15px] leading-7 text-[#0F172A]/75">
                        {item.a}
                      </p>

                      {/* Copy link button (client island) */}
                      <div className="mt-3">
                        <CopyLink targetId={id} />
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* JSON-LD for rich results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Section>
  );
}
