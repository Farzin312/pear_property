// components/sell/EstimateFAQ.tsx
// SERVER COMPONENT — SEO-friendly, no client JS.
import React from "react";

const ITEMS = [
  {
    q: "Why use an AI price estimate?",
    a: "It gives a quick, market-aware range based on your details—useful for planning before you speak with a specialist.",
  },
  {
    q: "Is this an appraisal?",
    a: "No. It’s an informational range, not a formal appraisal or legal advice.",
  },
  {
    q: "How accurate is it?",
    a: "Accuracy varies by micro-market and property specifics. Treat this as a baseline and refine with comps or a consult.",
  },
  {
    q: "How can I improve my estimate?",
    a: "Add specifics like recent renovations, outdoor space, parking, or rental income. Small details can shift the range.",
  },
  {
    q: "Is my data private?",
    a: "We don’t sell your responses. If you choose to list with us, we’ll ask permission before saving anything.",
  },
];

export default function EstimateFAQ() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto w-full max-w-[980px]"
    >
      <div className="rounded-[24px] border border-black/10 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
        <h2
          id="faq-heading"
          className="px-6 pt-6 text-center text-2xl font-semibold text-[#0F172A]"
        >
          Frequently asked questions
        </h2>

        <div className="mt-4 divide-y divide-slate-200">
          {ITEMS.map((item, idx) => (
            <details key={idx} className="group px-6">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4 text-left">
                <span className="text-base font-medium text-[#0F172A]">
                  {item.q}
                </span>
                <span
                  className="h-5 w-5 shrink-0 text-[#0F172A] transition-transform group-open:rotate-180"
                  aria-hidden
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                    <path
                      d="M6 9l6 6 6-6"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </summary>
              <div className="pb-5 text-[15px] leading-6 text-[#0F172A]/75">
                {item.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
