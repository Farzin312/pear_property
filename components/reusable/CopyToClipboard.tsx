"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import clsx from "clsx";

type RenderChildren = React.ReactNode | ((copied: boolean) => React.ReactNode);

type Props = {
  /** The string to copy to the clipboard */
  value: string;
  /** aria-label / title for accessibility */
  label?: string;
  /** Optional custom content. If a function, receives the `copied` state. */
  children?: RenderChildren;
  /** Additional classNames for the button root */
  className?: string;
};

/**
 * Reusable copy-to-clipboard button.
 * - Default UI (icon + "Copy"/"Copied") if no children are provided
 * - If `children` is a function, it receives `(copied)` to let you render custom UI
 */
export default function CopyToClipboard({
  value,
  label = "Copy",
  children,
  className,
}: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // no-op; optionally show a toast
    }
  }

  const rendered = typeof children === "function" ? children(copied) : children;

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label}
      title={label}
      className={clsx(
        "inline-flex h-9 items-center gap-2 rounded-lg border border-black/10 bg-white px-3 text-xs hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-pear-500/30",
        className
      )}
    >
      {rendered ?? (
        <>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Copied" : "Copy"}
        </>
      )}
    </button>
  );
}
