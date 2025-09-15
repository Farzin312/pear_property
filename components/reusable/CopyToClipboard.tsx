// components/reusable/CopyToClipboard.tsx
"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import clsx from "clsx";

type Props = {
  value: string;
  label?: string; // aria-label / title
  className?: string; // allow styling from parent
};

export default function CopyToClipboard({
  value,
  label = "Copy",
  className,
}: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // no-op; optionally surface a toast if you have one
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label}
      title={label}
      className={clsx(
        "inline-flex h-9 items-center gap-2 rounded-lg border border-black/10 bg-white px-3 text-xs hover:bg-black/5",
        className
      )}
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
