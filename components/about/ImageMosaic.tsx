// components/about/ImageMosaic.tsx
import Image from "next/image";

/** People + property visuals; subtle tilt; brand glow; local assets for reliability */
export function ImageMosaic() {
  const photos = [
    {
      src: "/images/about/keys.jpg",
      alt: "Happy couple receiving house keys",
      rotate: "-rotate-2",
      pos: "50% 40%",
    },
    {
      src: "/images/about/closing.jpg",
      alt: "Handshake at closing table",
      rotate: "rotate-1",
      pos: "50% 50%",
    },
    {
      src: "/images/about/exterior.jpg",
      alt: "Townhouse exterior at sunset",
      rotate: "-rotate-1",
      pos: "50% 50%",
    },
    {
      src: "/images/about/kitchen.jpg",
      alt: "Modern kitchen with island",
      rotate: "rotate-2",
      pos: "50% 50%",
    },
    {
      src: "/images/about/patio.jpg",
      alt: "Cozy patio with string lights",
      rotate: "-rotate-1",
      pos: "50% 60%",
    },
  ];

  return (
    <div
      className="
        relative -mx-1
        grid grid-cols-2 gap-3
        sm:grid-cols-3 sm:gap-4 sm:mx-0
      "
    >
      {photos.map((p, i) => (
        <div
          key={i}
          className={`relative ${p.rotate} ${
            i === 0 ? "col-span-2 row-span-2" : "col-span-1"
          } rounded-2xl`}
          style={{ filter: "drop-shadow(0 6px 24px rgba(15,23,42,0.12))" }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2 -z-10 rounded-3xl opacity-90"
            style={{
              background:
                "radial-gradient(70% 60% at 20% 0%, rgba(115,152,29,0.10), transparent 60%), radial-gradient(50% 45% at 100% 100%, rgba(217,121,19,0.10), transparent 60%)",
            }}
          />
          <div
            className="
              relative overflow-hidden rounded-2xl border border-slate-200 bg-white
              p-4 sm:p-6 md:p-8 lg:p-10
            "
          >
            <Image
              src={p.src}
              alt={p.alt}
              width={800}
              height={400}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 520px"
              className="h-full w-full object-cover"
              style={{ objectPosition: p.pos }}
              priority={i < 2}
              unoptimized
            />
          </div>
        </div>
      ))}
    </div>
  );
}
