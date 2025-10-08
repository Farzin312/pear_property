import Link from "next/link";
import Logo from "@/components/reusable/Logo";
import FooterSubscribeClient from "@/components/footer/FooterSubscribeClient";
import FooterLegalClient from "@/components/footer/FooterLegalClient";
import FooterPrivacyInlineClient from "@/components/footer/FooterPrivacyInlineClient";
import React from "react";

export default function Footer() {
  // Organization JSON-LD for SEO
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Pear Property",
    url: "https://pearproperty.example", // TODO: update to real domain
    logo: "/logo.png",
    sameAs: [
      "https://twitter.com/yourbrand",
      "https://www.linkedin.com/company/yourbrand",
      "https://www.instagram.com/yourbrand",
    ],
  };

  return (
    <footer
      className="w-full border-t border-slate-200 bg-white assemble-child"
      style={
        {
          "--primary": "#73981D",
          "--accent": "#D97913",
          "--ink": "#0F172A",
          "--sub": "#475569",
        } as React.CSSProperties
      }
      aria-labelledby="site-footer-heading"
    >
      {/* JSON-LD (SEO) */}
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-6 py-12">
        <h2 id="site-footer-heading" className="sr-only">
          Website footer
        </h2>

        {/* Top grid — centered on mobile, left-aligned on md+ */}
        <div className="grid grid-cols-1 gap-10 text-center md:grid-cols-4 md:text-left md:gap-12 justify-items-center md:justify-items-start">
          {/* Brand / blurb */}
          <div className="md:col-span-1">
            <div className="flex items-center justify-center md:justify-start">
              <Logo />
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600 max-w-prose">
              Discover properties, connect with sellers, and manage
              favorites—all in one place.
            </p>

            {/* Socials */}
            <nav className="mt-4" aria-label="Social media">
              <ul className="flex items-center justify-center gap-3 text-slate-500 md:justify-start">
                <li>
                  <Link
                    href="https://twitter.com/yourbrand"
                    className="hover:text-[var(--primary)] leading-none inline-flex items-center"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit us on X (Twitter)"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5 block"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M18.244 3H21l-6.544 7.48L22 21h-5.756l-4.5-5.684L6.6 21H3l6.98-7.977L2 3h5.756l4.112 5.2L18.244 3zm-2.016 16.2h1.32L7.86 4.8H6.54l9.688 14.4z" />
                    </svg>
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://www.linkedin.com/company/yourbrand"
                    className="hover:text-[var(--primary)] leading-none inline-flex items-center"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit us on LinkedIn"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5 block"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M4.983 3.5C4.983 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.483 1.12 2.483 2.5zM.3 8h4.4V24H.3V8zM8.8 8h4.216v2.185h.058c.587-1.112 2.022-2.285 4.162-2.285C21.94 7.9 24 10.047 24 14.152V24h-4.4v-8.683c0-2.071-.741-3.486-2.595-3.486-1.416 0-2.26.953-2.63 1.873-.136.333-.17.8-.17 1.269V24H9.8s.058-13.569 0-14.97H8.8V8z" />
                    </svg>
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://www.instagram.com/yourbrand"
                    className="hover:text-[var(--primary)] leading-none inline-flex items-center"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit us on Instagram"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5 block"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm0 2a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM19 6.75a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z" />
                    </svg>
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Explore */}
          <nav aria-label="Explore">
            <h3 className="text-sm font-semibold text-slate-900">Explore</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>
                <Link
                  href="/properties"
                  className="hover:text-[var(--primary)]"
                >
                  Browse Properties
                </Link>
              </li>
              <li>
                <Link
                  href="/properties"
                  className="hover:text-[var(--primary)]"
                >
                  Neighborhoods
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--primary)]">
                  Your Favorites
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--primary)]">
                  List a Property
                </Link>
              </li>
            </ul>
          </nav>

          {/* Company */}
          <nav aria-label="Company">
            <h3 className="text-sm font-semibold text-slate-900">Company</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/aboutus" className="hover:text-[var(--primary)]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--primary)]">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[var(--primary)]">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/properties"
                  className="hover:text-[var(--primary)]"
                >
                  Properties
                </Link>
              </li>
            </ul>
          </nav>

          {/* Newsletter */}
          <div aria-label="Newsletter sign-up" className="w-full max-w-md">
            <h3 className="text-sm font-semibold text-slate-900">
              Stay in the loop
            </h3>
            <p className="mt-4 text-sm text-slate-600">
              Get the latest listings and market insights.
            </p>

            <FooterSubscribeClient />

            <p className="mt-2 text-[12px] text-slate-500">
              By subscribing, you agree to our{" "}
              {/* client island renders an interactive modal trigger */}
              <FooterPrivacyInlineClient />.
            </p>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-sm text-slate-500 md:flex-row">
          <p className="text-center md:text-left">
            © {new Date().getFullYear()} Property Pear. All rights reserved.
          </p>

          {/* Terms / Privacy modal triggers (no new pages) */}
          <FooterLegalClient />
        </div>
      </div>
    </footer>
  );
}
