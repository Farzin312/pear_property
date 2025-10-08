// components/ui/Modal.tsx
"use client";

import * as React from "react";
import { createPortal } from "react-dom";

type ModalKind = "confirm" | "notice";
type NoticeTone = "success" | "error" | "info";

export interface ModalProps {
  open: boolean;
  onOpenChange: (next: boolean) => void;

  kind?: ModalKind; // default: "confirm"
  tone?: NoticeTone; // for notices (default: "info")

  title: string;
  description?: string;

  // Confirm-only
  confirmLabel?: string; // default: "Yes"
  cancelLabel?: string; // default: "No"
  onConfirm?: () => void;
  onCancel?: () => void;

  // Optional busy state
  loading?: boolean;

  children?: React.ReactNode;
}

const toneRing: Record<NoticeTone, string> = {
  success: "ring-[#22c55e]/30",
  error: "ring-[#ef4444]/30",
  info: "ring-[#3b82f6]/30",
};

export default function Modal({
  open,
  onOpenChange,
  kind = "confirm",
  tone = "info",
  title,
  description,
  confirmLabel = "Yes",
  cancelLabel = "No",
  onConfirm,
  onCancel,
  loading = false,
  children,
}: ModalProps) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  if (!mounted || !open) return null;

  const onOverlayClick: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (e.target === e.currentTarget && !loading) onOpenChange(false);
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6"
      onMouseDown={onOverlayClick}
    >
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Content */}
      <div
        className={[
          "relative z-[1001] w-full max-w-md rounded-2xl bg-white shadow-2xl ring-1 ring-black/10",
          kind === "notice" ? toneRing[tone] : "",
        ].join(" ")}
      >
        <div className="p-4">
          <h2 className="text-lg font-semibold text-[#0F172A]">{title}</h2>
          {description ? (
            <p className="mt-1 text-sm text-[#475569]">{description}</p>
          ) : null}

          {/* Body (optional) */}
          {children ? <div className="mt-3">{children}</div> : null}

          {/* Footer */}
          <div className="mt-4 flex items-center justify-end gap-2">
            {kind === "confirm" ? (
              <>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    onCancel?.();
                    onOpenChange(false);
                  }}
                  className="rounded-xl px-4 py-2 text-sm text-[#0F172A] ring-1 ring-black/10 hover:bg-black/5 disabled:opacity-60"
                >
                  {cancelLabel}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    onConfirm?.();
                  }}
                  className="rounded-xl bg-[#73981D] px-4 py-2 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-60"
                >
                  {confirmLabel}
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={() => onOpenChange(false)}
                className="rounded-xl bg-[#73981D] px-4 py-2 text-sm font-semibold text-white hover:brightness-95 disabled:opacity-60"
              >
                OK
              </button>
            )}
          </div>
        </div>

        {/* Centered spinner */}
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/60">
            <div
              className="h-6 w-6 animate-spin rounded-full border-2 border-black/20 border-t-[#73981D]"
              aria-label="Loading"
            />
          </div>
        ) : null}
      </div>
    </div>,
    document.body
  );
}
