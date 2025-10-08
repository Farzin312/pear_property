"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { Button } from "./Button";
import clsx from "clsx";

type ModalProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
    variant?: "primary" | "accent" | "neutral";
  };
  layout?: "default" | "compact";
  showDismiss?: boolean;
  dismissLabel?: string;
  onBackdropClose?: boolean;
  className?: string;
  /** 'dim' (default) adds a dark overlay; 'none' = no overlay */
  backdrop?: "dim" | "none";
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
  backdrop = "dim",
}: ModalProps) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const shouldShowDismiss =
    typeof showDismiss === "boolean" ? showDismiss : layout === "default";

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && onOpenChange(false);
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open || !mounted) return null;

  const panel = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
      className="fixed inset-0 z-[1000] grid place-items-center p-4"
      onClick={() => onBackdropClose && onOpenChange(false)}
    >
      {/* Backdrop (optional) */}
      {backdrop === "dim" && (
        <div className="absolute inset-0 bg-black/40" aria-hidden="true" />
      )}

      {/* Panel */}
      <div
        className={clsx(
          "relative w-full max-w-sm rounded-2xl border border-[#0F172A14] bg-white shadow-xl",
          "px-5 py-5 sm:px-6 sm:py-6",
          "focus-within:ring-2 focus-within:ring-[#73981D33]",
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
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

        {children && (
          <div className="text-sm text-[#0F172A]/85">{children}</div>
        )}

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

  return createPortal(panel, document.body);
}
