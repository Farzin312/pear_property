// app/components/sections/Testimonial.tsx
import { Star } from "lucide-react";

type T = { quote: string; name: string; place: string };

const testimonials: T[] = [
  {
    quote: "Found my dream home fast. Attentive and seamless.",
    name: "Emily Parker",
    place: "Suffolk, NY",
  },
  {
    quote: "As a first-time seller, I felt supported at every step.",
    name: "Michael Johnson",
    place: "Nassau, NY",
  },
  {
    quote: "Great for investors—responsive and knowledgeable.",
    name: "Sarah Rodriguez",
    place: "Suffolk, NY",
  },
];

export default function Testimonial() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="relative"
      style={{ ["--ink"]: "#0F172A" } as React.CSSProperties}
    >
      <div className="mx-auto w-full max-w-7xl px-6 md:px-8 pb-14">
        <h3
          id="testimonials-heading"
          className="text-lg font-semibold text-[color:var(--ink)]"
        >
          What clients say
        </h3>
        <p className="mt-1 text-sm text-[color:var(--ink)]/70">
          Any Property. Any Condition. Get the right buyer for your home.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="rounded-2xl border border-[#0F172A1A] bg-white p-5 shadow-sm"
            >
              <div
                className="flex items-center gap-1"
                aria-label="5 out of 5 stars"
              >
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-current text-amber-400"
                  />
                ))}
              </div>
              <blockquote className="mt-2 text-[13.5px] leading-6 text-[color:var(--ink)]/85">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-3 text-[12.5px] text-[color:var(--ink)]/70">
                <span className="font-medium text-[color:var(--ink)]">
                  {t.name}
                </span>{" "}
                — {t.place}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
