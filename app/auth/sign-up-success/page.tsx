export default function Page() {
  return (
    <main
      className="flex min-h-svh w-full items-center justify-center p-6 md:p-10"
      style={
        {
          "--primary": "#73981D",
          "--accent": "#D97913",
        } as React.CSSProperties
      }
    >
      <div className="w-full max-w-sm">
        <section
          className="rounded-2xl border border-black/5 bg-white/90 p-6 shadow-sm backdrop-blur"
          aria-labelledby="signup-success-title"
        >
          <h1
            id="signup-success-title"
            className="text-2xl font-semibold text-slate-900"
          >
            Thank you for signing up!
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Check your email to confirm your account.
          </p>
          <p className="mt-3 text-sm text-slate-600">
            You&apos;ve successfully created an account. Please check your email
            to confirm before signing in.
          </p>
        </section>
      </div>
    </main>
  );
}
