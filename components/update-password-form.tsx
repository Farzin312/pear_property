"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/reusable/Button";

export function UpdatePasswordForm({
  className = "",
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      // after password reset, send user to an authenticated route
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
        aria-labelledby="reset-password-title"
      >
        <h1
          id="reset-password-title"
          className="text-2xl font-semibold text-slate-900"
        >
          Reset Your Password
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Please enter your new password below.
        </p>

        <form onSubmit={handleUpdatePassword} className="mt-4" noValidate>
          <div className="flex flex-col gap-6">
            <div className="grid gap-2">
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-800"
              >
                New password
              </label>
              <input
                id="password"
                type="password"
                placeholder="New password"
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
              disabled={isLoading || !password}
              isLoading={isLoading}
            >
              Save new password
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
