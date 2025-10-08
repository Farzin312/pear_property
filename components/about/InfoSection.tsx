// components/about/InfoSection.tsx
import { Section } from "@/components/reusable/Section";
import { ShieldCheck, Cpu, Headphones } from "lucide-react";

export function InfoSection({ className = "" }: { className?: string }) {
  const items: Array<{
    icon: React.ReactNode;
    title: string;
    body: string;
  }> = [
    {
      icon: (
        <ShieldCheck
          className="h-5 w-5 text-[var(--pp-primary)]"
          aria-hidden="true"
        />
      ),
      title: "Transparency & Trust",
      body: "Clear details, verified photos, and honest communication. We design the process to be predictable so decisions feel confident—not rushed.",
    },
    {
      icon: (
        <Cpu className="h-5 w-5 text-[var(--pp-primary)]" aria-hidden="true" />
      ),
      title: "Innovative Technology",
      body: "Matching that respects your preferences, plus streamlined scheduling and messaging. Data supports your choices—it never hides them.",
    },
    {
      icon: (
        <Headphones
          className="h-5 w-5 text-[var(--pp-primary)]"
          aria-hidden="true"
        />
      ),
      title: "Exceptional Service",
      body: "Experienced humans, timely guidance. From first purchase to seasoned sale, we handle the details so you can move forward with ease.",
    },
  ];

  return (
    <Section
      title="Built for clarity and confidence"
      subtitle="Three principles guide every interaction across Pear Property."
      emphasis="gradient"
      emphasizeLast={3}
      align="center"
      className={className}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {items.map((card) => (
          <article
            key={card.title}
            className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
          >
            <div
              className="pointer-events-none absolute inset-0 -z-10 rounded-2xl opacity-0 transition group-hover:opacity-100"
              aria-hidden="true"
              style={{
                background:
                  "radial-gradient(55% 45% at 20% 0%, rgba(115,152,29,.10), transparent 60%), radial-gradient(50% 45% at 100% 100%, rgba(217,121,19,.10), transparent 60%)",
              }}
            />
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--pp-primary)]/10">
                {card.icon}
              </span>
              <h3 className="text-lg font-semibold text-[var(--pp-ink)]">
                {card.title}
              </h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--pp-sub)]">
              {card.body}
            </p>
          </article>
        ))}
      </div>
    </Section>
  );
}
