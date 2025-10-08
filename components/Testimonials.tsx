// components/Testimonials.tsx
import Image from "next/image";
import { Section } from "./reusable/Section";
import Stars from "./reusable/Stars";

type Testimonial = {
  name: string;
  role: string;
  quote: string;
  rating: number;
  location: string;
  avatar?: string; // optional
};

const DATA: Testimonial[] = [
  {
    name: "Jasmine R.",
    role: "First-time buyer",
    location: "Queens, NY",
    quote:
      "I connected with a seller the same day. No pressure—just a straightforward, human conversation.",
    rating: 5,
  },
  {
    name: "Marco & Lina D.",
    role: "Sellers",
    location: "Brooklyn, NY",
    quote:
      "Property Pear matched us with serious local buyers. We saved on fees and closed quickly.",
    rating: 4.8,
    // no avatar → will show initials "ML"
  },
  {
    name: "Nadia P.",
    role: "Investor",
    location: "Manhattan, NY",
    quote:
      "Smart alerts helped me catch a great multi-family before it hit the big portals. Messaging was smooth and secure.",
    rating: 4.9,
  },
];

// smarter initials: ignore connectors/symbols and pick 2 main tokens
function initials(name: string) {
  const STOP = new Set(["&", "and", "of", "the", "for"]);
  const tokens = name
    .replace(/[^\p{L}\s]/gu, "") // keep letters + spaces (unicode-safe)
    .split(/\s+/)
    .filter(Boolean)
    .filter((w) => !STOP.has(w.toLowerCase()));

  const letters = tokens.slice(0, 2).map((w) => w[0]!.toUpperCase());

  if (letters.length === 2) return letters.join("");
  if (letters.length === 1)
    return letters[0] + tokens[0].slice(1, 2).toUpperCase();
  // ultimate fallback: first two visible chars of the original string
  return name.trim().slice(0, 2).toUpperCase();
}

export default async function Testimonials() {
  const aggRating =
    DATA.reduce((s, t) => s + t.rating, 0) / Math.max(1, DATA.length);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Property Pear",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: aggRating.toFixed(1),
      reviewCount: DATA.length,
    },
    review: DATA.map((t) => ({
      "@type": "Review",
      reviewRating: { "@type": "Rating", ratingValue: t.rating },
      author: { "@type": "Person", name: t.name },
      reviewBody: t.quote,
    })),
  };

  return (
    <Section
      id="testimonials"
      align="center"
      title="Loved by New York buyers & sellers"
      subtitle="Hear it from NYC buyers & sellers" // ✨ short & engaging
      emphasis="gradient"
      emphasizeFirst={1}
      rightAction={
        // compact rating chip in header area
        <span className="inline-flex items-center gap-1 rounded-full bg-[#0F172A0D] px-3 py-1 text-[12px] font-semibold text-[#0F172A]">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            aria-hidden
            className="opacity-80"
          >
            <path
              fill="currentColor"
              d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"
            />
          </svg>
          {aggRating.toFixed(1)}
          <span className="opacity-60">/5</span>
        </span>
      }
    >
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 md:px-8 items-stretch">
        {DATA.map((t) => (
          <li
            key={t.name}
            className="relative h-full rounded-[24px] border border-[#0F172A14] bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.08)] flex flex-col"
          >
            <div className="flex items-center gap-4">
              {t.avatar ? (
                <div className="relative h-12 w-12 overflow-hidden rounded-full ring-1 ring-black/5">
                  <Image
                    src={t.avatar}
                    alt={`${t.name} avatar`}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>
              ) : (
                <div className="h-12 w-12 rounded-full bg-[#F4FAE9] text-[#0F172A] ring-1 ring-black/5 grid place-items-center font-semibold">
                  {initials(t.name)}
                </div>
              )}
              <div>
                <div className="text-[15px] font-semibold text-[#0F172A]">
                  {t.name}
                </div>
                <div className="text-sm text-[#0F172A]/65">
                  {t.role} • {t.location}
                </div>
              </div>
            </div>

            <blockquote className="mt-4 text-[15px] leading-7 text-[#0F172A]/80">
              “{t.quote}”
            </blockquote>

            {/* Stars are aligned since this row sits at the bottom on all cards */}
            <div className="mt-auto pt-4 flex items-center gap-2">
              <Stars rating={t.rating} />
              <span className="rounded-full bg-[#0F172A0D] px-2 py-0.5 text-[11px] font-semibold text-[#0F172A]/75">
                {t.rating.toFixed(1)}
              </span>
            </div>

            {/* soft bottom glow */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-4 bottom-0 -z-10 h-8 rounded-b-[20px]"
              style={{
                background:
                  "radial-gradient(60% 55% at 50% 100%, rgba(217,121,19,0.14), transparent 60%)",
                filter: "blur(8px)",
              }}
            />
          </li>
        ))}
      </ul>

      {/* JSON-LD for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </Section>
  );
}
