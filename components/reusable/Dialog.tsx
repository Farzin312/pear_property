"use client";

import * as React from "react";

// Tiny class joiner (no external deps)
function cx(...parts: Array<string | undefined | null | false>) {
  return parts.filter(Boolean).join(" ");
}

// Context for open state
const DialogContext = React.createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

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
  const actualOpen = isControlled ? open : internalOpen;

  const setOpen = (val: boolean) => {
    if (!isControlled) setInternalOpen(val);
    onOpenChange?.(val);
  };

  // Close on Escape
  React.useEffect(() => {
    if (!actualOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actualOpen]);

  return (
    <DialogContext.Provider value={{ open: actualOpen, setOpen }}>
      {children}
    </DialogContext.Provider>
  );
}

export function DialogTrigger({
  asChild,
  children,
}: {
  asChild?: boolean;
  children: React.ReactElement<{ onClick?: React.MouseEventHandler }>;
}) {
  const ctx = React.useContext(DialogContext);
  if (!ctx) throw new Error("DialogTrigger must be used inside Dialog");

  const handleClick: React.MouseEventHandler = (e) => {
    // preserve child's own onClick if present
    if (
      React.isValidElement(children) &&
      typeof children.props?.onClick === "function"
    ) {
      children.props.onClick(e);
    }
    if (!e.defaultPrevented) {
      ctx.setOpen(true);
    }
  };

  return asChild ? (
    React.cloneElement(children, {
      onClick: handleClick,
    } as React.Attributes & { onClick?: React.MouseEventHandler })
  ) : (
    <button type="button" onClick={handleClick}>
      {children}
    </button>
  );
}

export function DialogContent({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const ctx = React.useContext(DialogContext);
  if (!ctx) throw new Error("DialogContent must be used inside Dialog");

  const panelRef = React.useRef<HTMLDivElement | null>(null);

  // Focus the panel when opened
  React.useEffect(() => {
    if (ctx.open) panelRef.current?.focus();
  }, [ctx.open]);

  // 🔒 Fallback: close if user clicks anywhere outside the panel
  React.useEffect(() => {
    if (!ctx.open) return;

    const onPointerDown = (e: PointerEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      const target = e.target as Node | null;
      if (target && !panel.contains(target)) {
        ctx.setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [ctx.open, ctx.setOpen]);

  if (!ctx.open) return null;

  const onOverlayClick = () => ctx.setOpen(false);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center backdrop-blur-sm"
      onClick={onOverlayClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        ref={panelRef}
        className={cx(
          "relative z-50 max-h-[90vh] w-[min(92vw,520px)] overflow-y-auto rounded-2xl bg-white shadow-2xl focus:outline-none",
          className
        )}
        onClick={(e) => e.stopPropagation()}
        {...props}
      >
        {children}
      </div>
    </div>
  );
}

export function DialogHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("mb-3 border-b border-[#0F172A1A] pb-3", className)}>
      {children}
    </div>
  );
}

export function DialogTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 className={cx("text-lg font-semibold text-[#0F172A]", className)}>
      {children}
    </h2>
  );
}

export function DialogDescription({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p className={cx("mt-1 text-sm text-[#0F172A]/65", className)}>
      {children}
    </p>
  );
}
