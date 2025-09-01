"use client";

import * as React from "react";
import { Button } from "./Button";
import clsx from "clsx";

type ModalProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title?: string;
  description?: string;
  /** Main content (can be a short sentence; keep it brief) */
  children?: React.ReactNode;

  /** Primary action (single CTA in compact mode) */
  action?: {
    label: string;
    onClick: () => void;
    variant?: "primary" | "accent" | "neutral";
  };

  /** Footer layout */
  layout?: "default" | "compact";

  /** Show the neutral dismiss button */
  showDismiss?: boolean;

  /** Dismiss button label (when shown) */
  dismissLabel?: string;

  /** Allow closing by clicking the backdrop (default true) */
  onBackdropClose?: boolean;

  /** Custom className for panel if needed */
  className?: string;
};

export default function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  action,
  layout = "compact",
  showDismiss,
  dismissLabel = "Close",
  onBackdropClose = true,
  className,
}: ModalProps) {
  // sensible defaults: compact → no dismiss button, default → has dismiss
  const shouldShowDismiss =
    typeof showDismiss === "boolean"
      ? showDismiss
      : layout === "default"
      ? true
      : false;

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
      aria-labelledby={title ? "modal-title" : undefined}
      className="fixed inset-0 z-[1000] grid place-items-center p-4"
      onClick={() => onBackdropClose && onOpenChange(false)}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

      {/* Panel */}
      <div
        className={clsx(
          "relative w-full max-w-sm rounded-2xl border border-[#0F172A14] bg-white shadow-xl",
          "px-5 py-5 sm:px-6 sm:py-6",
          // subtle brand glow ring on focusable descendants
          "focus-within:ring-2 focus-within:ring-[#73981D33]",
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        {(title || description) && (
          <div className="mb-3">
            {title && (
              <h3
                id="modal-title"
                className="text-base sm:text-lg font-semibold text-[#0F172A]"
              >
                {title}
              </h3>
            )}
            {description && (
              <p className="mt-1 text-sm text-[#475569]">{description}</p>
            )}
          </div>
        )}

        {/* Body (keep concise) */}
        {children && (
          <div className="text-sm text-[#0F172A]/85">{children}</div>
        )}

        {/* Footer */}
        <div
          className={clsx(
            "mt-4 flex gap-2",
            layout === "compact" ? "flex-col" : "flex-row justify-end"
          )}
        >
          {layout === "default" && shouldShowDismiss && (
            <Button variant="neutral" onClick={() => onOpenChange(false)}>
              {dismissLabel}
            </Button>
          )}

          {action && (
            <Button
              variant={action.variant ?? "primary"}
              className={clsx(layout === "compact" && "w-full")}
              onClick={action.onClick}
            >
              {action.label}
            </Button>
          )}

          {/* Compact layout: optionally show a small link-like dismiss under CTA */}
          {layout === "compact" && shouldShowDismiss && (
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="mx-auto mt-1 text-xs text-[#475569] underline underline-offset-2 hover:text-[#0F172A]"
              aria-label={dismissLabel}
            >
              {dismissLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
