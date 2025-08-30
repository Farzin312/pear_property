"use client";

import * as React from "react";

// tiny class joiner so we don't depend on any util
function cx(...parts: Array<string | undefined | null | false>) {
  return parts.filter(Boolean).join(" ");
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cx(
      // base
      "flex h-11 w-full rounded-xl border border-[#0F172A1A] bg-white/95 px-3 py-2 text-[15px] text-[#0F172A] shadow-sm",
      // placeholder + focus
      "placeholder:text-[#0F172A]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#73981D] focus-visible:ring-offset-0",
      // disabled
      "disabled:cursor-not-allowed disabled:opacity-60",
      className
    )}
    {...props}
  />
));

Input.displayName = "Input";
