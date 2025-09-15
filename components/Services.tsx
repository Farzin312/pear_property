import Image from "next/image";
import Link from "next/link";
import { Section } from "./reusable/Section";
import { Button } from "./reusable/Button";
import { ShieldCheck, Users, Handshake, MapPin } from "lucide-react";

export default async function Services() {
  return (
    <Section
      id="services"
      align="center"
      title="What we do for Buyers & Sellers"
      subtitle="No realtor necessary—connect directly, faster."
      emphasis="gradient"
      emphasizeLast={3}
    >
      <div className="grid grid-cols-1 gap-6 md:px-8 sm:gap-8 lg:grid-cols-2">
        {/* Buyer */}
        <article className="group relative overflow-hidden rounded-[24px] border border-[#0F172A14] bg-white shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(60% 45% at 12% 0%, rgba(115,152,29,0.10), transparent 60%)",
            }}
          />
          <div className="relative h-56 sm:h-64">
            <Image
              src="/images/about/buyer.jpg"
              alt="Buyer discovering properties and messaging sellers"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority={false}
            />
          </div>

          <div className="p-6 sm:p-7">
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Meet Sellers, instantly
            </h3>
            <p className="mt-2 text-[15px] leading-7 text-[#0F172A]/75">
              We surface properties and introduce you directly to sellers—no
              agent needed. Set your match preferences and let homes find you.
            </p>

            <ul className="mt-4 grid grid-cols-1 gap-2 text-[15px] text-[#0F172A] sm:grid-cols-2">
              <li className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#73981D]" /> Local, verified
                sellers
              </li>
              <li className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-[#73981D]" /> Direct
                conversations
              </li>
              <li className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#73981D]" /> Private &
                secure
              </li>
              <li className="inline-flex items-center gap-2">
                <Handshake className="h-4 w-4 text-[#73981D]" /> No realtor
                needed
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/buyers">
                <Button variant="primary" size="lg" className="shadow">
                  Connect Now
                </Button>
              </Link>
              <Link href="/search">
                <Button
                  variant="primary"
                  size="lg"
                  className="text-[#0F172A] hover:bg-[#0F172A0D]"
                >
                  Browse Properties
                </Button>
              </Link>
            </div>
          </div>
        </article>

        {/* Seller */}
        <article className="group relative overflow-hidden rounded-[24px] border border-[#0F172A14] bg-white shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(60% 45% at 88% 0%, rgba(217,121,19,0.10), transparent 60%)",
            }}
          />
          <div className="relative h-56 sm:h-64">
            <Image
              src="/images/about/seller.jpg"
              alt="Seller preparing a listing and meeting buyers"
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>

          <div className="p-6 sm:p-7">
            <h3 className="text-xl font-semibold text-[#0F172A]">
              Let buyers come to you
            </h3>
            <p className="mt-2 text-[15px] leading-7 text-[#0F172A]/75">
              We match your home with the right buyers and guide you through
              comfortable, no-pressure conversations. No agent required.
            </p>

            <ul className="mt-4 grid grid-cols-1 gap-2 text-[15px] text-[#0F172A] sm:grid-cols-2">
              <li className="inline-flex items-center gap-2">
                <Handshake className="h-4 w-4 text-[#D97913]" /> Direct buyer
                intros
              </li>
              <li className="inline-flex items-center gap-2">
                <Users className="h-4 w-4 text-[#D97913]" /> Serious, verified
                leads
              </li>
              <li className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#D97913]" /> Safe
                messaging
              </li>
              <li className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#D97913]" /> Local market focus
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/sellers">
                <Button variant="accent" size="lg" className="shadow">
                  Get Connected Today
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  variant="accent"
                  size="lg"
                  className="text-[#0F172A] hover:bg-[#0F172A0D]"
                >
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </article>
      </div>

      {/* Brand statement */}
      <div className="mt-10 md:px-8 rounded-2xl border border-[#0F172A14] bg-white/95 p-5 text-center shadow-sm">
        <p className="text-[15px] leading-7 text-[#0F172A]/75">
          <span className="font-semibold text-[#0F172A]">Property Pear</span> —
          Real Estate.
          <span className="mx-1">Any property.</span> Any condition. Get the
          right buyer for your home.
        </p>
      </div>
    </Section>
  );
}
