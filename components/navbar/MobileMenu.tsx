// app/components/navbar/MobileMenu.tsx
"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import MobileNavLogo from "@/components/reusable/MobileNavLogo";
import type { NavItem } from "./DesktopPrimaryNav";
import LogoutAction from "@/components/auth/LogoutAction";
import { createClient as createSupabaseClient } from "@/lib/supabase/client";

export default function MobileMenu({
  items,
  loggedIn, // server-provided initial value
}: Readonly<{ items: NavItem[]; loggedIn: boolean }>) {
  const supabase = useMemo(() => createSupabaseClient(), []);
  const [authLoggedIn, setAuthLoggedIn] = useState<boolean>(loggedIn);
  const [ready, setReady] = useState(false);

  // Keep auth state live & in sync with Supabase
  useEffect(() => {
    let mounted = true;

    // pick up current session on hydration (handles redirects back from auth)
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setAuthLoggedIn(!!data.session?.user);
      setReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      setAuthLoggedIn(!!session?.user);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!(open || closing)) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [open, closing]);

  const requestClose = useCallback(() => {
    if (!open || closing) return;
    setClosing(true);
  }, [open, closing]);

  useEffect(() => {
    if (!open || closing) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && requestClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closing, requestClose]);

  const handleAnimEnd = () => {
    if (!closing) return;
    setClosing(false);
    setOpen(false);
  };

  const portalReady = typeof document !== "undefined";
  const isMounted = portalReady && (open || closing);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => (open ? requestClose() : setOpen(true))}
        data-mobile-trigger
        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-700" aria-hidden>
          <path
            d="M3 6h18M3 12h18M3 18h18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {isMounted &&
        createPortal(
          <div
            className="mobile-menu-overlay mobile-menu-anim"
            data-state={closing ? "closing" : "open"}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            onAnimationEnd={handleAnimEnd}
          >
            <div className="mobile-menu-surface flex min-h-full flex-col">
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-6 pb-5 border-b border-slate-200">
                <h2 className="text-4xl font-extrabold tracking-tight text-slate-900">
                  Menu
                </h2>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={requestClose}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-slate-200 hover:shadow-lg"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 text-slate-800"
                    aria-hidden
                  >
                    <path
                      d="M6 6l12 12M18 6L6 18"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              {/* Links */}
              <div className="flex-1 flex flex-col">
                <nav aria-label="Mobile primary" className="px-4 sm:px-6">
                  <ul className="mt-2 space-y-2">
                    {items.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={requestClose}
                          className="group flex items-center justify-between rounded-2xl px-5 py-5 text-[19px] font-semibold text-slate-900 hover:bg-slate-50 hover:ring-1 hover:ring-slate-200"
                        >
                          <span className="tracking-tight">{item.label}</span>
                          <svg
                            viewBox="0 0 24 24"
                            className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-0.5"
                            aria-hidden
                          >
                            <path
                              d="M9 6l6 6-6 6"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              fill="none"
                            />
                          </svg>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>

                {/* Slogan + Logo */}
                <div className="grow grid place-items-center px-6">
                  <div className="text-center max-w-sm">
                    <p className="leading-7">
                      <span className="block text-sm uppercase tracking-[0.18em] text-slate-500">
                        Property Pear
                      </span>
                      <span className="mt-1 block text-2xl font-extrabold tracking-tight text-slate-900">
                        Connecting buyers and sellers directly{" "}
                        <span className="text-[color:var(--primary)]">no</span>{" "}
                        <span className="text-[color:var(--accent)]">
                          middlemen
                        </span>
                      </span>
                    </p>
                    <div className="mt-6 flex justify-center">
                      <MobileNavLogo />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="px-6 pb-7 pt-5">
                  {/* Render server state until ready to avoid flicker on first paint */}
                  {(!ready ? loggedIn : authLoggedIn) ? (
                    <LogoutAction
                      label="Logout"
                      variant="dark"
                      size="md"
                      fullWidth
                      redirectTo="/"
                      className="shadow-sm"
                    />
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <Link
                        href="/auth/login"
                        onClick={requestClose}
                        className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-95"
                        style={{ backgroundColor: "var(--primary)" }}
                      >
                        Login
                      </Link>
                      <Link
                        href="/auth/sign-up"
                        onClick={requestClose}
                        className="inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-95"
                        style={{ backgroundColor: "var(--accent)" }}
                      >
                        Sign Up
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
