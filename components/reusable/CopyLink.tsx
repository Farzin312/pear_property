"use client";

import * as React from "react";
import { Link as LinkIcon, Check } from "lucide-react";
import clsx from "clsx";

export default function CopyLink({
  targetId,
  label = "Copy link to this answer",
  className,
}: {
  targetId: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  async function handleCopy(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();

    const url = `${window.location.origin}${window.location.pathname}#${targetId}`;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        // Fallback (older browsers)
        const ta = document.createElement("textarea");
        ta.value = url;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      // Update the hash without forcing a page reload
      history.replaceState(null, "", `#${targetId}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // If anything fails, at least navigate to the anchor
      window.location.hash = targetId;
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border border-[#0F172A14] bg-white/80 px-2.5 py-1",
        "text-xs text-[#0F172A]/70 transition hover:bg-white",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D]",
        className
      )}
      aria-live="polite"
      aria-label={label}
      title={label}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#73981D]" aria-hidden />
      ) : (
        <LinkIcon className="h-3.5 w-3.5" aria-hidden />
      )}
      <span>{copied ? "Copied" : label}</span>
      {/* Screen-reader only confirmation */}
      <span className="sr-only">{copied ? "Link copied" : ""}</span>
    </button>
  );
}
