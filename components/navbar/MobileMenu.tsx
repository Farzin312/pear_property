"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import type { NavItem } from "./DesktopPrimaryNav";

export default function MobileMenu({
  items,
  loggedIn,
}: {
  items: NavItem[];
  loggedIn: boolean;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // close on escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // close when clicking outside
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!panelRef.current) return;
      if (open && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white shadow-sm transition hover:bg-slate-50"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-slate-700" aria-hidden>
          {open ? (
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M3 6h18M3 12h18M3 18h18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
        </svg>
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-[60] bg-black/25"
          aria-hidden
          onClick={() => setOpen(false)}
        />
      )}

      {/* Panel */}
      <div
        ref={panelRef}
        className={`fixed right-3 top-3 z-[70] w-[86vw] max-w-sm origin-top-right rounded-2xl border border-slate-200 bg-white p-4 shadow-xl transition
        ${
          open
            ? "scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        }`}
        role="dialog"
        aria-modal="true"
      >
        <nav aria-label="Mobile">
          <ul className="divide-y divide-slate-100">
            {items.map((item) => (
              <li key={item.href} className="py-2">
                <Link
                  href={item.href}
                  className="block rounded-lg px-3 py-2 text-[15px] font-semibold text-slate-800 hover:bg-slate-50"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Auth actions */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {!loggedIn ? (
            <>
              <Link
                href="/auth/login"
                className="inline-flex items-center justify-center rounded-full bg-[#73981D] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-95"
                onClick={() => setOpen(false)}
              >
                Login
              </Link>
              <Link
                href="/auth/sign-up"
                className="inline-flex items-center justify-center rounded-full bg-[#D97913] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-95"
                onClick={() => setOpen(false)}
              >
                Sign Up
              </Link>
            </>
          ) : (
            <Link
              href="/auth/logout" /* optional route that triggers logout or renders your LogoutButton */
              className="col-span-2 inline-flex items-center justify-center rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-95"
              onClick={() => setOpen(false)}
            >
              Logout
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
