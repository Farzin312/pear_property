import type { Metadata } from "next";
import UsefulLinks from "@/components/reusable/UsefulLinks";

export const metadata: Metadata = {
  title: "Something went wrong | Pear Property",
  description:
    "An error occurred while processing your request. Use these quick links to continue browsing properties.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/auth/error" },
  openGraph: {
    title: "Error | Pear Property",
    description: "We hit a snag. Continue exploring properties and resources.",
    url: "/auth/error",
    type: "website",
  },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main
      className="flex min-h-svh w-full items-center justify-center p-6 md:p-10"
      style={
        {
          "--primary": "#73981D", // pear green
          "--accent": "#D97913", // pear orange
          "--ink": "#0F172A",
          "--sub": "#475569",
        } as React.CSSProperties
      }
    >
      <div className="w-full max-w-3xl space-y-8">
        {/* Panel */}
        <section
          className="rounded-2xl border border-black/5 bg-white/90 p-6 shadow-sm backdrop-blur"
          aria-labelledby="error-title"
        >
          <h1
            id="error-title"
            className="text-2xl font-semibold text-[var(--ink)]"
          >
            Sorry, something went wrong.
          </h1>

          {params?.error ? (
            <p className="mt-2 text-sm text-slate-600" aria-live="polite">
              Code error: {params.error}
            </p>
          ) : (
            <p className="mt-2 text-sm text-slate-600">
              An unspecified error occurred.
            </p>
          )}

          <p className="mt-3 text-sm text-slate-600">
            You can keep browsing below or{" "}
            <a
              href="/contact"
              className="underline underline-offset-4"
              style={{ color: "var(--accent)" }}
            >
              contact our team
            </a>
            .
          </p>
        </section>

        {/* Helpful site navigation */}
        <UsefulLinks
          market="New York, NY"
          title="Keep Exploring"
          brand={{
            bg: "#ffffff",
            surface: "#ffffff",
            primary: "#73981D",
            accent: "#D97913",
            ink: "#0F172A",
            subtext: "#475569",
            ring: "#73981D",
          }}
        />
      </div>
    </main>
  );
}
