"use client";

import { useState } from "react";

export default function ShareCard() {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : "";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  }

  return (
    <div className="rounded-2xl border border-[#0F172A14] bg-white p-5">
      <h3 className="text-base font-semibold text-[#0F172A]">Share</h3>
      <div className="mt-3 flex items-center gap-2">
        <input
          className="flex-1 rounded-lg border border-[#0F172A1A] bg-[#F9FAFB] px-3 py-2 text-sm text-[#0F172A] outline-none"
          readOnly
          value={url}
        />
        <button
          onClick={copy}
          className="rounded-lg border border-[#0F172A14] bg-white px-3 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F3F4F6]"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}
