"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/reusable/Button";

export function LoginForm({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      // keep original redirect target
      router.push("/protected");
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
        aria-labelledby="login-title"
        style={
          {
            "--primary": "#73981D",
            "--accent": "#D97913",
          } as React.CSSProperties
        }
      >
        <h1 id="login-title" className="text-2xl font-semibold text-slate-900">
          Login
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter your email and password to access your account.
        </p>

        <form onSubmit={handleLogin} className="mt-4" noValidate>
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
                autoComplete="email"
                placeholder="user@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner outline-none focus:ring-2 focus:ring-[rgba(115,152,29,0.25)]"
              />
            </div>

            <div className="grid gap-2">
              <div className="flex items-center">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-800"
                >
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="ml-auto inline-block text-sm text-[var(--accent)] underline-offset-4 hover:underline"
                >
                  Forgot your password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              disabled={isLoading || !email || !password}
              isLoading={isLoading}
            >
              Login
            </Button>
          </div>

          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/sign-up"
              className="text-[#D97913] underline underline-offset-4"
            >
              Sign up
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}
