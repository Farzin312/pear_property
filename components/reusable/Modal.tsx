"use client";

import * as React from "react";
import { Button } from "./Button";

type ModalProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title?: string;
  children: React.ReactNode;
  /** Optional primary action */
  action?: {
    label: string;
    onClick: () => void;
    variant?: "primary" | "accent" | "neutral";
  };
  /** Optional secondary dismiss label */
  dismissLabel?: string;
};

export default function Modal({
  open,
  onOpenChange,
  title,
  children,
  action,
  dismissLabel = "Close",
}: ModalProps) {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && onOpenChange(false);
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[1000] grid place-items-center p-4"
      onClick={() => onOpenChange(false)}
    >
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
      {/* panel */}
      <div
        className="relative w-full max-w-md rounded-2xl border border-[#0F172A14] bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <h3 className="mb-2 text-lg font-semibold text-[#0F172A]">{title}</h3>
        )}
        <div className="text-[#0F172A]/80">{children}</div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="neutral" onClick={() => onOpenChange(false)}>
            {dismissLabel}
          </Button>
          {action && (
            <Button
              variant={action.variant ?? "primary"}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
