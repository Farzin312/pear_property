"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function BackToResults({ className = "" }: { className?: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const clicked = useRef(false);

  useEffect(() => {
    sessionStorage.setItem("pear:cameFromDetails", "1");
  }, []);

  return (
    <button
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[#0F172A] transition hover:bg-[#F9FBF4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D] ${className}`}
      onClick={() => {
        if (clicked.current) return;
        clicked.current = true;
        if (document.referrer && window.history.length > 1) {
          window.history.back();
        } else {
          const params = sp.toString();
          router.push(params ? `/properties?${params}` : "/properties");
        }
      }}
      aria-label="Back to results"
    >
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 20 20"
        className="text-[#73981D]"
      >
        <path
          d="M12.5 5l-5 5 5 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-sm font-medium">Back to results</span>
    </button>
  );
}
