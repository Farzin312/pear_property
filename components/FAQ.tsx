// components/FAQ.tsx
import { Section } from "./reusable/Section";

const QA = [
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

export default async function FAQ() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: QA.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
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
      <div className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-4">
        {QA.map((item, idx) => (
          <details
            key={idx}
            className="group rounded-2xl border border-[#0F172A14] bg-white p-4 sm:p-5 shadow-[0_8px_22px_rgba(15,23,42,0.06)]"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
              <h3 className="text-left text-[15px] font-semibold text-[#0F172A] sm:text-base">
                {item.q}
              </h3>
              <span
                className="ml-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#0F172A1A] text-[#0F172A]/70 transition group-open:rotate-45"
                aria-hidden
              >
                +
              </span>
            </summary>
            <p className="mt-3 text-[15px] leading-7 text-[#0F172A]/75">
              {item.a}
            </p>
          </details>
        ))}
      </div>

      {/* JSON-LD for rich results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Section>
  );
}
