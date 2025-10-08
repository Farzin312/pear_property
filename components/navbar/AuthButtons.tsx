// components/layout/navbar/AuthButtons.tsx (CLIENT — tiny, reactive)
"use client";

import * as React from "react";
import Link from "next/link";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";
import LogoutAction from "@/components/auth/LogoutAction";

export default function AuthButtons({
  initialLoggedIn,
}: {
  initialLoggedIn: boolean;
}) {
  const supabase = React.useMemo(() => createSupabaseClient(), []);
  const [loggedIn, setLoggedIn] = React.useState(initialLoggedIn);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;

    // Ensure we pick up any session that existed before hydration
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setLoggedIn(!!data.session?.user);
      setReady(true);
    });

    // React to login/logout immediately
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session?.user);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  if (!ready && initialLoggedIn === false) {
    // Optional: avoid flicker by rendering the server state until ready
    return (
      <>
        <Link
          href="/auth/login"
          className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
          style={{ backgroundColor: "var(--primary)" }}
        >
          Login
        </Link>
        <Link
          href="/auth/sign-up"
          className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
          style={{ backgroundColor: "var(--accent)" }}
        >
          Get Started
        </Link>
      </>
    );
  }

  return loggedIn ? (
    <LogoutAction label="Logout" variant="dark" size="md" redirectTo="/" />
  ) : (
    <>
      <Link
        href="/auth/login"
        className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
        style={{ backgroundColor: "var(--primary)" }}
      >
        Login
      </Link>
      <Link
        href="/auth/sign-up"
        className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-95"
        style={{ backgroundColor: "var(--accent)" }}
      >
        Get Started
      </Link>
    </>
  );
}
