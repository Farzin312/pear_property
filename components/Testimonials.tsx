// components/Testimonials.tsx
import Image from "next/image";
import { Section } from "./reusable/Section";
import Stars from "./reusable/Stars";

type Testimonial = {
  name: string;
  role: string;
  quote: string;
  rating: number;
  avatar: string;
  location: string;
};

const DATA: Testimonial[] = [
  {
    name: "Jasmine R.",
    role: "First-time buyer",
    location: "Queens, NY",
    quote:
      "I connected with a seller the same day. No pressure—just a straightforward, human conversation.",
    rating: 5,
    avatar: "/images/avatars/a1.jpg",
  },
  {
    name: "Marco & Lina D.",
    role: "Sellers",
    location: "Brooklyn, NY",
    quote:
      "Property Pear matched us with serious local buyers. We saved on fees and closed quickly.",
    rating: 4.8,
    avatar: "/images/avatars/a2.jpg",
  },
  {
    name: "Nadia P.",
    role: "Investor",
    location: "Manhattan, NY",
    quote:
      "Smart alerts helped me catch a great multi-family before it hit the big portals. Messaging was smooth and secure.",
    rating: 4.9,
    avatar: "/images/avatars/a3.jpg",
  },
];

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
      subtitle={`${aggRating.toFixed(1)}/5 average from recent reviews`}
      emphasis="gradient"
      emphasizeFirst={1}
    >
      <ul className="grid grid-cols-1 md:px-8 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {DATA.map((t) => (
          <li
            key={t.name}
            className="relative rounded-[24px] border border-[#0F172A14] bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.08)]"
          >
            <div className="flex items-center gap-4">
              <div className="relative h-12 w-12 overflow-hidden rounded-full">
                <Image
                  src={t.avatar}
                  alt={`${t.name} avatar`}
                  fill
                  className="object-cover"
                  sizes="48px"
                />
              </div>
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

            <div className="mt-4 flex items-center gap-2">
              <Stars rating={t.rating} />
              <span className="text-sm text-[#0F172A]/70">
                {t.rating.toFixed(1)}/5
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
