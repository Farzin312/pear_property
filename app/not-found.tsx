import UsefulLinks from "@/components/reusable/UsefulLinks";

export default function NotFound() {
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
          aria-labelledby="nf-title"
        >
          <h1
            id="nf-title"
            className="text-2xl font-semibold text-[var(--ink)]"
          >
            Page not found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            The page you’re looking for doesn’t exist. Try one of the quick
            links below to continue your real estate search.
          </p>
        </section>

        {/* Helpful navigation */}
        <UsefulLinks
          market="New York, NY"
          title="Popular Destinations"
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
