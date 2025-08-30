"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/reusable/Button";

export function SignUpForm({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    if (password !== repeatPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // keep original redirect target
          emailRedirectTo: `${window.location.origin}/protected`,
        },
      });
      if (error) throw error;
      router.push("/auth/sign-up-success");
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
        aria-labelledby="signup-title"
        style={
          {
            "--primary": "#73981D",
            "--accent": "#D97913",
          } as React.CSSProperties
        }
      >
        <h1 id="signup-title" className="text-2xl font-semibold text-slate-900">
          Sign up
        </h1>
        <p className="mt-1 text-sm text-slate-600">Create a new account.</p>

        <form onSubmit={handleSignUp} className="mt-4" noValidate>
          <div className="flex flex-col gap-6">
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
                placeholder="user@example.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner outline-none focus:ring-2 focus:ring-[rgba(115,152,29,0.25)]"
              />
            </div>

            <div className="grid gap-2">
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-800"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner outline-none focus:ring-2 focus:ring-[rgba(115,152,29,0.25)]"
              />
            </div>

            <div className="grid gap-2">
              <label
                htmlFor="repeat-password"
                className="text-sm font-medium text-slate-800"
              >
                Repeat Password
              </label>
              <input
                id="repeat-password"
                type="password"
                required
                value={repeatPassword}
                onChange={(e) => setRepeatPassword(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner outline-none focus:ring-2 focus:ring-[rgba(115,152,29,0.25)]"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600" aria-live="assertive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full"
              disabled={isLoading || !email || !password || !repeatPassword}
              isLoading={isLoading}
            >
              Sign up
            </Button>
          </div>

          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="text-[#D97913] underline underline-offset-4"
            >
              Login
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}
