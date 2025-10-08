"use client";

import * as React from "react";
import { createPortal } from "react-dom";

function cx(...parts: Array<string | undefined | null | false>) {
  return parts.filter(Boolean).join(" ");
}

type Ctx = { open: boolean; setOpen: (v: boolean) => void };
const DialogContext = React.createContext<Ctx | null>(null);

export function Dialog({
  open,
  onOpenChange,
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = open !== undefined;
  const actualOpen = isControlled ? !!open : internalOpen;

  const setOpen = (v: boolean) => {
    if (!isControlled) setInternalOpen(v);
    onOpenChange?.(v);
  };

  // Lock body scroll while open
  React.useEffect(() => {
    if (!actualOpen) return;
    const { overflow, paddingRight } = document.body.style;
    const scrollBarW = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollBarW > 0) document.body.style.paddingRight = `${scrollBarW}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [actualOpen]);

  // ESC to close
  React.useEffect(() => {
    if (!actualOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () =>
      window.removeEventListener("keydown", onKey, { capture: true });
  }, [actualOpen]);

  return (
    <DialogContext.Provider value={{ open: actualOpen, setOpen }}>
      {children}
    </DialogContext.Provider>
  );
}

function Portal({ children }: { children: React.ReactNode }) {
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  React.useEffect(() => setNode(document.body), []);
  return node ? createPortal(children, node) : null;
}

export function DialogContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(DialogContext);
  if (!ctx?.open) return null;

  return (
    <Portal>
      {/* extremely high z-index so it beats any stacking context */}
      <div
        aria-modal="true"
        role="dialog"
        className="fixed inset-0 z-[99999] flex items-center justify-center"
      >
        {/* Overlay */}
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
          aria-hidden="true"
          onMouseDown={() => ctx.setOpen(false)}
          onClick={() => ctx.setOpen(false)}
        />
        {/* Content */}
        <div
          className={cx(
            "relative z-[100000] pointer-events-auto",
            "max-h-[90vh] w-full overflow-y-auto",
            className
          )}
          tabIndex={-1}
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </div>
    </Portal>
  );
}

export function DialogContentStable({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <DialogContent
      className={cx(
        "rounded-[24px] border border-slate-200 bg-white shadow-2xl",
        "max-h-[88vh] overflow-y-auto overscroll-contain",
        "pointer-events-auto",
        className
      )}
    >
      {children}
    </DialogContent>
  );
}

export const DialogFormSurface = DialogContentStable;
