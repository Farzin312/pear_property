"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/reusable/Button";

export function ForgotPasswordForm({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      });
      if (error) throw error;
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={["flex flex-col gap-6", className].join(" ")} {...props}>
      <section
        className="rounded-2xl border border-black/5 bg-white/90 p-6 shadow-sm backdrop-blur"
        aria-labelledby="fp-title"
      >
        {success ? (
          <>
            <h1 id="fp-title" className="text-2xl font-semibold text-slate-900">
              Check Your Email
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Password reset instructions sent.
            </p>
            <p className="mt-3 text-sm text-slate-600" aria-live="polite">
              If you registered using your email and password, you will receive
              a password reset email shortly.
            </p>
            <p className="mt-3 text-sm text-slate-600">
              Didn’t get it? Check spam or{" "}
              <button
                type="button"
                className="underline underline-offset-4 text-[#D97913]"
                onClick={() => setSuccess(false)}
              >
                try again
              </button>
              .
            </p>
          </>
        ) : (
          <>
            <h1 id="fp-title" className="text-2xl font-semibold text-slate-900">
              Reset Your Password
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Type in your email and we&apos;ll send you a link to reset your
              password.
            </p>

            <form onSubmit={handleForgotPassword} noValidate className="mt-4">
              <div className="grid gap-6">
                <div className="grid gap-2">
                  <label
                    htmlFor="email"
                    className="text-sm font-medium text-slate-800"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={!!error}
                    aria-describedby={error ? "reset-error" : undefined}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner outline-none focus:ring-2 focus:ring-[rgba(115,152,29,0.25)]"
                  />
                </div>

                {error && (
                  <p
                    id="reset-error"
                    className="text-sm text-red-600"
                    aria-live="assertive"
                  >
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full"
                  disabled={isLoading || !email}
                  isLoading={isLoading}
                >
                  Send reset email
                </Button>
              </div>

              <div className="mt-4 text-center text-sm">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="underline underline-offset-4 text-[#D97913]"
                >
                  Login
                </Link>
              </div>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
