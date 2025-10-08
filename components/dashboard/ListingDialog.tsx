"use client";

import * as React from "react";
import { createPortal } from "react-dom";

type ListingDialogProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description?: string;
  /** max width breakpoint */
  size?: "lg" | "xl" | "2xl" | "3xl";
  children: React.ReactNode;
};

const sizeCls: Record<NonNullable<ListingDialogProps["size"]>, string> = {
  lg: "max-w-screen-md",
  xl: "max-w-screen-lg",
  "2xl": "max-w-screen-xl",
  "3xl": "max-w-screen-2xl",
};

export default function ListingDialog({
  open,
  onOpenChange,
  title,
  description,
  size = "3xl",
  children,
}: ListingDialogProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onOpenChange(false);
    }
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!mounted || !open) return null;

  const body = (
    <div
      aria-modal="true"
      role="dialog"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      {/* overlay */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px]" />

      {/* content */}
      <div
        className={[
          "relative z-[101] w-[min(100vw-24px,1400px)] rounded-2xl bg-white shadow-2xl",
          sizeCls[size],
        ].join(" ")}
      >
        <header className="sticky top-0 z-[1] flex items-start justify-between gap-3 rounded-t-2xl border-b border-black/10 bg-white/95 p-4 backdrop-blur">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-sm text-[#475569]">{description}</p>
            ) : null}
          </div>
          <button
            aria-label="Close"
            onClick={() => onOpenChange(false)}
            className="rounded-lg p-2 text-[#0F172A] hover:bg-black/5"
          >
            ✕
          </button>
        </header>

        {/* scrollable body; allow rings to render (no clipping) */}
        <div className="max-h-[85svh] overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );

  return createPortal(body, document.body);
}
