import Link from "next/link";
import Logo from "@/components/reusable/Logo";

export default function Footer() {
  // Organization JSON-LD for SEO
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Pear Property",
    url: "https://pearproperty.example", // set to your real domain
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
                    className="hover:text-[var(--primary)]"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit us on X"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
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
                    className="hover:text-[var(--primary)]"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit us on LinkedIn"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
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
                    className="hover:text-[var(--primary)]"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Visit us on Instagram"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.35 3.608 1.326.975.976 1.264 2.243 1.326 3.61.058 1.265.07 1.645.07 4.85s-.012 3.584-.07 4.85c-.062 1.366-.35 2.633-1.326 3.608-.975.975-2.242 1.264-3.608 1.326-1.265.058-1.645.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.062-2.633-.35-3.608-1.326-.975-.975-1.264-2.242-1.326-3.608C2.175 15.647 2.163 15.267 2.163 12s.012-3.584.07-4.85c.062-1.366.35-2.633 1.326-3.608C4.534 2.583 5.801 2.295 7.167 2.233 8.433 2.175 8.813 2.163 12 2.163zm0 1.622c-3.144 0-3.513.012-4.746.07-1.02.047-1.575.216-1.943.362-.489.19-.84.417-1.21.787-.37.37-.598.72-.787 1.21-.146.368-.315.923-.362 1.943-.058 1.233-.07 1.602-.07 4.746s.012 3.513.07 4.746c.047 1.02.216 1.575.362 1.943.19.489.417.84.787 1.21.37.37.72.598 1.21.787.368.146.923.315 1.943.362 1.233.058 1.602.07 4.746.07s3.513-.012 4.746-.07z" />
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
                <Link href="/areas" className="hover:text-[var(--primary)]">
                  Neighborhoods
                </Link>
              </li>
              <li>
                <Link href="/favorites" className="hover:text-[var(--primary)]">
                  Your Favorites
                </Link>
              </li>
              <li>
                <Link href="/sell" className="hover:text-[var(--primary)]">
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
                <Link href="/dashhaord" className="hover:text-[var(--primary)]">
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

            <form
              method="post"
              action="/newsletter"
              className="mt-4 flex w-full flex-col items-stretch gap-2 sm:flex-row"
            >
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                name="email"
                type="email"
                required
                placeholder="Info@propertypear.com"
                className="w-full rounded-[8px] border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner outline-none focus:ring-2 focus:ring-[rgba(115,152,29,0.25)]"
              />
              <input type="hidden" name="source" value="footer" />
              <button
                type="submit"
                className="rounded-[8px] bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-95 sm:shrink-0"
              >
                Subscribe
              </button>
            </form>

            <p className="mt-2 text-[12px] text-slate-500">
              By subscribing, you agree to our{" "}
              <Link
                href="/privacy"
                className="underline underline-offset-2 hover:text-[var(--primary)]"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-sm text-slate-500 md:flex-row">
          <p className="text-center md:text-left">
            © {new Date().getFullYear()} Property Pear. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-[var(--primary)]">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-[var(--primary)]">
              Privacy
            </Link>
            <Link href="/sitemap" className="hover:text-[var(--primary)]">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
